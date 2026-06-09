'use client';

import dynamic from 'next/dynamic';
import type { FlatSalaryRecord } from '@/lib/data/transforms';

const ComparePage = dynamic(
  () => import('@/features/compare/components/ComparePage').then((m) => ({ default: m.ComparePage })),
  { ssr: false },
);

export function ComparePageDynamic({ allRecords }: { allRecords: FlatSalaryRecord[] }) {
  return <ComparePage allRecords={allRecords} />;
}
