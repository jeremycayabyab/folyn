import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  detectImageMimeFromBytes,
  MAX_ASSET_BYTES,
  validateImageBytes,
  validateImageFile,
  type AllowedImageExtension,
  type AllowedImageMimeType,
  type ImageBytesValidationResult,
  type ImageValidationResult,
} from '@/lib/utils/image-file';
import {
  ALLOWED_RESUME_MIME_TYPE,
  isPdfMagicBytes,
  MAX_RESUME_BYTES,
  validateResumeBytes,
  validateResumeFile,
  type ResumeValidationResult,
} from '@/lib/utils/resume-file';

export const PORTFOLIO_ASSETS_BUCKET = 'portfolio-assets';
export {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_RESUME_MIME_TYPE,
  detectImageMimeFromBytes,
  isPdfMagicBytes,
  MAX_ASSET_BYTES,
  MAX_RESUME_BYTES,
  validateImageBytes,
  validateImageFile,
  validateResumeBytes,
  validateResumeFile,
  type AllowedImageExtension,
  type AllowedImageMimeType,
  type ImageBytesValidationResult,
  type ImageValidationResult,
  type ResumeValidationResult,
};

export type AssetFolder = 'avatars' | 'projects' | 'resumes';
export type AssetExtension = AllowedImageExtension | 'pdf';

const PUBLIC_BUCKET_PATH_PREFIX = `/storage/v1/object/public/${PORTFOLIO_ASSETS_BUCKET}/`;

function normalizeCleanUserId(userId: string): string | null {
  const cleanUserId = userId.trim();
  if (
    !cleanUserId ||
    cleanUserId.includes('/') ||
    cleanUserId.includes('\\') ||
    cleanUserId.includes('..')
  ) {
    return null;
  }

  return cleanUserId;
}

/**
 * Builds a user-scoped Storage object path matching the `{auth.uid()}/...`
 * prefix enforced by Supabase Storage RLS.
 */
export function buildUserAssetPath(
  userId: string,
  folder: AssetFolder,
  extension: AssetExtension,
  uniqueId?: string,
): string {
  const cleanUserId = normalizeCleanUserId(userId);
  if (!cleanUserId) {
    throw new Error('Invalid user identifier for storage path.');
  }

  const fileId = uniqueId ?? crypto.randomUUID();
  return `${cleanUserId}/${folder}/${fileId}.${extension}`;
}

/**
 * Extracts a `{userId}/{avatars|projects}/{file}` Storage key only when `publicUrl`
 * points to our Supabase `portfolio-assets` bucket under `userId`'s own prefix.
 */
export function extractOwnedAssetPath(
  publicUrl: string,
  userId: string,
  supabaseUrl?: string,
): string | null {
  const cleanUserId = normalizeCleanUserId(userId);
  if (!cleanUserId) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(publicUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const configuredSupabaseUrl =
    supabaseUrl ?? process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (configuredSupabaseUrl) {
    try {
      const expectedOrigin = new URL(configuredSupabaseUrl).origin;
      if (parsed.origin !== expectedOrigin) {
        return null;
      }
    } catch {
      return null;
    }
  }

  if (!parsed.pathname.startsWith(PUBLIC_BUCKET_PATH_PREFIX)) {
    return null;
  }

  let relativePath: string;
  try {
    relativePath = decodeURIComponent(
      parsed.pathname.slice(PUBLIC_BUCKET_PATH_PREFIX.length),
    );
  } catch {
    return null;
  }

  const segments = relativePath.split('/');
  if (segments.length !== 3) {
    return null;
  }

  const [ownerSegment, folderSegment, fileSegment] = segments;
  if (
    ownerSegment !== cleanUserId ||
    (folderSegment !== 'avatars' &&
      folderSegment !== 'projects' &&
      folderSegment !== 'resumes') ||
    !fileSegment ||
    fileSegment === '.' ||
    fileSegment.includes('..') ||
    fileSegment.includes('\\')
  ) {
    return null;
  }

  return `${ownerSegment}/${folderSegment}/${fileSegment}`;
}

export type UploadAssetResult =
  | { ok: true; publicUrl: string; path: string }
  | { ok: false; error: string };

export async function uploadOwnedAsset(params: {
  userId: string;
  folder: AssetFolder;
  file: File;
}): Promise<UploadAssetResult> {
  const validation = validateImageFile({
    size: params.file.size,
    type: params.file.type,
  });

  if (!validation.ok) {
    return validation;
  }

  const bytes = new Uint8Array(await params.file.arrayBuffer());
  const contentCheck = validateImageBytes(bytes, params.file.type);
  if (!contentCheck.ok) {
    return contentCheck;
  }

  const path = buildUserAssetPath(
    params.userId,
    params.folder,
    contentCheck.extension,
  );

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.storage
    .from(PORTFOLIO_ASSETS_BUCKET)
    .upload(path, bytes, {
      contentType: contentCheck.mimeType,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    if (error.message.toLowerCase().includes('bucket')) {
      return {
        ok: false,
        error: 'File uploads are temporarily unavailable. Please try again later.',
      };
    }

    return {
      ok: false,
      error: 'Could not upload your image right now. Please try again.',
    };
  }

  const { data } = supabase.storage
    .from(PORTFOLIO_ASSETS_BUCKET)
    .getPublicUrl(path);

  return {
    ok: true,
    publicUrl: data.publicUrl,
    path,
  };
}

export async function uploadOwnedResume(params: {
  userId: string;
  file: File;
}): Promise<UploadAssetResult> {
  const validation = validateResumeFile({
    size: params.file.size,
    type: params.file.type,
    name: params.file.name,
  });

  if (!validation.ok) {
    return validation;
  }

  const bytes = new Uint8Array(await params.file.arrayBuffer());
  const contentCheck = validateResumeBytes(bytes, params.file.type);
  if (!contentCheck.ok) {
    return contentCheck;
  }

  const path = buildUserAssetPath(params.userId, 'resumes', 'pdf');
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.storage
    .from(PORTFOLIO_ASSETS_BUCKET)
    .upload(path, bytes, {
      contentType: ALLOWED_RESUME_MIME_TYPE,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    const lower = error.message.toLowerCase();
    if (lower.includes('bucket')) {
      return {
        ok: false,
        error: 'File uploads are temporarily unavailable. Please try again later.',
      };
    }

    if (lower.includes('mime')) {
      return {
        ok: false,
        error:
          'PDF uploads are not enabled yet. Please try again later or use an external resume link.',
      };
    }

    return {
      ok: false,
      error: 'Could not upload your PDF resume right now. Please try again.',
    };
  }

  const { data } = supabase.storage
    .from(PORTFOLIO_ASSETS_BUCKET)
    .getPublicUrl(path);

  return {
    ok: true,
    publicUrl: data.publicUrl,
    path,
  };
}

/**
 * Best-effort cleanup of a previously uploaded asset in `portfolio-assets` owned by `userId`.
 * Ignores external URLs and non-owned paths; never throws on missing objects.
 */
export async function deleteOwnedAssetByPublicUrl(
  userId: string,
  publicUrl: string | null | undefined,
): Promise<boolean> {
  if (!publicUrl) {
    return false;
  }

  const path = extractOwnedAssetPath(publicUrl, userId);
  if (!path) {
    return false;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.storage
      .from(PORTFOLIO_ASSETS_BUCKET)
      .remove([path]);
    return !error;
  } catch {
    return false;
  }
}
