import Link from "next/link";
import { BookOpen, ChevronDown, Mail, Radio, Bug, MessageSquarePlus } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PageIntro } from "@/components/page-intro";
const faqs = [
  { question:"How do I add Delta to my server?", answer:"Use Add to Discord, select your server, and approve the requested permissions. You need permission to manage that server." },
  { question:"Why is Delta not responding?", answer:"Check that Delta is online and can read and respond in the channel. Then try /help to see the available commands." },
  { question:"Can I play a Spotify link?", answer:"Use /play followed by a Spotify track, album, or playlist URL. Delta searches for available audio sources." },
  { question:"How do I keep music playing?", answer:"Use /247 to keep Delta in your voice channel between tracks. See the command library for the current syntax." },
];
const routes = [
  { icon:BookOpen, title:"Find a command", description:"Find the right syntax and copy it into Discord.", href:"/commands", action:"Browse commands" },
  { icon:Radio, title:"Check the signal", description:"See Delta’s current availability before troubleshooting.", href:"/status", action:"View status" },
  { icon:Bug, title:"Something not working?", description:"Tell us what happened so we can investigate.", href:"/bugreport", action:"Report a bug" },
  { icon:MessageSquarePlus, title:"Have an idea?", description:"Help shape what we make for your next listening session.", href:"/suggestions", action:"Share a suggestion" },
];
export default function SupportPage() {
  return <div className="public-page support-page"><Header /><main id="main-content" className="public-main site-container">
    <PageIntro id="support-title" title="Keep the music playing." description="A quick answer, the right command, or a hand from the Delta team. Start here." />
    <section className="support-routes" aria-label="Ways to get help">{routes.map(({icon:Icon,title,description,href,action}) => <Link href={href} key={href}><Icon size={26} strokeWidth={1.5} aria-hidden="true" /><h2>{title}</h2><p>{description}</p><span>{action}</span></Link>)}</section>
    <section className="support-faq" aria-labelledby="faq-heading"><div><h2 id="faq-heading">A few things<br />to try first.</h2><p>Answers to common questions about setup and playback.</p><a href="mailto:support@deltabot.com" className="support-email"><Mail size={18} aria-hidden="true" />Contact the team</a></div><div className="support-faq-list">{faqs.map(faq => <details key={faq.question}><summary>{faq.question}<ChevronDown size={19} aria-hidden="true" /></summary><p>{faq.answer}</p></details>)}</div></section>
  </main><Footer /></div>;
}
