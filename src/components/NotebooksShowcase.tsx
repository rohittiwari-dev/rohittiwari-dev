"use client";

import { ArrowUpRight, BookOpen, ExternalLink, Sparkles } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { CornerPluses } from "@/components/ui/corner-plus";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import type { NotebookItem } from "@/db/notebooks";
import { cn } from "@/lib/utils";

interface NotebooksShowcaseProps {
  notebooks: readonly NotebookItem[];
}

export function NotebooksShowcase({ notebooks }: NotebooksShowcaseProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {notebooks.map((notebook, index) => {
        const numeral = String(index + 1).padStart(2, "0");

        return (
          <article
            key={notebook.id}
            className={cn(
              "group relative flex h-full flex-col overflow-visible border border-white/10 bg-[#06080f]/90 transition-[transform,border-color] duration-300 ease-out hover:-translate-y-1.5",
              notebook.accent.border,
            )}
          >
            <a
              href={notebook.url}
              target="_blank"
              rel="noreferrer"
              className="absolute inset-0 z-20"
            >
              <span className="sr-only">
                Open {notebook.title} ({notebook.domain})
              </span>
            </a>
            <CornerPluses size={10} strokeWidth={0.75} />
            <GlowingEffect
              disabled={false}
              proximity={100}
              spread={28}
              borderWidth={1}
            />

            {/* Browser-style header strip */}
            <div className="relative z-10 flex items-center justify-between border-b border-white/10 bg-black/50 px-3.5 py-2.5 font-mono text-[10px]">
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-rose-400/70 transition-colors group-hover:bg-rose-400" />
                <span className="size-2 rounded-full bg-amber-300/70 transition-colors group-hover:bg-amber-300" />
                <span className="size-2 rounded-full bg-emerald-400/70 transition-colors group-hover:bg-emerald-400" />
                <span className="ml-2 truncate text-zinc-400 transition-colors group-hover:text-zinc-200">
                  {notebook.domain}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-emerald-300/80">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                live
              </span>
            </div>

            {/* Preview viewport with GPU-composited hover animation */}
            <div className="relative z-10 aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-black">
              <Image
                src={notebook.image}
                alt={`${notebook.title} preview`}
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 420px"
                className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover:scale-[1.07] group-hover:-translate-y-1"
              />

              {/* Subtle gradient legibility vignette */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080f] via-black/15 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-65" />

              {/* Diagonal luminous sweep across preview on hover */}
              <div
                aria-hidden
                className={cn(
                  "pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[150%] -skew-x-12 bg-gradient-to-r from-transparent to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-out will-change-transform group-hover:translate-x-[320%] group-hover:opacity-100",
                  notebook.accent.glow,
                )}
              />

              {/* Corner reticle framing on hover */}
              <span
                aria-hidden
                className="pointer-events-none absolute top-3 left-3 size-3 border-t-2 border-l-2 border-white/60 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:opacity-100"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute top-3 right-3 size-3 border-t-2 border-r-2 border-white/60 opacity-0 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:translate-y-0.5 group-hover:opacity-100"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-3 left-3 size-3 border-b-2 border-l-2 border-white/60 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-3 right-3 size-3 border-b-2 border-r-2 border-white/60 opacity-0 transition-all duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
              />

              {/* Top-left index & badge */}
              <div className="absolute top-3 left-3 z-10 flex items-center gap-2 transition-transform duration-300 group-hover:translate-x-2 group-hover:translate-y-1">
                <Badge
                  variant="outline"
                  className={cn(
                    "font-mono text-[10px] tracking-wider",
                    notebook.accent.badge,
                  )}
                >
                  {`${numeral} // ${notebook.badge}`}
                </Badge>
              </div>

              {/* Hover launch pill */}
              <div className="pointer-events-none absolute right-3 bottom-3 z-10 translate-y-2 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
                <span className="inline-flex items-center gap-1.5 border border-white/25 bg-black/80 px-3 py-1.5 font-mono text-[11px] text-white">
                  <ExternalLink size={12} className={notebook.accent.text} />
                  open notebook
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-white transition-colors duration-300 group-hover:text-cyan-100">
                    {notebook.title}
                  </h3>
                  <p
                    className={cn(
                      "mt-0.5 font-mono text-[11px]",
                      notebook.accent.text,
                    )}
                  >
                    {notebook.subtitle}
                  </p>
                </div>
                <div
                  className={cn(
                    "grid size-9 shrink-0 place-items-center border border-white/10 bg-white/[0.03]",
                    notebook.accent.text,
                  )}
                >
                  <BookOpen size={16} />
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {notebook.description}
              </p>

              {/* Feature / metric pills */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {notebook.highlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 border border-white/10 bg-white/[0.035] px-2 py-1 font-mono text-[10px] text-zinc-300 transition-colors group-hover:border-white/20"
                  >
                    <Sparkles size={10} className={notebook.accent.text} />
                    {item}
                  </span>
                ))}
              </div>

              {/* Footer */}
              <div className="mt-auto pt-5">
                <div className="flex items-center justify-between border-t border-white/10 pt-3.5 font-mono text-xs uppercase tracking-wider text-zinc-400 transition-colors group-hover:text-white">
                  <span>launch edition</span>
                  <span className="flex size-7 items-center justify-center border border-white/10 transition-all duration-300 group-hover:border-white/30 group-hover:bg-white/10">
                    <ArrowUpRight
                      size={14}
                      className="transition-transform duration-300 group-hover:rotate-45"
                    />
                  </span>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
