import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, AudioLines, Check, Command, Play, SkipForward, Volume2 } from "lucide-react";

const inviteUrl = process.env.NEXT_PUBLIC_DISCORD_INVITE_URL || "/support";

export function HeroSection() {
  return (
    <section className="liquid-hero delta-hero" aria-labelledby="home-title">
      <div className="site-container delta-hero-layout">
        <div className="delta-hero-copy">
          <p className="delta-hero-overline"><span aria-hidden="true" /> DELTA MUSIC FOR DISCORD</p>
          <h1 id="home-title">The room is better <em>with music.</em></h1>
          <p className="delta-hero-description">
            Queue a track, pass the aux, and keep the conversation moving. Delta makes shared listening feel effortless in every Discord room.
          </p>
          <div className="hero-actions delta-hero-actions">
            <a className="button-primary" href={inviteUrl}><Play size={17} fill="currentColor" /> Add Delta <ArrowUpRight size={17} /></a>
            <Link className="button-secondary" href="/commands"><Command size={17} /> Explore commands</Link>
          </div>
          <div className="delta-hero-proof" aria-label="Delta highlights">
            <span><Check size={16} /> Easy setup</span>
            <span><AudioLines size={16} /> Full-room sound</span>
            <span><Check size={16} /> Shared queues</span>
          </div>
        </div>

        <div className="delta-player-scene" aria-hidden="true">
          <div className="delta-record-sleeve">
            <Image src="/midnight-drive.jpg" alt="" fill sizes="(max-width: 900px) 85vw, 460px" priority />
            <span className="delta-sleeve-label">A night worth replaying.</span>
          </div>
          <div className="delta-player-card">
            <div className="delta-player-track">
              <span className="delta-player-icon"><AudioLines size={21} aria-hidden="true" /></span>
              <span><strong>Midnight drive</strong><small>Preview · Delta listening room</small></span>
            </div>
            <div className="delta-player-progress" aria-hidden="true"><span /></div>
            <div className="delta-player-controls" aria-hidden="true">
              <span>01:24</span>
              <div><SkipForward className="delta-skip-back" size={17} /><span className="delta-play"><Play size={16} fill="currentColor" /></span><SkipForward size={17} /></div>
              <Volume2 size={17} />
            </div>
          </div>
          <div className="delta-scene-note" aria-hidden="true">GOOD MUSIC / GOOD COMPANY</div>
        </div>
      </div>
    </section>
  );
}
