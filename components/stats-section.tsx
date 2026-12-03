import Link from "next/link";
import { Check, Music2, Plus, Volume2 } from "lucide-react";
export function StatsSection() {
  return <section className="music-get-started" aria-labelledby="setup-heading"><div className="site-container setup-layout"><div><h2 id="setup-heading">From quiet channel<br />to listening room.</h2><p>Three steps. Then the aux is yours.</p><Link className="music-text-link" href="/commands">Open the command guide</Link></div><ol className="setup-steps">
    <li><span className="setup-icon"><Plus size={21} aria-hidden="true" /></span><div><h3>Invite Delta</h3><p>Add the bot to a server you manage and approve its permissions.</p></div><Check size={18} aria-hidden="true" /></li>
    <li><span className="setup-icon"><Volume2 size={21} aria-hidden="true" /></span><div><h3>Join a voice channel</h3><p>Bring your people. Delta meets you in your room.</p></div></li>
    <li><span className="setup-icon"><Music2 size={21} aria-hidden="true" /></span><div><h3>Play something good</h3><p>Use <code>/play</code> with a song name or a link to start the queue.</p></div></li>
  </ol></div></section>;
}
