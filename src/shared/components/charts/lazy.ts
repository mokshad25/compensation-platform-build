import dynamic from 'next/dynamic';

const skeleton = () => null;

export const LazySalaryDistributionChart = dynamic(
  () => import('./SalaryDistributionChart').then((m) => ({ default: m.SalaryDistributionChart })),
  { loading: skeleton, ssr: false },
);

export const LazyCompBreakdownChart = dynamic(
  () => import('./CompBreakdownChart').then((m) => ({ default: m.CompBreakdownChart })),
  { loading: skeleton, ssr: false },
);

export const LazyLevelProgressionChart = dynamic(
  () => import('./LevelProgressionChart').then((m) => ({ default: m.LevelProgressionChart })),
  { loading: skeleton, ssr: false },
);

export const LazyLocationComparisonChart = dynamic(
  () => import('./LocationComparisonChart').then((m) => ({ default: m.LocationComparisonChart })),
  { loading: skeleton, ssr: false },
);

export const LazyPercentileBandChart = dynamic(
  () => import('./PercentileBandChart').then((m) => ({ default: m.PercentileBandChart })),
  { loading: skeleton, ssr: false },
);
