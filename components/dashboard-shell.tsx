"use client";
import "./server-workspace.css";
import "./workspace-redesign.css";
import type { ReactNode } from "react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BookOpen, ChevronRight, Home, LifeBuoy, LogOut, Menu, Server, UserRound, X } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
type Props = { serverOpen?:boolean; children:ReactNode; active:"servers"|"account"; username?:string; avatarUrl?:string|null; onLogout?:()=>void; loggingOut?:boolean };
const navigation = [ {label:"Your servers",href:"/server-dashboard",icon:Server,id:"servers"}, {label:"Your account",href:"/user-dashboard",icon:UserRound,id:"account"}, {label:"Commands",href:"/commands",icon:BookOpen,id:"commands"}, {label:"Support",href:"/support",icon:LifeBuoy,id:"support"} ];
export function DashboardShell({serverOpen=false,children,active,username,avatarUrl,onLogout,loggingOut}:Props) {
  const [menuOpen,setMenuOpen]=useState(false);
  const pathname=usePathname();
  const menuButton=useRef<HTMLButtonElement>(null);
  useEffect(()=>{setMenuOpen(false);},[pathname]);
  useEffect(()=>{if(!menuOpen)return;function close(event:KeyboardEvent){if(event.key==="Escape"){setMenuOpen(false);menuButton.current?.focus();}}document.addEventListener("keydown",close);return()=>document.removeEventListener("keydown",close);},[menuOpen]);
  const nav = <>{navigation.map(({id,href,label,icon:Icon})=><Link key={id} href={href} className={`workspace-nav-link ${id===active ? "workspace-nav-link-active" : ""}`} aria-current={id===active ? "page" : undefined} onClick={()=>setMenuOpen(false)}><Icon size={18} aria-hidden="true" />{label}</Link>)}</>;
  return <main id="main-content" data-dashboard-shell={active} data-server-workspace={active==="servers" ? "" : undefined} className="dashboard-app">
    <div className={`workspace-frame ${serverOpen ? "workspace-server-open" : ""}`}>
      {!serverOpen && <aside className="workspace-rail"><Link href="/" className="dashboard-brand" aria-label="Delta home"><BrandLogo compact /></Link><p className="workspace-nav-label">Your workspace</p><nav className="workspace-nav" aria-label="Dashboard navigation">{nav}</nav><div className="workspace-rail-bottom"><Link href="/" className="workspace-nav-link"><Home size={18} aria-hidden="true" />Back to Delta</Link>{username && <div className="workspace-account"><span className="dashboard-user-avatar">{avatarUrl ? <img src={avatarUrl} alt="" width={36} height={36} referrerPolicy="no-referrer" /> : username.slice(0,1).toUpperCase()}</span><div><strong>{username}</strong><small>Discord account</small></div>{onLogout && <button type="button" aria-label={loggingOut ? "Signing out" : "Sign out"} disabled={loggingOut} onClick={onLogout}><LogOut size={17} aria-hidden="true" /></button>}</div>}</div></aside>}
      <div className="dashboard-main"><header className="workspace-topbar"><div><button ref={menuButton} type="button" className={`workspace-menu-button ${serverOpen ? "server-menu-button" : ""}`} aria-label={menuOpen ? "Close workspace menu" : "Open workspace menu"} aria-expanded={menuOpen} aria-controls="workspace-mobile-menu" onClick={()=>setMenuOpen(value=>!value)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button><Link href="/" className="dashboard-mobile-brand" aria-label="Delta home"><BrandLogo compact /></Link><span className="workspace-breadcrumb">Workspace<ChevronRight size={14} aria-hidden="true" /><strong>{active==="servers" ? "Your servers" : "Your account"}</strong></span></div><div className="workspace-topbar-account">{username ? <><span>{username}</span><span className="dashboard-user-avatar">{avatarUrl ? <img src={avatarUrl} alt="" width={36} height={36} /> : username.slice(0,1).toUpperCase()}</span></> : <span>Connect with Discord to get started</span>}</div></header>
      {menuOpen && <nav id="workspace-mobile-menu" className="workspace-mobile-menu" aria-label="Workspace menu">{nav}<Link className="workspace-nav-link" href="/">Back to Delta</Link>{onLogout && <button type="button" className="workspace-nav-link" onClick={onLogout} disabled={loggingOut}><LogOut size={17} />Sign out</button>}</nav>}
      <div className="workspace-content">{children}</div></div>
    </div>
    <nav className="workspace-mobile-nav" aria-label="Mobile quick navigation">{navigation.filter(item=>item.id!=="commands").map(({id,href,label,icon:Icon})=><Link key={id} href={href} aria-current={id===active ? "page" : undefined}><Icon size={19} aria-hidden="true" /><span>{label}</span></Link>)}</nav>
  </main>;
}
