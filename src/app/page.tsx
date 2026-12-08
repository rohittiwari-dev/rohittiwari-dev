"use client";

import { useRateLimitedCallback } from "@tanstack/react-pacer";
import {
  ArrowRight,
  Braces,
  Cloud,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Layers3,
  Mail,
  MapPin,
  RefreshCw,
  ServerCog,
  Sparkles,
  Terminal,
  Workflow,
  Zap,
} from "lucide-react";
import { motion, type Variants } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import HeroTechPills from "@/components/HeroTechPills";
import { SectionTitle } from "@/components/home/section-title";
import MagneticElement from "@/components/MagneticElement";
import { NotebooksShowcase } from "@/components/NotebooksShowcase";
import ResumeButton from "@/components/ResumeButton";
import RotatingTypewriter from "@/components/RotatingTypewriter";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CornerPluses } from "@/components/ui/corner-plus";
import { IconCloud } from "@/components/ui/icon-cloud";
import { VirtualizedProjectList } from "@/components/VirtualizedProjectList";
import {
  EDUCATION,
  EXPERIENCE,
  focusAreas,
  HOMEPAGE_DATA,
  NOTEBOOKS,
  PERSONAL_DATA,
  PROJECTS,
} from "@/db/cv";
import { formatYearsCount, totalYears } from "@/lib/portfolio";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

const lucideIcons: Record<string, React.ElementType> = {
  ServerCog,
  Code2,
  Database,
  Cloud,
  Workflow,
  Layers3,
  Cpu,
  Zap,
  Braces,
  Terminal,
  GitBranch,
  Sparkles,
};

// Definitions moved to db/homepage.ts

const heroStats = [
  {
    value: formatYearsCount(totalYears(EXPERIENCE)),
    label: "experience",
    accent: "text-cyan-300",
  },
  {
    value: formatYearsCount(totalYears(EDUCATION)),
    label: "education",
    accent: "text-emerald-300",
  },
];

