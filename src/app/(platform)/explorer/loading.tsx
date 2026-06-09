import { ExplorerSkeleton } from '@/features/explorer/components/ExplorerSkeleton';

export default function Loading() {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <div className="px-6 py-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="h-7 w-48 rounded bg-zinc-200 dark:bg-zinc-700 animate-pulse mb-2" />
        <div className="h-4 w-72 rounded bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
      </div>
      <div className="p-4 md:p-6">
        <ExplorerSkeleton />
      </div>
    </div>
  );
}
