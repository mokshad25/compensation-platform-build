import type { CompanyMeta, CompanyProfile } from '@/types/company';

export async function fetchCompanyDirectory(_query?: string): Promise<CompanyMeta[]> {
  return [];
}

export async function fetchCompanyProfile(_slug: string): Promise<CompanyProfile | null> {
  return null;
}
