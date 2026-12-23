import MotionRoot from "@/components/Motion";
import SiteHeader from "@/components/SiteHeader";
import ScrollTop from "@/components/ScrollTop";
import SiteFooter from "@/components/SiteFooter";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MotionRoot />
      <ScrollTop />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
