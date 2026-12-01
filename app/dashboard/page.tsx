"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, CircleDashed, Plus, RefreshCw, Search, Server, SlidersHorizontal } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ServerConfigEditor } from "@/components/server-config-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { discordAvatarUrl } from "@/lib/discord-avatar";

type Guild = { id: string; name: string; icon: string | null; role: string; available: boolean; awaitingSync: boolean };
type Account = { clientId: string; user: { id: string; name: string; avatar: string | null }; guilds: Guild[] };

export default function DashboardPage() {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Guild | null>(null);
  const [welcomeGuild, setWelcomeGuild] = useState("");
  const [busy, setBusy] = useState(false);
  const [serverSearch, setServerSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "ready" | "sync" | "setup">("all");

  async function load(openOverview = false) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      if (response.status === 401) { setAccount(null); return; }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load servers.");
      setAccount(data);
      const target = new URLSearchParams(window.location.search).get("welcome");
      if (target) {
        const guild = (data.guilds as Guild[]).find(item => item.id === target && item.available);
        if (guild) setSelected(guild);
        else setError("This server is unavailable or you do not have access.");
      } else if (openOverview && !new URLSearchParams(window.location.search).has("error")) {
        setSelected((data.guilds as Guild[]).find(guild => guild.available) ?? null);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setWelcomeGuild(new URLSearchParams(window.location.search).get("welcome") || "");
    void load(true).then(() => {
      const reason = new URLSearchParams(window.location.search).get("error");
      if (reason) setError(reason === "configuration" ? "Discord dashboard login is not configured yet." : "Discord login was cancelled or expired. Please sign in again.");
    });
  }, []);

  async function logout() {
    setBusy(true);
    try {
      const response = await fetch("/api/dashboard/logout", { method: "POST" });
      if (!response.ok) throw new Error("Could not sign out. Try again.");
      window.location.replace("/server-dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not sign out.");
    } finally {
      setBusy(false);
    }
  }

  const guilds = account?.guilds ?? [];
  const readyCount = guilds.filter(guild => guild.available).length;
  const syncCount = guilds.filter(guild => guild.awaitingSync).length;
  const setupCount = guilds.length - readyCount - syncCount;
  const query = serverSearch.trim().toLowerCase();
  const matches = guilds.filter(guild =>
    guild.name.toLowerCase().includes(query) &&
    (filter === "all" || filter === (guild.available ? "ready" : guild.awaitingSync ? "sync" : "setup"))
  ).sort((a, b) => Number(b.available) - Number(a.available) || a.name.localeCompare(b.name));

  return <DashboardShell serverOpen={!!selected} active="servers" username={account?.user.name} avatarUrl={account ? discordAvatarUrl(account.user.id, account.user.avatar) : null} onLogout={account ? () => void logout() : undefined} loggingOut={busy}>
    {selected ? <>
      {error && <p role="alert" className="mb-4 text-sm text-red-300">{error}</p>}
      <ServerConfigEditor key={selected.id} guildId={selected.id} initialSection={selected.id === welcomeGuild ? "welcome" : "overview"}
        serverNavigation={{
          current: selected,
          servers: guilds.filter(guild => guild.available),
          select: id => {
            setSelected(guilds.find(guild => guild.id === id && guild.available) ?? null);
            setWelcomeGuild("");
            window.history.replaceState(null, "", "/server-dashboard");
          },
        }} />
    </> : <>
      <header className="server-command-header">
        <div className="server-command-copy">
          <span className="server-command-icon" aria-hidden="true"><Server /></span>
          <div><h1>Server control</h1><p>Choose a community, review its setup, and open the controls you need.</p></div>
        </div>
        {account && <div className="server-command-actions">
          <div className="server-readiness" aria-label={`${readyCount} of ${guilds.length} servers ready to manage`}>
            <span className="server-readiness-dot" aria-hidden="true" /><span><strong>{readyCount}</strong> ready</span><span aria-hidden="true">/</span><span>{setupCount} need setup</span>{syncCount > 0 && <span>· {syncCount} awaiting sync</span>}
          </div>
          <Button variant="outline" className="server-refresh-button" onClick={() => void load()} disabled={loading}>
            <RefreshCw aria-hidden="true" className={loading ? "animate-spin" : undefined} />{loading ? "Refreshing" : "Refresh"}
          </Button>
        </div>}
      </header>

      {error && <p role="alert" className="server-error-banner">{error}</p>}
      {loading ? <div role="status" className="server-loading-grid"><span className="sr-only">Loading your servers…</span>{[0, 1, 2, 3].map(item => <div key={item} className="server-loading-card" aria-hidden="true"><span /><div><i /><i /></div></div>)}</div>
      : !account ? <div className="server-connect-card"><div className="server-connect-icon"><Server aria-hidden="true" /></div><div><h2>Connect your Discord account</h2><p>Sign in to see communities you own or have permission to manage. Delta requests only the access needed to show eligible servers.</p></div><a className="server-primary-action" href={`/api/dashboard/login?view=server${welcomeGuild ? `&welcome=${encodeURIComponent(welcomeGuild)}` : ""}`}>Continue with Discord <ArrowRight aria-hidden="true" /></a></div>
      : <section aria-label="Server directory" className="server-directory-panel">
          <div className="server-directory-toolbar">
            <div className="server-directory-heading"><div><h2>Your communities</h2><p>{guilds.length} {guilds.length === 1 ? "server" : "servers"} available to this account</p></div><SlidersHorizontal aria-hidden="true" /></div>
            <div className="server-directory-controls">
              <div className="server-filter-group" role="group" aria-label="Filter by setup status">
                {([ ["all", "All", guilds.length], ["ready", "Ready", readyCount], ["sync", "Awaiting sync", syncCount], ["setup", "Needs setup", setupCount] ] as const).map(([id, label, count]) => (
                  <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={`server-filter ${filter === id ? "server-filter-active" : ""}`}>{label} <span>{count}</span></button>
                ))}
              </div>
              <div className="server-search"><Search aria-hidden="true" /><Input type="search" aria-label="Search servers" placeholder="Search servers" value={serverSearch} onChange={event => setServerSearch(event.target.value)} className="server-search-input" /></div>
            </div>
          </div>
          {guilds.length === 0 ? <div className="server-empty-state"><span><Server aria-hidden="true" /></span><h3>No manageable servers found</h3><p>You need server ownership, Administrator, or Manage Server permission to configure a community.</p></div>
          : matches.length === 0 ? <div role="status" className="server-empty-state"><span><Search aria-hidden="true" /></span><h3>No servers match</h3><p>Try another name or reset the setup filter.</p><button type="button" onClick={() => { setServerSearch(""); setFilter("all"); }}>Clear search and filters</button></div>
          : <ul className="server-directory-grid">{matches.map(guild => <GuildRow key={guild.id} guild={guild} clientId={account.clientId} onManage={setSelected} />)}</ul>}
        </section>}
    </>}
  </DashboardShell>;
}

