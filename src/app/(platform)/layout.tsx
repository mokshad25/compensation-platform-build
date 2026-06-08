// AppShell layout — wraps all (platform) routes with TopNav + Sidebar + Footer
// This is a Server Component; client interactivity lives in child components.
export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      {/* TODO: <TopNav /> <Sidebar /> */}
      <main>{children}</main>
      {/* TODO: <Footer /> */}
    </div>
  );
}
