"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { discordAvatarUrl } from "@/lib/discord-avatar";
import { Button } from "@/components/ui/button";
import { ServerConfigEditor } from "@/components/server-config-editor";
import { ArrowRight, CheckCircle2, CircleDashed, Grid2X2, Plus, RefreshCw, Search, Server } from "lucide-react";
import { Input } from "@/components/ui/input";

type Guild = { id: string; name: string; icon: string | null; role: string; available: boolean };
type Account = { clientId: string; user: { id: string; name: string; avatar: string | null }; guilds: Guild[] };
export default function DashboardPage() {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Guild | null>(null);
  const [welcomeGuild, setWelcomeGuild] = useState("");
  const [busy, setBusy] = useState(false);
  const [serverSearch, setServerSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "ready" | "setup">("all");
  async function load(openOverview = false) {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      if (response.status === 401) { setAccount(null); return; }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load servers.");
      setAccount(data);
      const target = new URLSearchParams(window.location.search).get("welcome");
      if (target) {
        const guild = (data.guilds as Guild[]).find(g => g.id === target && g.available);
        if (guild) setSelected(guild);
        else setError("This server is unavailable or you do not have access.");
      } else if (openOverview && !new URLSearchParams(window.location.search).has("error")) {
        setSelected((data.guilds as Guild[]).find(guild => guild.available) ?? null);
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load dashboard."); }
    finally { setLoading(false); }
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
    } catch (e) { setError(e instanceof Error ? e.message : "Could not sign out."); }
    finally { setBusy(false); }
  }
  const guilds = account?.guilds ?? [];
  const readyCount = guilds.filter(guild => guild.available).length;
  const query = serverSearch.trim().toLowerCase();
  const matches = guilds.filter(guild =>
    guild.name.toLowerCase().includes(query) &&
    (filter === "all" || guild.available === (filter === "ready"))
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
      <header className="server-masthead server-directory-hero mb-6">
        <div className="relative z-10 max-w-2xl">
          <p className="server-eyebrow"><Grid2X2 aria-hidden="true" /> Workspace / Directory</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">Control every<br />server from one place.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/65 sm:text-base">Configure music, moderation and member experiences across every community you manage.</p>
        </div>
        <div className="server-hero-aside" aria-hidden={!account}>
          <img src="/icon.svg" width={112} height={112} alt="" />
          {account && <div className="server-live-summary" aria-label={`${readyCount} servers ready to manage`}>
            <span className="server-live-dot" aria-hidden="true" />
            <span><strong>{readyCount}</strong> of {guilds.length} servers ready</span>
          </div>}
        </div>
      </header>
      {error && <p role="alert" className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>}
      {loading ? <div role="status" className="server-loading-grid"><span className="sr-only">Loading your servers…</span>{[0, 1, 2].map(item => <div key={item} className="server-loading-card" aria-hidden="true"><span /><div><i /><i /></div></div>)}</div>
      : !account ? <div className="server-connect-card max-w-lg"><div className="server-connect-icon"><Server aria-hidden="true" /></div><p className="server-eyebrow">Secure workspace</p><h2 className="mt-3 text-2xl font-bold">Connect your Discord</h2><p className="mt-2 mb-6 text-sm leading-6 text-white/55">Sign in to see servers you own or have permission to manage. Delta only requests the access needed to show your eligible servers.</p><a className="server-primary-action" href={`/api/dashboard/login?view=server${welcomeGuild ? `&welcome=${encodeURIComponent(welcomeGuild)}` : ""}`}>Log in with Discord <ArrowRight aria-hidden="true" /></a></div>
      : <>
        <section className="server-stat-grid" aria-label="Server summary">
          <div className="server-stat"><span className="server-stat-icon"><Grid2X2 aria-hidden="true" /></span><span><small>Total servers</small><strong>{guilds.length}</strong></span></div>
          <div className="server-stat"><span className="server-stat-icon server-stat-icon-ready"><CheckCircle2 aria-hidden="true" /></span><span><small>Ready to manage</small><strong>{readyCount}</strong></span></div>
          <div className="server-stat"><span className="server-stat-icon server-stat-icon-setup"><CircleDashed aria-hidden="true" /></span><span><small>Needs setup</small><strong>{guilds.length - readyCount}</strong></span></div>
        </section>
        <section aria-label="Server directory" className="server-directory-panel">
        <div className="server-directory-toolbar">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="text-xl font-bold">Server directory</h2><p className="mt-1 text-xs text-white/45">Select a community to open its controls.</p></div>
            <Button variant="outline" className="server-refresh-button" onClick={() => void load()} disabled={loading}>
              <RefreshCw aria-hidden="true" className={loading ? "animate-spin" : undefined} />Refresh
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by setup status">
              {([
                ["all", "All", guilds.length],
                ["ready", "Ready", readyCount],
                ["setup", "Needs setup", guilds.length - readyCount],
              ] as const).map(([id, label, count]) => (
                <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
                  className={`server-filter ${filter === id ? "server-filter-active" : ""}`}>
                  {label} <span className="ml-1 text-xs tabular-nums">{count}</span>
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-60">
              <Search aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-white/55" />
              <Input type="search" aria-label="Search servers" placeholder="Search servers" value={serverSearch}
                onChange={event => setServerSearch(event.target.value)} className="server-search-input" />
            </div>
          </div>
        </div>
        {guilds.length === 0 ? <p className="p-6 text-sm text-white/65">No manageable servers found. You need server ownership, Administrator or Manage Server permission.</p>
          : matches.length === 0 ? <div role="status" className="p-8 text-center text-sm text-white/65">No matching servers.
            <button type="button" onClick={() => { setServerSearch(""); setFilter("all"); }} className="mx-auto mt-3 block min-h-11 px-3 font-semibold text-red-300 underline">Clear filters</button>
          </div>
          : <ul className="server-directory-grid">{matches.map(guild => <GuildRow key={guild.id} guild={guild} clientId={account.clientId} onManage={setSelected} />)}</ul>}
        </section>
      </>}
    </>}
  </DashboardShell>;
}

function GuildRow({ guild, clientId, onManage }: { guild: Guild; clientId: string; onManage: (guild: Guild) => void }) {
  const actionClass = "server-card-action";
  return (
    <li className="server-directory-card">
      <span className="server-card-avatar">
        {guild.icon ? <img alt="" width={52} height={52} className="size-full object-cover" src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128`} />
          : guild.name.slice(0, 2).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="break-words text-base font-bold leading-tight">{guild.name}</h3>
        <p className="mt-1 text-xs text-white/50">{guild.role}</p>
      </div>
      <span className={`server-status ${guild.available ? "server-status-ready" : "server-status-setup"}`}><span aria-hidden="true" />{guild.available ? "Ready" : "Setup needed"}</span>
      {guild.available
        ? <button type="button" aria-label={`Manage ${guild.name}`} onClick={() => onManage(guild)} className={`${actionClass} server-card-action-primary`}>Manage <ArrowRight aria-hidden="true" /></button>
        : <a aria-label={`Set up ${guild.name}`} className={actionClass} href={`https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(clientId)}&scope=bot%20applications.commands&permissions=0&guild_id=${guild.id}&disable_guild_select=true`}>Set up <Plus aria-hidden="true" /></a>}
    </li>
  );
}
