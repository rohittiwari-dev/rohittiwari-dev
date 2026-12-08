"use client";

import { IconBrandGithub } from "@tabler/icons-react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { CornerPluses } from "@/components/ui/corner-plus";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { projectSlug } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

export type Project = {
  title: string;
  description: string;
  technologies: string[];
  github?: string;
  demo?: string;
  image?: string;
  role?: string;
  duration?: string;
  status?: string;
};

const accents = [
  { grad: "from-cyan-500 via-sky-400 to-emerald-500", text: "text-cyan-300" },
  {
    grad: "from-fuchsia-500 via-purple-400 to-cyan-500",
    text: "text-fuchsia-300",
  },
  {
    grad: "from-emerald-500 via-teal-400 to-cyan-400",
    text: "text-emerald-300",
  },
  {
    grad: "from-amber-400 via-orange-400 to-fuchsia-500",
    text: "text-amber-300",
  },
];

interface ProjectCardProps {
  project: Project;
  index?: number;
  /** Layout: stacked media-on-top, or side-by-side media-on-left. */
  orientation?: "vertical" | "horizontal";
  /** Max tech chips before collapsing into a "+N" pill. */
  maxTech?: number;
  className?: string;
}

export function ProjectCard({
  project,
  index = 0,
  orientation = "vertical",
  maxTech = 6,
  className,
}: ProjectCardProps) {
  const [imageOk, setImageOk] = useState(true);
  const accent = accents[index % accents.length];
  const isHorizontal = orientation === "horizontal";
  const numeral = String(index + 1).padStart(2, "0");

  const shownTech = project.technologies.slice(0, maxTech);
  const overflowTech = project.technologies.length - shownTech.length;
  const isLocalImage = Boolean(project.image?.startsWith("/"));

  return (
    <article
      className={cn(
        "group relative flex h-full cursor-pointer overflow-visible rounded-none border border-white/10 bg-[#06080f]/88 transition-[transform,border-color] duration-300 ease-out hover:-translate-y-1.5 hover:border-white/25",
        isHorizontal
          ? "min-h-[220px] flex-col sm:flex-row"
          : "min-h-[380px] flex-col",
        className,
      )}
    >
      {/* Full-card clickable overlay */}
      <Link
        href={`/projects/${projectSlug(project.title)}`}
        className="absolute inset-0 z-20"
        aria-label={`View ${project.title} project`}
      />
      <CornerPluses />
      <GlowingEffect
        disabled={false}
        proximity={120}
        spread={30}
        borderWidth={1}
      />

      {/* Ambient accent that wakes on hover (no heavy Gaussian blur filter) */}
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-15">
        <div className={cn("h-full w-full bg-gradient-to-br", accent.grad)} />
      </div>

      {/* Media: dynamic gradient + numeral + optional thumbnail -------------- */}
      <div
        className={cn(
          "relative z-10 flex shrink-0 items-center justify-center overflow-hidden",
          isHorizontal
            ? "min-h-[150px] w-full border-b border-white/10 sm:min-h-0 sm:w-52 sm:border-b-0 sm:border-r md:w-60"
            : "h-40 w-full border-b border-white/10",
        )}
      >
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-br opacity-30",
            accent.grad,
          )}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.45) 0.5px, transparent 0.5px)",
            backgroundSize: "6px 6px",
          }}
        />

        {project.image && imageOk ? (
          isLocalImage ? (
            <Image
              src={project.image}
              alt=""
              fill
              loading="lazy"
              sizes={
                isHorizontal
                  ? "(max-width: 640px) 100vw, 240px"
                  : "(max-width: 1024px) 100vw, 560px"
              }
              onError={() => setImageOk(false)}
              className="object-cover opacity-30 mix-blend-luminosity transition duration-500 group-hover:scale-105 group-hover:opacity-45"
            />
          ) : (
            // biome-ignore lint/performance/noImgElement: optional remote thumbnail with onError fallback; remote domains not configured for next/image
            <img
              src={project.image}
              alt=""
              loading="lazy"
              decoding="async"
              onError={() => setImageOk(false)}
              className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity transition duration-500 group-hover:scale-105 group-hover:opacity-45"
            />
          )
        ) : null}

        {/* Numeral watermark, painted with the dynamic gradient */}
        <span
          className={cn(
            "relative z-10 select-none bg-gradient-to-br bg-clip-text font-black leading-none text-transparent drop-shadow-[0_2px_18px_rgba(0,0,0,0.5)]",
            accent.grad,
            isHorizontal ? "[font-size:5.5rem]" : "[font-size:5rem]",
          )}
        >
          {numeral}
        </span>

        <div className="absolute bottom-3 left-4 z-10 flex items-center gap-2">
          <Badge className="border-white/20 bg-black/65 font-mono text-[10px] tracking-wider text-white">
            {`${numeral} // CASE STUDY`}
          </Badge>
        </div>
      </div>

      {/* Content --------------------------------------------------------------- */}
      <div className="relative z-10 flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-xl font-bold tracking-tight text-white transition-colors duration-300 group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-zinc-400 group-hover:bg-clip-text group-hover:text-transparent sm:text-2xl">
              {project.title}
            </h3>
            {project.duration || project.status ? (
              <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-zinc-500">
                {project.duration ? <span>{project.duration}</span> : null}
                {project.duration && project.status ? (
                  <span aria-hidden>·</span>
                ) : null}
                {project.status ? (
                  <span className={accent.text}>{project.status}</span>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className="relative z-30 flex shrink-0 gap-2">
            {project.github ? (
              <a
                href={project.github}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title} on GitHub`}
                className="flex size-8 items-center justify-center border border-white/10 bg-white/[0.03] text-zinc-300 transition hover:border-white/30 hover:bg-white hover:text-black"
              >
                <IconBrandGithub size={15} />
              </a>
            ) : null}
            {project.demo ? (
              <a
                href={project.demo}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title} live demo`}
                className="flex size-8 items-center justify-center border border-white/10 bg-white/[0.03] text-zinc-300 transition hover:border-white/30 hover:bg-white hover:text-black"
              >
                <ExternalLink size={15} />
              </a>
            ) : null}
          </div>
        </div>

        <p
          className={cn(
            "mt-3 text-sm leading-relaxed text-zinc-400",
            isHorizontal ? "line-clamp-2 sm:line-clamp-3" : "line-clamp-3",
          )}
        >
          {project.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {shownTech.map((tech) => (
            <span
              key={tech}
              className="border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-zinc-300 transition-colors group-hover:border-white/20"
            >
              {tech}
            </span>
          ))}
          {overflowTech > 0 ? (
            <span
              className={cn(
                "border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px]",
                accent.text,
              )}
            >
              +{overflowTech}
            </span>
          ) : null}
        </div>

        <div className="mt-auto pt-6">
          <div className="inline-flex w-full items-center justify-between border-t border-white/10 pt-4 font-mono text-xs uppercase tracking-wider text-zinc-400 transition-colors group-hover:text-white">
            <span>Inspect project</span>
            <span className="flex size-8 items-center justify-center border border-white/10 transition-all duration-300 group-hover:border-white/30 group-hover:bg-white/10">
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
}

export default ProjectCard;
