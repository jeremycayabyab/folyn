import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_ASSET_BYTES,
  validateImageFile,
  type AllowedImageExtension,
  type AllowedImageMimeType,
  type ImageValidationResult,
} from '@/lib/utils/image-file';

export const PORTFOLIO_ASSETS_BUCKET = 'portfolio-assets';
export {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_ASSET_BYTES,
  validateImageFile,
  type AllowedImageExtension,
  type AllowedImageMimeType,
  type ImageValidationResult,
};

export type AssetFolder = 'avatars' | 'projects';

/**
 * Builds a user-scoped Storage object path matching the `{auth.uid()}/...`
 * prefix enforced by Supabase Storage RLS.
 */
export function buildUserAssetPath(
  userId: string,
  folder: AssetFolder,
  extension: AllowedImageExtension,
  uniqueId?: string,
): string {
  const cleanUserId = userId.trim();
  if (
    !cleanUserId ||
    cleanUserId.includes('/') ||
    cleanUserId.includes('\\') ||
    cleanUserId.includes('..')
  ) {
    throw new Error('Invalid user identifier for storage path.');
  }

  const fileId = uniqueId ?? crypto.randomUUID();
  return `${cleanUserId}/${folder}/${fileId}.${extension}`;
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

  const path = buildUserAssetPath(
    params.userId,
    params.folder,
    validation.extension,
  );
  const bytes = new Uint8Array(await params.file.arrayBuffer());

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.storage
    .from(PORTFOLIO_ASSETS_BUCKET)
    .upload(path, bytes, {
      contentType: params.file.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    if (error.message.toLowerCase().includes('bucket')) {
      return {
        ok: false,
        error:
          'Storage bucket "portfolio-assets" is not set up yet. Create it in Supabase Storage and run src/db/sql/storage-policies.sql.',
      };
    }

    return { ok: false, error: error.message };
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
