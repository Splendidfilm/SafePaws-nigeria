'use client'
import { usePathname } from 'next/navigation'
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer"; 

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname()
  const isLandingPage = pathname === '/'
  const isRefreshedInfoPage = ['/about', '/help', '/safety', '/terms'].includes(pathname)
  return (
    <div className={`marketing-shell flex w-full min-h-screen overflow-x-hidden flex-col ${isLandingPage ? 'landing-marketing-shell' : ''} ${isRefreshedInfoPage ? 'refreshed-marketing-shell' : ''}`}>
      <Navbar />
      <div className="flex-1 mt-20 w-full"/>
      {children}
      <Footer landing={isLandingPage} />
    </div>
  );
}
