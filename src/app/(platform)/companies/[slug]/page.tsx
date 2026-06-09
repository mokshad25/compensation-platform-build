import { notFound } from 'next/navigation';
import { COMPANIES } from '@/lib/data/companies';
import { getDenormalisedRecords } from '@/lib/data/transforms';
import { CompanyProfilePageDynamic } from './CompanyProfilePageDynamic';

export function generateStaticParams() {
  return COMPANIES.map((c) => ({ slug: c.slug }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const company = COMPANIES.find((c) => c.slug === slug);
  if (!company) notFound();

  const allRecords = getDenormalisedRecords();
  const records = allRecords.filter((r) => r.company_id === company.id);

  return <CompanyProfilePageDynamic company={company} records={records} />;
}
