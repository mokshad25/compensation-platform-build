import { getDenormalisedRecords } from '@/lib/data/transforms';
import { ExplorerPage } from '@/features/explorer/components/ExplorerPage';

/**
 * Salary Explorer — server component entry point.
 * Loads all flat records server-side (keeps the dataset out of client JS bundle).
 * Client-side filtering, sorting, and pagination happen in ExplorerPage.
 */
export default function Page() {
  const allRecords = getDenormalisedRecords();
  return <ExplorerPage allRecords={allRecords} />;
}
