"use client";

import { type Project, ProjectCard } from "@/components/project-card";
import {
  type ResponsiveColumns,
  VirtualizedGrid,
} from "@/components/VirtualizedGrid";
import { projectSlug } from "@/lib/portfolio";

interface VirtualizedProjectListProps {
  projects: readonly Project[];
  orientation?: "vertical" | "horizontal";
  columns?: number | ResponsiveColumns;
  gap?: number;
  overscan?: number;
  maxTech?: number;
  className?: string;
}

export function VirtualizedProjectList({
  projects,
  orientation = "vertical",
  columns,
  gap,
  overscan = 3,
  maxTech = 6,
  className,
}: VirtualizedProjectListProps) {
  "use no memo";

  const isHorizontal = orientation === "horizontal";
  const resolvedColumns = columns ?? (isHorizontal ? 1 : { base: 1, lg: 2 });
  const resolvedGap = gap ?? (isHorizontal ? 20 : 24);
  const estimateRowHeight = isHorizontal ? 250 : 410;

  return (
    <VirtualizedGrid
      items={projects}
      columns={resolvedColumns}
      estimateRowHeight={estimateRowHeight}
      gap={resolvedGap}
      overscan={overscan}
      className={className}
      getItemKey={(project) => `${orientation}-${projectSlug(project.title)}`}
      renderItem={(project, index) => (
        <ProjectCard
          project={project}
          index={index}
          orientation={orientation}
          maxTech={maxTech}
        />
      )}
    />
  );
}
