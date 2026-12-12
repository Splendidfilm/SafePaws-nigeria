export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-bg px-4 py-10 sm:px-6"
        style={{
        backgroundImage: `
          radial-gradient(ellipse at 65% 15%, rgba(23,76,60,0.13) 0%, transparent 55%),
          radial-gradient(ellipse at 15% 85%, rgba(23,76,60,0.08) 0%, transparent 50%)
        `
      }}
    >
      {children}
    </main>
  );
}
