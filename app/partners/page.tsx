"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Building2, Check, ExternalLink, Handshake, MessageCircle, RefreshCw, Users } from "lucide-react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { webLink } from "@/lib/web-link";
import "./partners.css";

interface Partner {
  _id: string;
  name: string;
  description: string;
  logo: string;
  iconUrl?: string;
  bannerUrl?: string;
  website?: string;
  inviteLink?: string;
  members?: string;
  type: "featured" | "community";
  features?: string[];
  order: number;
}

const partnerTones = ["ember", "violet", "ocean", "moss", "amber"] as const;
const partnerTone = (index: number) => partnerTones[index % partnerTones.length];

function PartnerMark({ partner, index, size = "large" }: { partner: Partner; index: number; size?: "large" | "small" }) {
  const dimension = size === "large" ? 72 : 52;
  if (partner.iconUrl) {
    return <span className={`partner-mark partner-mark-${size}`}><Image src={partner.iconUrl} alt="" width={dimension} height={dimension} className="partner-mark-image" /></span>;
  }
  return <span className={`partner-mark partner-mark-${size} partner-tone-${partnerTone(index)}`} aria-hidden="true">{partner.logo || partner.name.slice(0, 2).toUpperCase()}</span>;
}

function PartnerActions({ partner, compact = false }: { partner: Partner; compact?: boolean }) {
  const website = webLink(partner.website);
  const invite = webLink(partner.inviteLink);
  if (!website && !invite) return null;
  return (
    <div className={compact ? "partner-actions partner-actions-compact" : "partner-actions"}>
      {website && <a href={website} target="_blank" rel="noopener noreferrer" className="partner-link partner-link-secondary">
        {compact ? <ExternalLink aria-hidden="true" /> : <>Visit website <ArrowUpRight aria-hidden="true" /></>}
        {compact && <span className="sr-only">Visit {partner.name}&apos;s website</span>}
      </a>}
      {invite && <a href={invite} target="_blank" rel="noopener noreferrer" className="partner-link partner-link-primary">
        {compact ? <ArrowUpRight aria-hidden="true" /> : <>Join community <ArrowUpRight aria-hidden="true" /></>}
        {compact && <span className="sr-only">Join {partner.name}</span>}
      </a>}
    </div>
  );
}

function FeaturedPartner({ partner, index }: { partner: Partner; index: number }) {
  return (
    <article className="featured-partner">
      <div className="featured-partner-media">
        {partner.bannerUrl ? <Image src={partner.bannerUrl} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" className="featured-partner-banner" /> : (
          <div className={`featured-partner-pattern partner-tone-${partnerTone(index)}`} aria-hidden="true"><span>{partner.logo || partner.name.slice(0, 2).toUpperCase()}</span></div>
        )}
        <div className="featured-partner-shade" />
        <div className="featured-partner-mark"><PartnerMark partner={partner} index={index} /></div>
      </div>
      <div className="featured-partner-body">
        <div className="featured-partner-heading">
          <h3>{partner.name}</h3>
          {partner.members && <span className="partner-members"><Users aria-hidden="true" />{partner.members}</span>}
        </div>
        <p>{partner.description}</p>
        {partner.features && partner.features.length > 0 && <ul className="partner-features" aria-label={`${partner.name} highlights`}>
          {partner.features.map((feature) => <li key={feature}><Check aria-hidden="true" />{feature}</li>)}
        </ul>}
        <PartnerActions partner={partner} />
      </div>
    </article>
  );
}

function CommunityPartner({ partner, index }: { partner: Partner; index: number }) {
  return (
    <article className="community-partner">
      <PartnerMark partner={partner} index={index} size="small" />
      <div className="community-partner-copy">
        <div className="community-partner-heading"><h3>{partner.name}</h3>{partner.members && <span>{partner.members} members</span>}</div>
        <p>{partner.description}</p>
      </div>
      <PartnerActions partner={partner} compact />
    </article>
  );
}

function PartnersLoading() {
  return <div className="partners-loading" role="status" aria-live="polite">
    <span className="sr-only">Loading partners</span>
    {[0, 1].map((item) => <div className="partner-skeleton" key={item} aria-hidden="true">
      <span className="partner-skeleton-media" /><span className="partner-skeleton-line partner-skeleton-line-short" /><span className="partner-skeleton-line" /><span className="partner-skeleton-line" />
    </div>)}
  </div>;
}

