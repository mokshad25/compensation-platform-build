import { getDenormalisedRecords } from '@/lib/data/transforms';
import { ComparePageDynamic } from './ComparePageDynamic';

export default function Page() {
  const allRecords = getDenormalisedRecords();
  return <ComparePageDynamic allRecords={allRecords} />;
}
