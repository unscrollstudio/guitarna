import type { ReactNode } from "react";

/** Paper-toned long-form layout for privacy / legal pages. */
export function LegalShell({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <article className="on-paper pb-24 pt-[calc(var(--header-h)+3.5rem)] md:pb-32 md:pt-[calc(var(--header-h)+5rem)]">
      <div className="container-x max-w-3xl">
        <h1 className="display display-l">{title}</h1>
        {updated ? <p className="mt-4 text-sm text-slate">{updated}</p> : null}
        <div className="mt-12 flex flex-col gap-10 text-lg leading-relaxed [&_h2]:text-xl [&_h2]:font-black [&_h2]:tracking-tight [&_p]:mt-3 [&_p]:text-slate">
          {children}
        </div>
      </div>
    </article>
  );
}
