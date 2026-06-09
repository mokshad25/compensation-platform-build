'use client';

import dynamic from 'next/dynamic';
import type { CompanyProfilePageProps } from '@/features/companies/components/CompanyProfilePage';

const CompanyProfilePage = dynamic(
  () => import('@/features/companies/components/CompanyProfilePage').then((m) => ({ default: m.CompanyProfilePage })),
  { ssr: false },
);

export function CompanyProfilePageDynamic(props: CompanyProfilePageProps) {
  return <CompanyProfilePage {...props} />;
}
