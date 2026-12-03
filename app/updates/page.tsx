"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PageIntro, PageState } from "@/components/page-intro";
interface Update { _id: string; title: string; content: string; version: string; createdAt: string; }
interface UpdatesResponse { enabled: boolean; updates: Update[]; }
export default function UpdatesPage() {
  const [data, setData] = useState<UpdatesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const fetchUpdates = useCallback(async () => {
    setLoading(true); setError(false);
    try { const response = await fetch("/api/updates", { cache: "no-store" }); if (!response.ok) throw Error(); setData(await response.json()); }
    catch { setError(true); } finally { setLoading(false); }
  }, []);
  useEffect(() => { void fetchUpdates(); }, [fetchUpdates]);
  return <div className="public-page updates-page"><Header /><main id="main-content" className="public-main site-container">
    <PageIntro id="updates-heading" title="A little better, every release." description="New features, thoughtful improvements, and the fixes that keep your room playing." action={<Link className="button-secondary" href="/suggestions">Suggest an improvement</Link>} />
    <div className="release-layout"><section className="release-stream" aria-label="Release history" aria-live="polite" aria-busy={loading}>
      {loading ? <div className="page-skeleton" role="status"><span className="sr-only">Loading release notes</span>{[0,1,2].map(item => <div key={item}><i /><i /><i /></div>)}</div> : error ? <PageState error title="Release notes could not load." description="Check your connection and try again." action={<button type="button" className="button-secondary" onClick={fetchUpdates}><RefreshCw size={16} />Try again</button>} /> : !data?.enabled ? <PageState title="The changelog is taking a break." description="Release notes are temporarily hidden. Please check back soon." /> : !data.updates.length ? <PageState title="The first update is on its way." description="New releases will appear here, with the details of what changed." /> : data.updates.map((update,index) => <article className="release-entry" key={update._id}><div className="release-meta"><span className="release-version">{update.version}</span><time dateTime={update.createdAt}>{new Date(update.createdAt).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}</time>{index === 0 && <span className="subtle-badge">Latest release</span>}</div><div><h2>{update.title}</h2><p>{update.content}</p></div></article>)}
    </section><aside className="release-aside"><h2>Made with your feedback.</h2><p>Have a question about a change, or something you would like us to improve?</p><Link href="/support">Get support</Link><Link href="/bugreport">Report an issue</Link></aside></div>
  </main><Footer /></div>;
}
