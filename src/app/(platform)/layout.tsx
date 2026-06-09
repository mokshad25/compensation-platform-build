import { AppSidebar } from '@/components/layout/AppSidebar';
import { BottomNav } from '@/components/layout/BottomNav';
import { ComparisonBar } from '@/components/layout/ComparisonBar';

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white dark:bg-zinc-950">
      <AppSidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        {/* pb-14 on mobile reserves space above the fixed BottomNav */}
        <main id="main-content" className="flex-1 pb-14 md:pb-0">{children}</main>
      </div>
      <BottomNav />
      <ComparisonBar />
    </div>
  );
}
