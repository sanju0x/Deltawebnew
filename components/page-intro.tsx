import type { ReactNode } from "react";
export function PageIntro({ title, description, id, action }: { title: string; description: string; id?: string; action?: ReactNode }) {
  return <header className="page-intro"><div><h1 id={id}>{title}</h1><p>{description}</p></div>{action && <div className="page-intro-action">{action}</div>}</header>;
}
export function PageState({ title, description, action, error = false }: { title: string; description: string; action?: ReactNode; error?: boolean }) {
  return <div className={`page-state ${error ? "page-state-error" : ""}`} role={error ? "alert" : "status"}><h2>{title}</h2><p>{description}</p>{action && <div>{action}</div>}</div>;
}
