import { AudioLines } from "lucide-react";
import { Header } from "@/components/header";
import { HeroSection } from "@/components/hero-section";
import { FeaturesSection } from "@/components/features-section";
import { StatsSection } from "@/components/stats-section";
import { CTASection } from "@/components/cta-section";
import { Footer } from "@/components/footer";
import { trialClaimsEnabled } from "@/lib/trials";
export const dynamic = "force-dynamic";
export default async function Home() {
  const claimsEnabled = await trialClaimsEnabled();
  return <><Header showTrial={claimsEnabled} /><main id="main-content" className="music-home min-h-screen">
    <HeroSection />
    {claimsEnabled && <section className="site-container trial-section" aria-labelledby="trial-heading"><div className="trial-offer home-trial-banner"><AudioLines aria-hidden="true" /><div><h2 id="trial-heading">A month without the prefix.</h2><p>Try no-prefix commands free for 30 days. One trial per Discord account. No payment required.</p></div><a className="button-secondary" href="/trial">Claim your free trial</a></div></section>}
    <FeaturesSection /><StatsSection /><CTASection />
  </main><Footer /></>;
}