export default function Home() {
  const [featuredProjects, setFeaturedProjects] = useState(() =>
    PROJECTS.slice(0, 3),
  );

  const shuffleFeatured = useRateLimitedCallback(
    () => {
      const shuffled = [...PROJECTS].sort(() => Math.random() - 0.5);
      setFeaturedProjects(shuffled.slice(0, 3));
    },
    { limit: 6, window: 5000, windowType: "sliding" },
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-20 px-4 pb-24 sm:px-8 lg:px-12">
      {/* Hero --------------------------------------------------------------- */}
      <motion.section
        className="relative z-10 grid w-full items-center gap-10 pt-2 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <motion.div
          variants={itemVariants}
          className="flex flex-col w-full items-center text-center lg:items-start lg:text-left gap-6"
        >
          <div className="glass-surface flex w-full flex-col justify-center lg:justify-start lg:flex-row items-center gap-3 rounded-md lg:rounded-full px-4 py-2 font-mono text-[0.7rem] lg:text-xs text-emerald-200">
            <span className="flex-row flex items-center gap-2 text-emerald-300">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-70" />
                <span className="relative inline-flex size-2.5 rounded-full bg-emerald-300" />
              </span>
              <span>available-for-new-builds</span>
            </span>
            <span className="text-zinc-600 hidden lg:flex">·</span>
            <span className="inline-flex items-center gap-1 text-zinc-400">
              <MapPin size={12} />
              {PERSONAL_DATA.location}
            </span>
          </div>

          <div className="space-y-3">
            <p className="font-mono text-sm text-cyan-200/80">
              {"// "}
              {PERSONAL_DATA.headline}
            </p>
            <h1 className="text-5xl font-black uppercase leading-[0.92] text-zinc-50 sm:text-7xl lg:text-8xl">
              {PERSONAL_DATA.name.split(" ")[0]}
              <span className="block animated-gradient-text">
                {PERSONAL_DATA.name.split(" ").slice(1).join(" ")}
              </span>
            </h1>
          </div>

          <div className="flex min-h-9 w-full items-center justify-center lg:justify-start font-mono text-lg text-zinc-200 sm:text-2xl">
            <span className="mr-3 text-emerald-300">&gt;</span>
            <RotatingTypewriter
              words={PERSONAL_DATA.typewriter}
              className="font-semibold text-zinc-100"
            />
          </div>

          <p className="max-w-xl border-l-0 lg:border-l-2 w-full border-cyan-300/40 pl-0 lg:pl-5 text-base leading-8 text-zinc-300 mx-auto lg:mx-0">
            {PERSONAL_DATA.bio}
            {HOMEPAGE_DATA.bioSuffix}
          </p>

          <div className="flex flex-wrap justify-center lg:justify-start gap-3">
            {heroStats.map((stat) => (
              <div
                key={stat.label}
                className="relative flex flex-col border border-white/10 bg-white/3 px-4 py-2.5"
              >
                <CornerPluses
                  size={10}
                  strokeWidth={0.75}
                  className="text-cyan-300/60"
                />
                <span
                  className={`text-xl font-black leading-none ${stat.accent}`}
                >
                  {stat.value}
                </span>
                <span className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

          <HeroTechPills tags={HOMEPAGE_DATA.heroPills} />

          <div className="flex flex-col gap-3 pt-1 items-center justify-center sm:flex-row sm:flex-wrap lg:justify-start w-full">
            <MagneticElement strength={14} className="w-full sm:w-auto">
              <Link
                href="/projects"
                className="group relative inline-flex w-full items-center justify-center gap-2 border border-cyan-300/60 bg-cyan-300/15 px-5 py-3 font-mono text-sm text-cyan-50 shadow-[0_0_28px_rgba(34,211,238,0.25)] transition hover:bg-cyan-300/25 sm:w-auto"
              >
                <CornerPluses />
                <Zap size={16} />
                {HOMEPAGE_DATA.buttons.projects}
                <ArrowRight
                  size={16}
                  className="transition group-hover:translate-x-1"
                />
              </Link>
            </MagneticElement>
            <MagneticElement strength={10} className="w-full sm:w-auto">
              <Link
                href="/contact"
                className="group relative inline-flex w-full items-center justify-center gap-2 border border-white/15 bg-white/3 px-5 py-3 font-mono text-sm text-zinc-200 transition hover:border-white/30 hover:bg-white/6 sm:w-auto"
              >
                <CornerPluses />
                <Mail size={16} />
                {HOMEPAGE_DATA.buttons.contact}
              </Link>
            </MagneticElement>
            <MagneticElement strength={10} className="w-full sm:w-auto">
              <ResumeButton variant="ghost" className="w-full sm:w-auto" />
            </MagneticElement>
          </div>
        </motion.div>

        {/* Open, floating stack orbit */}
        <motion.div
          variants={itemVariants}
          className="relative flex min-h-105 w-full items-center justify-center sm:min-h-125 overflow-hidden max-w-full"
        >
          <div className="absolute w-50 h-50 rounded-full bg-linear-to-r from-cyan-400/10 via-fuchsia-400/10 to-emerald-400/10 blur-[100px]" />
          <div className="scale-150 md:scale-[1.25] lg:scale-[1.55] transition-transform duration-300">
            <IconCloud images={HOMEPAGE_DATA.heroStackIcons} />
          </div>
        </motion.div>
      </motion.section>

      {/* Focus areas -------------------------------------------------------- */}
      <motion.section
        variants={itemVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: "some" }}
        className="flex flex-col gap-8"
      >
        <SectionTitle
          kicker={HOMEPAGE_DATA.sections.focus.kicker}
          title={HOMEPAGE_DATA.sections.focus.title}
        >
          {HOMEPAGE_DATA.sections.focus.description}
        </SectionTitle>
        <div className="grid gap-4 md:grid-cols-3">
          {focusAreas.map((area) => {
            const Icon = lucideIcons[area.icon] ?? Sparkles;
            return (
              <Card
                key={area.title}
                className="relative overflow-visible border-white/10 bg-[#06080f]/82 text-zinc-100"
              >
                <CornerPluses
                  size={10}
                  strokeWidth={0.75}
                  className="text-cyan-300/60"
                />
                <CardHeader>
                  <div className="mb-2 grid size-10 place-items-center border border-white/10 bg-white/4 text-cyan-200">
                    <Icon size={18} />
                  </div>
                  <CardTitle className="text-lg text-white">
                    {area.title}
                  </CardTitle>
                  <CardDescription className="leading-7 text-zinc-400">
                    {area.body}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </motion.section>

      {/* Capability / stack grid -------------------------------------------- */}
      <motion.section
        variants={itemVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: "some" }}
        className="flex flex-col gap-8"
      >
        <SectionTitle
          kicker={HOMEPAGE_DATA.sections.stack.kicker}
          title={HOMEPAGE_DATA.sections.stack.title}
        >
          {HOMEPAGE_DATA.sections.stack.description}
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {PERSONAL_DATA.stackStats.map((stat) => {
            const Icon = lucideIcons[stat.icon] ?? Sparkles;
            return (
              <div
                key={`${stat.label}-${stat.value}`}
                className="relative overflow-visible group flex items-start gap-3 border border-white/10 bg-white/3 p-4 transition hover:border-white/20 hover:bg-white/5"
              >
                <CornerPluses
                  size={10}
                  strokeWidth={0.75}
                  className="text-cyan-300/60"
                />
                <div
                  className={`grid size-9 shrink-0 place-items-center border border-white/10 bg-black/40 ${stat.tone}`}
                >
                  <Icon size={16} />
                </div>
                <div className="flex flex-col">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    {stat.label}
                  </span>
                  <span className="text-sm text-zinc-200">{stat.value}</span>
                </div>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* Featured projects -------------------------------------------------- */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-8"
      >
        <SectionTitle
          kicker={HOMEPAGE_DATA.sections.projects.kicker}
          title={HOMEPAGE_DATA.sections.projects.title}
        >
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={shuffleFeatured}
              className="group inline-flex items-center gap-1.5 border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-zinc-300 transition hover:border-cyan-300/40 hover:text-cyan-100"
            >
              <RefreshCw
                size={12}
                className="transition-transform duration-300 group-hover:rotate-90"
              />
              shuffle picks
            </button>
            <Link
              href="/projects"
              className="group inline-flex items-center gap-2 font-mono text-cyan-200 transition hover:text-cyan-100"
            >
              {HOMEPAGE_DATA.sections.projects.linkText}
              <ArrowRight
                size={14}
                className="transition group-hover:translate-x-1"
              />
            </Link>
          </div>
        </SectionTitle>
        <VirtualizedProjectList
          projects={featuredProjects}
          orientation="horizontal"
          columns={1}
          gap={20}
        />
      </motion.section>

      {/* Interactive notebooks ---------------------------------------------- */}
      <motion.section
        variants={itemVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: "some" }}
        className="flex flex-col gap-8"
      >
        <SectionTitle
          kicker={HOMEPAGE_DATA.sections.notebooks.kicker}
          title={HOMEPAGE_DATA.sections.notebooks.title}
        >
          {HOMEPAGE_DATA.sections.notebooks.description}
        </SectionTitle>
        <NotebooksShowcase notebooks={NOTEBOOKS} />
      </motion.section>
    </div>
  );
}
