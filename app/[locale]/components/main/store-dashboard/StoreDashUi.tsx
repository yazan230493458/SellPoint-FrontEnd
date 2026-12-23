"use client";

import type { ReactNode } from "react";
import { createBorder } from "@/lib/border";

export const StoreDashHeader = ({
 title,
 description,
 actions,
}: {
 title: string;
 description?: string;
 actions?: ReactNode;
}) => (
 <header className="flex flex-col gap-4 border border-line-accent bg-canvas px-5 py-6 sm:flex-row sm:items-end sm:justify-between">
 <div className="min-w-0">
 <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
 {description ? (
 <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-ink">{description}</p>
 ) : null}
 </div>
 {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
 </header>
);

export const StoreStat = ({
 label,
 value,
 hint,
}: {
 label: string;
 value: string;
 hint?: string;
}) =>
 createBorder(
 <div className="bg-canvas p-4">
 <p className="text-xs font-semibold uppercase tracking-wide text-subtle">{label}</p>
 <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
 {hint ? <p className="mt-1 text-xs text-subtle">{hint}</p> : null}
 </div>,
 );

export const StorePanel = ({
 title,
 children,
}: {
 title?: string;
 children: ReactNode;
}) => (
 <section className="border border-line-accent bg-canvas p-4 sm:p-5">
 {title ? <h2 className="mb-4 text-base font-semibold text-ink">{title}</h2> : null}
 {children}
 </section>
);

export const StoreNotice = ({
 title,
 description,
}: {
 title: string;
 description: string;
}) => (
 <div className="border border-line-accent bg-surface/70 p-4" role="status">
 <p className="font-semibold text-ink">{title}</p>
 <p className="mt-1 text-sm leading-6 text-muted-ink">{description}</p>
 </div>
);

export const StoreEmpty = ({ children }: { children: ReactNode }) => (
 <p className="py-8 text-center text-sm text-muted-ink">{children}</p>
);

export const StoreLoading = ({ label }: { label: string }) => (
 <div className="h-24 animate-pulse bg-surface motion-reduce:animate-none" aria-busy="true">
 <span className="sr-only">{label}</span>
 </div>
);

export const storeFieldClass =
 "h-11 w-full border border-line-accent bg-canvas px-3 text-sm text-ink outline-none placeholder:text-subtle focus:border-violet-400/60 focus:ring-1 focus:ring-violet-500/40";

export const storeButtonClass =
 "inline-flex h-10 items-center justify-center gap-2 bg-violet-600 px-4 text-sm font-semibold text-white hover:bg-violet-500";

export const storeGhostButtonClass =
 "inline-flex h-10 items-center justify-center gap-2 border border-line-accent bg-surface px-4 text-sm font-medium text-ink hover:bg-violet-500/15";
