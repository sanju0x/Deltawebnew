import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
const footerGroups = [
  { title: "Listen", links: [["Commands", "/commands"], ["Premium", "/premium"], ["Dashboard", "/server-dashboard"]] },
  { title: "Community", links: [["Team", "/team"], ["Partners", "/partners"], ["Suggestions", "/suggestions"]] },
  { title: "Help", links: [["Support", "/support"], ["Status", "/status"], ["Updates", "/updates"], ["Report a bug", "/bugreport"]] },
];
export function Footer() {
  return <footer className="site-footer music-footer"><div className="site-container"><div className="music-footer-layout"><div><Link href="/" aria-label="Delta home"><BrandLogo /></Link><p>Your server. Your people.<br />Your soundtrack.</p></div>{footerGroups.map(group => <nav key={group.title} aria-label={`${group.title} links`}><h2>{group.title}</h2>{group.links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>)}</div><div className="music-footer-legal"><p>© 2026 Delta. Not affiliated with Discord Inc.</p><span>Made for listening together.</span></div></div></footer>;
}