function GuildRow({ guild, clientId, onManage }: { guild: Guild; clientId: string; onManage: (guild: Guild) => void }) {
  const actionClass = "server-card-action";
  return <li className="server-directory-card">
    <span className="server-card-avatar">{guild.icon ? <img alt="" width={52} height={52} className="size-full object-cover" src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128`} /> : guild.name.slice(0, 2).toUpperCase()}</span>
    <div className="server-card-body"><h3>{guild.name}</h3><p>{guild.role}</p></div>
    <span className={`server-status ${guild.available ? "server-status-ready" : "server-status-setup"}`}>{guild.available ? <CheckCircle2 aria-hidden="true" /> : <CircleDashed aria-hidden="true" />}{guild.available ? "Ready" : guild.awaitingSync ? "Awaiting sync" : "Setup needed"}</span>
    {guild.available
      ? <button type="button" aria-label={`Manage ${guild.name}`} onClick={() => onManage(guild)} className={`${actionClass} server-card-action-primary`}>Manage <ArrowRight aria-hidden="true" /></button>
      : guild.awaitingSync ? <span className="text-xs text-white/60">Refresh to check again</span>
      : <a aria-label={`Set up ${guild.name}`} className={actionClass} href={`https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(clientId)}&scope=bot%20applications.commands&permissions=0&guild_id=${guild.id}&disable_guild_select=true`}>Set up <Plus aria-hidden="true" /></a>}
  </li>;
}
