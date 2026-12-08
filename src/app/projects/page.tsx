"use client";

import { useDebouncedValue, useThrottledCallback } from "@tanstack/react-pacer";
import {
  ArrowDownUp,
  Box,
  ExternalLink,
  GitPullRequestArrow,
  Layers3,
  LayoutGrid,
  List,
  Radar,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { motion, type Variants } from "motion/react";
import { useMemo, useRef, useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import EditorPanel from "@/components/EditorPanel";
import { SectionTitle } from "@/components/home/section-title";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CornerPluses } from "@/components/ui/corner-plus";
import { Input } from "@/components/ui/input";
import { VirtualizedGrid } from "@/components/VirtualizedGrid";
import { VirtualizedProjectList } from "@/components/VirtualizedProjectList";
import {
  OPEN_SOURCE_PROJECTS,
  PROJECTS,
  PROJECTS_PAGE_DATA,
  SKILLS,
} from "@/db/cv";
import { cn } from "@/lib/utils";

const lucideIcons: Record<string, React.ElementType> = {
  Layers3,
  Radar,
  GitPullRequestArrow,
  Box,
  Sparkles,
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

// Reveal props for the stacked sections. Mount-based `animate` avoids
// IntersectionObserver misses under React Compiler on initial load.
const sectionReveal = {
  initial: "hidden" as const,
  animate: "visible" as const,
  variants: itemVariants,
};

const gridReveal = {
  initial: "hidden" as const,
  animate: "visible" as const,
  variants: containerVariants,
};

type SortMode = "newest" | "oldest" | "alpha" | "stack";
type ViewMode = "grid" | "list";

const MONTHS: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

function parseProjectDate(duration: string): number {
  const part = duration.includes("–")
    ? (duration.split("–").pop() ?? duration).trim()
    : duration.trim();
  const match = part.match(/^([a-zA-Z]+)\s+(\d{4})$/);
  if (match) {
    const month = MONTHS[match[1].toLowerCase()];
    const year = Number.parseInt(match[2], 10);
    if (month !== undefined && Number.isFinite(year)) {
      return Date.UTC(year, month, 1);
    }
  }
  return Date.parse(part) || 0;
}

const SORTED_PROJECTS_NEWEST = [...PROJECTS].sort(
  (a, b) => parseProjectDate(b.duration) - parseProjectDate(a.duration),
);

const CATEGORY_ALIAS_MAP: Record<string, string[]> = {
  "messaging queues/pubsub": [
    "event-driven architecture",
    "redis",
    "websockets",
  ],
  "telemetery & monitoring": ["observability"],
  "tools & technologies": [
    "trpc",
    "graphql",
    "rest apis",
    "zod",
    "ajv",
    "middleware",
  ],
  devops: ["docker", "cli", "load testing"],
};

const CATEGORIES_INDEX = SKILLS.map((skill) => {
  const aliases = CATEGORY_ALIAS_MAP[skill.category.toLowerCase()] ?? [];
  return {
    category: skill.category,
    rawSkills: skill.skills,
    skills: Array.from(
      new Set([...skill.skills.map((s) => s.toLowerCase()), ...aliases]),
    ),
    count: skill.skills.length,
  };
});

const TOP_TECH_FILTERS = (() => {
  const counts = new Map<string, number>();
  for (const project of PROJECTS) {
    for (const tech of project.technologies) {
      counts.set(tech, (counts.get(tech) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([tech]) => tech);
})();

export default function ProjectsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortMode>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const featuredSectionRef = useRef<HTMLElement>(null);

  const [debouncedSearch, searchDebouncer] = useDebouncedValue(
    searchInput,
    { wait: 160 },
    (state) => ({ isPending: state.isPending }),
  );

  const scrollToFeatured = useThrottledCallback(
    () => {
      featuredSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    { wait: 300, leading: true, trailing: false },
  );

  const handleSelectTech = useThrottledCallback(
    (tech: string | null) => {
      setSelectedCategory(null);
      setSelectedTech((prev) => (prev === tech ? null : tech));
    },
    { wait: 100, leading: true, trailing: false },
  );

  const handleSelectCategory = useThrottledCallback(
    (category: string) => {
      setSelectedTech(null);
      setSelectedCategory((prev) => {
        const next = prev === category ? null : category;
        if (next) scrollToFeatured();
        return next;
      });
    },
    { wait: 150, leading: true, trailing: false },
  );

  const clearFilters = () => {
    setSearchInput("");
    setSelectedTech(null);
    setSelectedCategory(null);
    setSortBy("newest");
  };

  const normalizedQuery = debouncedSearch.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    const categorySkillSet = selectedCategory
      ? new Set(
          CATEGORIES_INDEX.find((c) => c.category === selectedCategory)
            ?.skills ?? [],
        )
      : null;

    const list = SORTED_PROJECTS_NEWEST.filter((project) => {
      if (selectedTech && !project.technologies.includes(selectedTech)) {
        return false;
      }

      if (categorySkillSet) {
        const hasMatch = project.technologies.some((t) =>
          categorySkillSet.has(t.toLowerCase()),
        );
        if (!hasMatch) return false;
      }

      if (!normalizedQuery) return true;

      return (
        project.title.toLowerCase().includes(normalizedQuery) ||
        project.description.toLowerCase().includes(normalizedQuery) ||
        project.role.toLowerCase().includes(normalizedQuery) ||
        project.status.toLowerCase().includes(normalizedQuery) ||
        project.technologies.some((t) =>
          t.toLowerCase().includes(normalizedQuery),
        )
      );
    });

    if (sortBy === "oldest") {
      return [...list].reverse();
    }
    if (sortBy === "alpha") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === "stack") {
      return [...list].sort(
        (a, b) => b.technologies.length - a.technologies.length,
      );
    }
    return list;
  }, [normalizedQuery, selectedTech, selectedCategory, sortBy]);

  const filteredOpenSource = useMemo(() => {
    if (!normalizedQuery) return OPEN_SOURCE_PROJECTS;
    return OPEN_SOURCE_PROJECTS.filter(
      (item) =>
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const hasActiveFilter = Boolean(
    searchInput.trim() ||
      selectedTech ||
      selectedCategory ||
      sortBy !== "newest",
  );

  const getStatValue = (label: string) => {
    if (label === "featured_projects") return PROJECTS.length;
    if (label === "categories") return CATEGORIES_INDEX.length;
    if (label === "open_source_refs") return OPEN_SOURCE_PROJECTS.length;
    return 0;
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-20 px-4 pb-20 sm:px-6 lg:px-8">
      {/* Header ------------------------------------------------------------- */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="flex flex-col gap-8 pt-10"
      >
        <motion.div variants={itemVariants} className="max-w-3xl space-y-5">
          <Badge
            variant="outline"
            className="border-fuchsia-300/30 bg-fuchsia-300/10 text-fuchsia-100"
          >
            {PROJECTS_PAGE_DATA.kicker}
          </Badge>
          <h1 className="text-4xl font-black uppercase leading-none text-white sm:text-6xl">
            {PROJECTS_PAGE_DATA.title}
            <span className="block animated-gradient-text">
              {PROJECTS_PAGE_DATA.titleGradient}
            </span>
          </h1>
          <p className="text-sm leading-7 text-zinc-400">
            {PROJECTS_PAGE_DATA.description}
          </p>
        </motion.div>

        {/* Telemetry stats grid — animated count-up */}
        <motion.div
          variants={containerVariants}
          className="grid gap-3 sm:grid-cols-3"
        >
          {PROJECTS_PAGE_DATA.stats.map((stat) => {
            const Icon = lucideIcons[stat.icon] ?? Sparkles;
            const value = getStatValue(stat.label);
            return (
              <motion.div
                key={stat.label}
                variants={itemVariants}
                whileHover={{ y: -4 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 22,
                }}
                className="group relative flex items-start gap-4 border border-white/10 bg-[#06080f]/82 p-5 transition-colors hover:border-white/20 hover:bg-white/5"
              >
                <CornerPluses size={10} strokeWidth={0.75} />
                <div
                  className={cn(
                    "grid size-10 place-items-center border border-white/10 bg-black/40 transition-colors group-hover:bg-white/4",
                    stat.color,
                  )}
                >
                  <Icon size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    {stat.label.replace(/_/g, " ")}
                  </span>
                  <span className="mt-1 text-3xl font-extrabold text-white">
                    <AnimatedNumber value={value} />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.section>

      {/* Featured work ------------------------------------------------------ */}
      <motion.section
        ref={featuredSectionRef}
        {...sectionReveal}
        className="flex scroll-mt-20 flex-col gap-8"
      >
        <SectionTitle
          kicker="featured.work"
          title={PROJECTS_PAGE_DATA.tabs.featured.label}
        >
          <span className="font-mono text-cyan-200/80">
            {filteredProjects.length} of {PROJECTS.length} case studies
          </span>
        </SectionTitle>
        <EditorPanel
          filename={PROJECTS_PAGE_DATA.tabs.featured.editorPanel.filename}
          status={
            searchDebouncer.state.isPending
              ? "debouncing  query..."
              : `${filteredProjects.length} matched  virtualized`
          }
        >
          {/* Search, sort & layout toolbar */}
          <div className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  size={15}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500"
                />
                <Input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search projects, stack, role..."
                  aria-label="Search projects"
                  className="h-10 border-white/10 bg-black/45 pl-9 pr-9 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus-visible:border-cyan-300/50 focus-visible:ring-cyan-300/20"
                />
                {searchInput ? (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-500 transition hover:text-zinc-200"
                  >
                    <X size={14} />
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Sort control */}
                <div className="inline-flex items-center gap-1.5 border border-white/10 bg-black/45 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300">
                  <ArrowDownUp size={13} className="text-cyan-300" />
                  <select
                    aria-label="Sort projects"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortMode)}
                    className="bg-transparent text-zinc-200 outline-none cursor-pointer"
                  >
                    <option value="newest" className="bg-zinc-950">
                      newest first
                    </option>
                    <option value="oldest" className="bg-zinc-950">
                      oldest first
                    </option>
                    <option value="alpha" className="bg-zinc-950">
                      title a–z
                    </option>
                    <option value="stack" className="bg-zinc-950">
                      largest stack
                    </option>
                  </select>
                </div>

                {/* View toggle */}
                <div className="inline-flex border border-white/10 bg-black/45 p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] transition",
                      viewMode === "grid"
                        ? "bg-cyan-400/15 text-cyan-200"
                        : "text-zinc-500 hover:text-zinc-200",
                    )}
                  >
                    <LayoutGrid size={13} />
                    grid
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    aria-pressed={viewMode === "list"}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] transition",
                      viewMode === "list"
                        ? "bg-cyan-400/15 text-cyan-200"
                        : "text-zinc-500 hover:text-zinc-200",
                    )}
                  >
                    <List size={13} />
                    list
                  </button>
                </div>

                {hasActiveFilter ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 border border-fuchsia-300/30 bg-fuchsia-300/10 px-2.5 py-1.5 font-mono text-[11px] text-fuchsia-100 transition hover:bg-fuchsia-300/20"
                  >
                    <X size={12} />
                    reset
                  </button>
                ) : null}
              </div>
            </div>

            {/* Tech filter chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedTech(null);
                  setSelectedCategory(null);
                }}
                className={cn(
                  "border px-2.5 py-1 font-mono text-[11px] transition",
                  !selectedTech && !selectedCategory
                    ? "border-cyan-300/50 bg-cyan-400/15 text-cyan-100"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-200",
                )}
              >
                all ({PROJECTS.length})
              </button>
              {TOP_TECH_FILTERS.map((tech) => {
                const active = selectedTech === tech;
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => handleSelectTech(tech)}
                    className={cn(
                      "border px-2.5 py-1 font-mono text-[11px] transition",
                      active
                        ? "border-cyan-300/50 bg-cyan-400/15 text-cyan-100"
                        : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-200",
                    )}
                  >
                    {tech}
                  </button>
                );
              })}
              {selectedCategory ? (
                <span className="inline-flex items-center gap-1.5 border border-emerald-300/40 bg-emerald-400/15 px-2.5 py-1 font-mono text-[11px] text-emerald-100">
                  category: {selectedCategory}
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    aria-label="Clear category filter"
                    className="hover:text-white"
                  >
                    <X size={12} />
                  </button>
                </span>
              ) : null}
            </div>
          </div>

          {filteredProjects.length > 0 ? (
            <VirtualizedProjectList
              projects={filteredProjects}
              orientation={viewMode === "list" ? "horizontal" : "vertical"}
              columns={viewMode === "list" ? 1 : { base: 1, lg: 2 }}
              className="mt-2"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 border border-white/10 bg-black/40 px-6 py-14 text-center">
              <p className="font-mono text-sm text-zinc-300">
                No case studies matched your current filter.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="border border-cyan-300/40 bg-cyan-300/10 px-4 py-2 font-mono text-xs text-cyan-100 transition hover:bg-cyan-300/20"
              >
                show all {PROJECTS.length} projects
              </button>
            </div>
          )}
        </EditorPanel>
      </motion.section>

      {/* Technology arsenal ------------------------------------------------- */}
      <motion.section {...sectionReveal} className="flex flex-col gap-8">
        <SectionTitle
          kicker="tech.stack"
          title={PROJECTS_PAGE_DATA.tabs.stack.label}
        >
          <span className="font-mono text-emerald-200/80">
            {CATEGORIES_INDEX.length} categories · click to filter
          </span>
        </SectionTitle>
        <EditorPanel
          filename={PROJECTS_PAGE_DATA.tabs.stack.editorPanel.filename}
          status={PROJECTS_PAGE_DATA.tabs.stack.editorPanel.status}
        >
          <motion.div
            {...gridReveal}
            className="mt-2 grid gap-3 p-2 sm:grid-cols-2 lg:grid-cols-3"
          >
            {CATEGORIES_INDEX.map((item) => {
              const isSelected = selectedCategory === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => handleSelectCategory(item.category)}
                  className={cn(
                    "group flex flex-col gap-2 border px-4 py-3 text-left font-mono text-sm transition-[transform,colors] duration-200 hover:-translate-y-0.5",
                    isSelected
                      ? "border-emerald-300/50 bg-emerald-300/15 text-emerald-100"
                      : "border-white/10 bg-black/45 text-zinc-300 hover:border-emerald-300/40 hover:bg-emerald-300/10 hover:text-emerald-100",
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-3">
                      <Box
                        size={15}
                        className={cn(
                          "shrink-0 transition",
                          isSelected
                            ? "text-emerald-300"
                            : "text-zinc-500 group-hover:text-emerald-300",
                        )}
                      />
                      <span className="truncate">{item.category}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-zinc-500 group-hover:text-emerald-200">
                      {item.count}
                    </span>
                  </div>
                  <p className="truncate text-[10px] text-zinc-500">
                    {item.rawSkills.slice(0, 4).join(" · ")}
                    {item.rawSkills.length > 4
                      ? ` +${item.rawSkills.length - 4}`
                      : ""}
                  </p>
                </button>
              );
            })}
          </motion.div>
        </EditorPanel>
      </motion.section>

      {/* Open source -------------------------------------------------------- */}
      <motion.section {...sectionReveal} className="flex flex-col gap-8">
        <SectionTitle
          kicker="open.source"
          title={PROJECTS_PAGE_DATA.tabs.openSource.label}
        >
          <span className="font-mono text-fuchsia-200/80">
            {filteredOpenSource.length} of {OPEN_SOURCE_PROJECTS.length}{" "}
            references
          </span>
        </SectionTitle>
        <EditorPanel
          filename={PROJECTS_PAGE_DATA.tabs.openSource.editorPanel.filename}
          status={PROJECTS_PAGE_DATA.tabs.openSource.editorPanel.status}
        >
          {filteredOpenSource.length > 0 ? (
            <VirtualizedGrid
              items={filteredOpenSource}
              columns={{ base: 1, md: 2 }}
              estimateRowHeight={180}
              gap={16}
              overscan={3}
              className="mt-2"
              getItemKey={(project) => project.name}
              renderItem={(project) => (
                <Card className="h-full border-white/10 bg-[#06080f]/88 text-zinc-100 transition-colors hover:border-fuchsia-300/30">
                  <CardHeader>
                    <CardTitle className="font-mono text-xl text-white">
                      {project.name}
                    </CardTitle>
                    <CardDescription className="text-zinc-400">
                      {project.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto">
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-2 border border-fuchsia-300/30 bg-fuchsia-300/10 px-3 py-2 font-mono text-xs text-fuchsia-50 transition hover:bg-fuchsia-300/20"
                    >
                      visit source
                      <ExternalLink
                        size={14}
                        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </a>
                  </CardContent>
                </Card>
              )}
            />
          ) : (
            <p className="py-8 text-center font-mono text-xs text-zinc-400">
              No open-source references matched &ldquo;{debouncedSearch}&rdquo;.
            </p>
          )}
        </EditorPanel>
      </motion.section>
    </div>
  );
}
