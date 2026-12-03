import Link from "next/link";
import { Check, AudioLines, ListMusic, RadioTower, SlidersHorizontal, Gauge, UsersRound, Play } from "lucide-react";
import { DeltaFeatureVideo } from "@/components/delta-feature-video";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
const inviteUrl = process.env.NEXT_PUBLIC_DISCORD_INVITE_URL || "/support";
const features = [ { icon:AudioLines,title:"High-fidelity audio",description:"Clean playback that makes every room sound better." }, { icon:ListMusic,title:"Unlimited queues",description:"Keep the shared soundtrack moving for as long as you want." }, { icon:RadioTower,title:"24/7 rooms",description:"Keep Delta connected between listening sessions." }, { icon:SlidersHorizontal,title:"Audio effects",description:"Shape the room with filters, bass boost, and presets." }, { icon:Gauge,title:"Fast commands",description:"Responsive controls with a straightforward setup." }, { icon:UsersRound,title:"Community controls",description:"DJ roles and permissions keep shared listening fair." } ];
export default function PremiumPage() {
  return <div className="public-page premium-page"><Header /><main id="main-content" className="public-main site-container">
    <section className="premium-overview" aria-labelledby="premium-heading"><div><h1 id="premium-heading">Premium by default.<br /><span>For every server.</span></h1><p>Delta’s server features are included for everyone. No server tiers or subscription to choose. Just add Delta and make the room your own.</p><a className="button-primary" href={inviteUrl}><Play size={17} fill="currentColor" aria-hidden="true" />Add Delta for free</a></div><div className="access-summary"><AudioLines size={32} aria-hidden="true" /><h2>Everything your room needs.</h2><p>One bot. Full server access.</p><ul>{["All server features included","No server subscription","No feature tiers"].map(item => <li key={item}><Check size={17} aria-hidden="true" />{item}</li>)}</ul><Link href="/commands">Explore the command library</Link></div></section>
    <DeltaFeatureVideo />
    <section className="premium-included" aria-labelledby="included-heading"><h2 id="included-heading">More music. Less to manage.</h2><div className="included-grid">{features.map(({icon:Icon,title,description}) => <article key={title}><Icon size={24} strokeWidth={1.5} aria-hidden="true" /><h3>{title}</h3><p>{description}</p></article>)}</div></section>
    <section className="personal-access-note"><div><h2>Looking for personal no-prefix access?</h2><p>Personal no-prefix offers are separate from server features. Check your account for your current access.</p></div><Link className="button-secondary" href="/user-dashboard">View your account</Link></section>
  </main><Footer /></div>;
}
