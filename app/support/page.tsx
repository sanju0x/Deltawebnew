import Link from "next/link";
import { ArrowUpRight, BookOpen, ChevronDown, Mail, Radio, Wrench } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const faqs = [
  { question: "How do I add Delta to my server?", answer: "Use Add to Discord, select your server, and approve the requested permissions. You need permission to manage that server." },
  { question: "Why is Delta not responding?", answer: "Check that Delta is online and can read and respond in the channel. Then try /help to see the available commands." },
  { question: "Can I play a Spotify link?", answer: "Use /play followed by a Spotify track, album, or playlist URL. Delta searches for available audio sources." },
  { question: "How do I keep music playing?", answer: "Use the /247 command to keep Delta in your voice channel between tracks. Check the command library for the current syntax." },
];

export default function SupportPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="delta-support-page">
        <section className="site-container delta-support-hero" aria-labelledby="support-title">
          <div>
            <h1 id="support-title">Here when the music <em>needs a hand.</em></h1>
            <p>Find the right command, check what is happening, or get in touch with the Delta team.</p>
          </div>
          <div className="delta-support-signal" aria-hidden="true"><Radio size={52} strokeWidth={1.4} /><span>KEEP THE ROOM PLAYING</span></div>
        </section>

        <section className="site-container delta-support-options" aria-label="Ways to get help">
          <Link className="delta-support-option delta-support-option-featured" href="/commands">
            <BookOpen size={28} aria-hidden="true" />
            <div><h2>Find a command</h2><p>Search the full library and copy the syntax you need.</p></div>
            <span className="delta-support-option-link">Explore commands <ArrowUpRight size={18} /></span>
          </Link>
          <Link className="delta-support-option" href="/status">
            <Radio size={26} aria-hidden="true" />
            <div><h2>Check Delta&apos;s status</h2><p>See the latest bot status before troubleshooting your server.</p></div>
            <span className="delta-support-option-link">View status <ArrowUpRight size={18} /></span>
          </Link>
          <a className="delta-support-option" href="mailto:support@deltabot.com">
            <Mail size={26} aria-hidden="true" />
            <div><h2>Contact support</h2><p>Send the team the details of a problem you cannot resolve.</p></div>
            <span className="delta-support-option-link">Send an email <ArrowUpRight size={18} /></span>
          </a>
        </section>

        <section className="site-container delta-support-faq" aria-labelledby="faq-title">
          <div className="delta-support-faq-intro">
            <Wrench size={24} aria-hidden="true" />
            <h2 id="faq-title">A few things to try first.</h2>
            <p>Quick answers to the questions we hear most often.</p>
            <Link href="/updates">See the latest updates <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="delta-support-faq-list">
            {faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}<ChevronDown size={20} aria-hidden="true" /></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
