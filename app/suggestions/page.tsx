"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Lightbulb, MessageSquarePlus } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function SuggestionsPage() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeKind, setNoticeKind] = useState<"success" | "error" | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !message.trim()) return;
    setBusy(true);
    setNotice("");
    setNoticeKind(null);
    try {
      const response = await fetch("/api/suggestions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      if (!response.ok) throw Error((await response.json()).error || "Please try again.");
      setMessage("");
      setNotice("Thanks! Your suggestion was sent to the Delta team.");
      setNoticeKind("success");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not send your suggestion.");
      setNoticeKind("error");
    } finally { setBusy(false); }
  }

  return <><Header /><main id="main-content" className="delta-suggestions-page">
    <div className="site-container delta-suggestions-layout">
      <section className="delta-suggestions-intro" aria-labelledby="suggestions-title">
        <span className="delta-suggestions-icon"><MessageSquarePlus aria-hidden size={28} /></span>
        <h1 id="suggestions-title">What should Delta do <em>next?</em></h1>
        <p>Tell us what would make listening together easier, more fun, or more useful for your server.</p>
        <div className="delta-suggestions-note"><Lightbulb size={22} aria-hidden="true" /><span>A specific idea helps us understand the problem you want to solve.</span></div>
      </section>
      <form onSubmit={submit} className="delta-suggestions-form">
        <div><h2>Share your idea</h2><p>One idea at a time is perfect.</p></div>
        <label htmlFor="idea">Your suggestion</label>
        <Textarea id="idea" rows={8} maxLength={2000} required disabled={busy} placeholder="I wish Delta could…" value={message} onChange={event => { setMessage(event.target.value); setNotice(""); setNoticeKind(null); }} />
        <div className="delta-suggestions-form-end"><span>{message.length} / 2,000</span>
          <Button className="delta-suggestion-submit" disabled={busy || !message.trim()}>{busy ? "Sending…" : <>Send suggestion <ArrowUpRight size={17} aria-hidden="true" /></>}</Button></div>
        {notice && <p role={noticeKind === "error" ? "alert" : "status"} className={noticeKind === "error" ? "delta-form-error" : "delta-form-success"}>{notice}</p>}
      </form>
    </div>
  </main><Footer /></>;
}
