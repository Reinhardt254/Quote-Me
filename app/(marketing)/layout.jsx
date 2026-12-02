import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";

export default function MarketingLayout({ children }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <div className="main">
        <div className="gradient" />
      </div>
      <SiteHeader />
      <main className="relative z-10 flex-1">{children}</main>
      <div className="relative z-10">
        <SiteFooter />
      </div>
    </div>
  );
}
