import Link from "next/link";
import { AudioLines, Gauge, ListMusic, RadioTower, SlidersHorizontal, UsersRound } from "lucide-react";
const features = [
  { icon: AudioLines, title: "Every track, in its element.", description: "Clear, full-range playback for focused lo-fi rooms and packed community nights." },
  { icon: ListMusic, title: "Pass the aux.", description: "Build, reorder, loop, and share a queue without leaving Discord." },
  { icon: SlidersHorizontal, title: "Make it sound like you.", description: "Bass boost, filters, volume, and presets. Find the mix that fits your room." },
  { icon: Gauge, title: "Keep the queue moving.", description: "Quick commands and simple playback controls keep everyone in the conversation." },
  { icon: RadioTower, title: "Stay a little longer.", description: "Keep a voice channel connected around the clock with the premium /247 command." },
  { icon: UsersRound, title: "Your room. Your rules.", description: "DJ roles and permissions give your community control over the listening room." },
];
export function FeaturesSection() {
  return <section id="features" className="music-features" aria-labelledby="features-heading"><div className="site-container">
    <div className="music-section-heading"><h2 id="features-heading">A good room has<br /><span>a great soundtrack.</span></h2><p>The controls you need.<br />The music you came for.</p></div>
    <div className="music-feature-grid">{features.map(({icon: Icon, title, description}) => <article className="music-feature" key={title}><Icon size={25} strokeWidth={1.5} aria-hidden="true" /><h3>{title}</h3><p>{description}</p></article>)}</div>
    <Link href="/commands" className="music-text-link">Find your next command</Link>
  </div></section>;
}
