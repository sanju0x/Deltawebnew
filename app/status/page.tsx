"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, AlertTriangle, XCircle, RefreshCw, Radio } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PageIntro, PageState } from "@/components/page-intro";
type BotStatus = { status: "online" | "offline" | "maintenance"; message: string; updatedAt: string };
const states = { online: { icon: CheckCircle2, title: "All systems operational", label: "Operational", description: "Delta is online and ready for your next track." }, offline: { icon: XCircle, title: "Service interruption", label: "Offline", description: "Delta is temporarily unavailable. Check here for updates." }, maintenance: { icon: AlertTriangle, title: "Maintenance in progress", label: "Maintenance", description: "Work is in progress. Some features may be unavailable." } };
export default function StatusPage() {
  const [status, setStatus] = useState<BotStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);
  const refresh = useCallback(async () => {
    setRefreshing(true);
    try { const response = await fetch("/api/bot-status", { cache:"no-store" }); if (!response.ok) throw Error(); const body = await response.json(); if (!Object.hasOwn(states, body.status)) throw Error(); setStatus(body); setCheckedAt(new Date()); setError(false); }
    catch { setError(true); } finally { setLoading(false); setRefreshing(false); }
  }, []);
  useEffect(() => { void refresh(); const timer = window.setInterval(refresh,30000); return () => window.clearInterval(timer); },[refresh]);
  const current = status ? states[status.status] : null;
  const Icon = current?.icon ?? Radio;
  const format = (value?: string) => value && !Number.isNaN(Date.parse(value)) ? new Date(value).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}) : "Not available";
  return <div className="public-page status-page"><Header /><main id="main-content" className="public-main site-container">
    <PageIntro id="status-heading" title="The signal, right now." description="Delta’s current availability. Checked automatically every 30 seconds." action={<button type="button" className="button-secondary" disabled={loading || refreshing} onClick={refresh}><RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />{refreshing ? "Checking…" : "Refresh status"}</button>} />
    <section aria-live="polite" aria-busy={loading}>
      {loading ? <div className="page-skeleton" role="status"><span className="sr-only">Checking service status</span><div><i /><i /><i /></div></div> : !status || !current ? <PageState error title="The status service could not be reached." description="This does not necessarily mean Delta is offline. Try another status check." action={<button type="button" className="button-secondary" onClick={refresh}>Try again</button>} /> : <>
        <div className={`service-summary service-${status.status}`}><Icon size={38} strokeWidth={1.5} aria-hidden="true" /><div><h2>{current.title}</h2><p>{current.description}</p></div><span className="service-label">{current.label}</span></div>
        {error && <p className="stale-notice" role="status">The latest check failed. Showing the last known status from {format(checkedAt?.toISOString())}.</p>}
        <div className="service-details"><div className="service-row"><div><h3>Delta bot</h3><p>Commands and audio playback</p></div><span className={`service-indicator service-${status.status}`}><Icon size={16} aria-hidden="true" />{current.label}</span></div>{status.message && <div className="service-note"><h3>Service note</h3><p>{status.message}</p></div>}<dl className="service-times"><div><dt>Last updated</dt><dd><time dateTime={status.updatedAt}>{format(status.updatedAt)}</time></dd></div><div><dt>Last checked</dt><dd><time dateTime={checkedAt?.toISOString()}>{format(checkedAt?.toISOString())}</time></dd></div></dl></div>
      </>}
    </section><div className="status-help"><div><h2>Something still doesn’t sound right?</h2><p>Check the support guide or tell us what happened.</p></div><Link className="button-secondary" href="/support">Get support</Link></div>
  </main><Footer /></div>;
}
