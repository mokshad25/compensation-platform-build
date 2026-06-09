/* Loading skeleton for /companies/[slug] */
function Bone({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800 ${className ?? ''}`}
    />
  );
}

function MetricCardSkeleton() {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-5 py-4 space-y-2">
      <Bone className="h-2.5 w-16" />
      <Bone className="h-6 w-24" />
      <Bone className="h-2 w-12" />
    </div>
  );
}

export default function Loading() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 flex gap-8">

        {/* Sidebar skeleton */}
        <aside className="hidden lg:block w-44 flex-shrink-0">
          <div className="sticky top-6 space-y-1.5 pt-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <Bone key={i} className="h-7 w-full" />
            ))}
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 flex flex-col gap-10">

          {/* Overview */}
          <section>
            <Bone className="h-4 w-20 mb-5" />
            <div className="flex gap-4 mb-6">
              <Bone className="w-14 h-14 rounded-2xl flex-shrink-0" />
              <div className="flex-1 space-y-2 pt-1">
                <Bone className="h-6 w-40" />
                <Bone className="h-3 w-64" />
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => <MetricCardSkeleton key={i} />)}
            </div>
          </section>

          {/* Comp by Level */}
          <section>
            <Bone className="h-4 w-36 mb-5" />
            <div className="flex gap-1.5 mb-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Bone key={i} className="h-8 w-16 rounded-lg" />
              ))}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
              {Array.from({ length: 4 }).map((_, i) => <MetricCardSkeleton key={i} />)}
            </div>
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-6 py-5">
              <Bone className="h-3 w-48 mb-6" />
              <Bone className="h-2 w-full rounded-full mb-5" />
              <div className="flex justify-between">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Bone key={i} className="h-4 w-12" />
                ))}
              </div>
            </div>
          </section>

          {/* Locations */}
          <section>
            <Bone className="h-4 w-32 mb-5" />
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-950">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex gap-6 px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 last:border-0"
                >
                  <Bone className="h-4 w-24" />
                  <Bone className="h-4 w-8" />
                  <Bone className="h-4 w-20" />
                  <Bone className="h-4 w-12" />
                </div>
              ))}
            </div>
          </section>

          {/* Level structure */}
          <section>
            <Bone className="h-4 w-32 mb-5" />
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-3"
                >
                  <Bone className="w-14 h-7 rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Bone className="h-3 w-32" />
                    <Bone className="h-2.5 w-20" />
                  </div>
                  <div className="text-right space-y-1">
                    <Bone className="h-4 w-20" />
                    <Bone className="h-2.5 w-12" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent reports */}
          <section>
            <Bone className="h-4 w-32 mb-5" />
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-950">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="flex gap-6 px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 last:border-0"
                >
                  <Bone className="h-5 w-12 rounded" />
                  <Bone className="h-4 w-20" />
                  <Bone className="h-4 w-20" />
                  <Bone className="h-4 w-20" />
                  <Bone className="h-4 w-8" />
                  <Bone className="h-4 w-16" />
                </div>
              ))}
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}
