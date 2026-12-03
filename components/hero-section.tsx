import Link from "next/link";
import { Check, Play } from "lucide-react";
import { ListeningPreview } from "@/components/listening-preview";
const inviteUrl = process.env.NEXT_PUBLIC_DISCORD_INVITE_URL || "/support";
export function HeroSection() {
  return <section className="music-hero" aria-labelledby="home-title">
    <div className="site-container music-hero-layout"><div className="music-hero-copy">
      <h1 id="home-title">Good company.<br /><span>Great soundtrack.</span></h1>
      <p>Your Discord music bot for the tracks you love and the people you share them with. Build a queue, shape the sound, and make yourself at home.</p>
      <div className="hero-actions"><a className="button-primary" href={inviteUrl}><Play size={17} fill="currentColor" aria-hidden="true" />Add to Discord</a><Link className="button-secondary" href="/commands">Explore commands</Link></div>
      <p className="hero-reassurance"><Check size={16} aria-hidden="true" /> Easy setup. Shared queues. Your kind of music.</p>
    </div><ListeningPreview /></div>
    <div className="site-container hero-bottom"><span>Built for your voice channel.</span><a href="#features">Find your rhythm <span aria-hidden="true">↓</span></a></div>
  </section>;
}