export default function PartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  async function fetchPartners(signal?: AbortSignal) {
    setStatus("loading");
    try {
      const response = await fetch("/api/partners", { cache: "no-store", signal });
      if (!response.ok) throw new Error("Partner directory request failed");
      const payload = await response.json();
      setPartners(Array.isArray(payload.data) ? payload.data : []);
      setStatus("ready");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("error");
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    fetchPartners(controller.signal);
    return () => controller.abort();
  }, []);

  const { featuredPartners, communityPartners } = useMemo(() => ({
    featuredPartners: partners.filter((partner) => partner.type === "featured"),
    communityPartners: partners.filter((partner) => partner.type === "community"),
  }), [partners]);
  const hasPartners = partners.length > 0;

  return (
    <main className="partners-page">
      <Header />
      <section className="partners-hero" aria-labelledby="partners-title">
        <div className="partners-hero-orbit partners-hero-orbit-one" aria-hidden="true" /><div className="partners-hero-orbit partners-hero-orbit-two" aria-hidden="true" />
        <div className="site-container partners-hero-layout">
          <div className="partners-hero-copy">
            <h1 id="partners-title">Better music communities are built together.</h1>
            <p>Meet the teams, platforms, and communities helping Delta make every Discord room sound better.</p>
            <div className="partners-hero-actions">
              <a href="#partner-directory" className="partner-hero-link partner-hero-link-primary">Meet our partners <ArrowDown aria-hidden="true" /></a>
              <Link href="/support" className="partner-hero-link partner-hero-link-secondary">Work with Delta <ArrowUpRight aria-hidden="true" /></Link>
            </div>
          </div>
          <div className="partners-hero-stage" aria-hidden="true">
            <div className="partners-stage-core"><Handshake /></div>
            <div className="partners-stage-node partners-stage-node-one"><Building2 /></div><div className="partners-stage-node partners-stage-node-two"><Users /></div><div className="partners-stage-node partners-stage-node-three"><MessageCircle /></div>
            <span className="partners-stage-line partners-stage-line-one" /><span className="partners-stage-line partners-stage-line-two" /><span className="partners-stage-line partners-stage-line-three" />
          </div>
        </div>
      </section>

      <section className="partners-directory" id="partner-directory" aria-labelledby="directory-title">
        <div className="site-container">
          <div className="partners-section-heading">
            <div><h2 id="directory-title">Partners we trust</h2><p>Real collaborations, useful services, and communities worth discovering.</p></div>
            {status === "ready" && hasPartners && <p className="partners-count" aria-label={`${partners.length} active partners`}><strong>{partners.length}</strong> active {partners.length === 1 ? "partner" : "partners"}</p>}
          </div>
          {status === "loading" && <PartnersLoading />}
          {status === "error" && <div className="partners-state" role="alert"><RefreshCw aria-hidden="true" /><div><h3>We couldn&apos;t load the directory.</h3><p>The connection dropped before the partner list arrived. Try again in a moment.</p></div><button type="button" onClick={() => fetchPartners()}>Try again</button></div>}
          {status === "ready" && !hasPartners && <div className="partners-state partners-state-empty"><Handshake aria-hidden="true" /><div><h3>The directory is being refreshed.</h3><p>We&apos;re preparing our next group of partner stories. Want to be one of them?</p></div><Link href="/support">Start a conversation</Link></div>}
          {status === "ready" && featuredPartners.length > 0 && <div className="partner-group">
            <div className="partner-group-heading"><h3>Featured collaborations</h3><p>Teams working closely with Delta and its community.</p></div>
            <div className="featured-partners-grid">{featuredPartners.map((partner, index) => <FeaturedPartner key={partner._id} partner={partner} index={index} />)}</div>
          </div>}
          {status === "ready" && communityPartners.length > 0 && <div className="partner-group community-group">
            <div className="partner-group-heading"><h3>Community network</h3><p>Places where people gather, share, and keep the music playing.</p></div>
            <div className="community-partners-grid">{communityPartners.map((partner, index) => <CommunityPartner key={partner._id} partner={partner} index={index} />)}</div>
          </div>}
        </div>
      </section>

      <section className="partners-invitation" aria-labelledby="partner-invitation-title"><div className="site-container"><div className="partners-invitation-panel">
        <div className="partners-invitation-mark" aria-hidden="true"><Handshake /></div>
        <div className="partners-invitation-copy"><h2 id="partner-invitation-title">Build something communities remember.</h2><p>If your product or community makes Discord better, we&apos;d like to hear what we could create together.</p></div>
        <Link href="/support" className="partners-invitation-link">Start a conversation <ArrowUpRight aria-hidden="true" /></Link>
      </div></div></section>
      <Footer />
    </main>
  );
}
