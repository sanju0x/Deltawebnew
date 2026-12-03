import Link from "next/link";
import { Play } from "lucide-react";
const inviteUrl = process.env.NEXT_PUBLIC_DISCORD_INVITE_URL || "/support";
export function CTASection() {
  return <section className="music-close"><div className="site-container"><h2>The next track<br />is yours.</h2><p>Give your Discord server a soundtrack worth staying for.</p><div className="hero-actions"><a className="button-primary" href={inviteUrl}><Play size={17} fill="currentColor" aria-hidden="true" />Add to Discord</a><Link className="button-secondary" href="/support">Get a hand with setup</Link></div><div className="close-record" aria-hidden="true"><span /></div></div></section>;
}
