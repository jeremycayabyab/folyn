import { revalidatePath } from 'next/cache';
import type { z } from 'zod';
import {
  getPublicPortfolioPath,
  getPublicResumePath,
} from '@/lib/tenancy/resolver';

export function getFormString(formData: FormData, key: string): string {
  const raw = formData.get(key);
  return typeof raw === 'string' ? raw : '';
}

export function mapZodFieldErrors<TField extends string>(
  error: z.ZodError,
  allowedFields: ReadonlySet<string>,
): Partial<Record<TField, string>> {
  const fieldErrors: Partial<Record<TField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && allowedFields.has(key)) {
      const field = key as TField;
      if (!fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
  }
  return fieldErrors;
}

export function revalidateSectionPaths(
  dashboardRoute: string,
  username: string,
): void {
  revalidatePath('/dashboard');
  revalidatePath(dashboardRoute);
  revalidatePath('/dashboard/preview');
  revalidatePath('/dashboard/preview/resume');
  revalidatePath(getPublicPortfolioPath(username));
  revalidatePath(getPublicResumePath(username));
}
