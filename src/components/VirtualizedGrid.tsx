"use client";

import {
  useDebouncedCallback,
  useThrottledCallback,
} from "@tanstack/react-pacer";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

export interface ResponsiveColumns {
  base: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}

interface VirtualizedGridProps<T> {
  items: readonly T[];
  renderItem: (item: T, index: number) => ReactNode;
  getItemKey: (item: T, index: number) => string | number;
  columns?: number | ResponsiveColumns;
  estimateRowHeight?: number;
  gap?: number;
  overscan?: number;
  className?: string;
  rowClassName?: string;
}

function getDocumentOffsetTop(el: HTMLElement): number {
  let top = 0;
  let current: HTMLElement | null = el;
  while (current) {
    top += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  return top;
}

function resolveColumns(
  columns: number | ResponsiveColumns,
  width: number,
): number {
  if (typeof columns === "number") return Math.max(1, columns);
  if (width >= 1280 && columns.xl) return columns.xl;
  if (width >= 1024 && columns.lg) return columns.lg;
  if (width >= 768 && columns.md) return columns.md;
  if (width >= 640 && columns.sm) return columns.sm;
  return columns.base;
}

const COL_CLASSES: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

const SM_COL_CLASSES: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
};

const MD_COL_CLASSES: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

const LG_COL_CLASSES: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

const XL_COL_CLASSES: Record<number, string> = {
  1: "xl:grid-cols-1",
  2: "xl:grid-cols-2",
  3: "xl:grid-cols-3",
  4: "xl:grid-cols-4",
};

function staticGridClasses(columns: number | ResponsiveColumns): string {
  if (typeof columns === "number") {
    return COL_CLASSES[columns] ?? "grid-cols-1";
  }
  return cn(
    COL_CLASSES[columns.base] ?? "grid-cols-1",
    columns.sm ? SM_COL_CLASSES[columns.sm] : undefined,
    columns.md ? MD_COL_CLASSES[columns.md] : undefined,
    columns.lg ? LG_COL_CLASSES[columns.lg] : undefined,
    columns.xl ? XL_COL_CLASSES[columns.xl] : undefined,
  );
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function VirtualizedGrid<T>({
  items,
  renderItem,
  getItemKey,
  columns = { base: 1, lg: 2 },
  estimateRowHeight = 400,
  gap = 24,
  overscan = 3,
  className,
  rowClassName,
}: VirtualizedGridProps<T>) {
  "use no memo";

  const listRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [cols, setCols] = useState<number>(() =>
    typeof columns === "number" ? Math.max(1, columns) : columns.base,
  );
  const [scrollMargin, setScrollMargin] = useState(0);

  const updateColumns = useDebouncedCallback(
    () => {
      if (typeof window === "undefined") return;
      const nextCols = resolveColumns(columns, window.innerWidth);
      setCols((prev) => (prev === nextCols ? prev : nextCols));
    },
    { wait: 100 },
  );

  const syncScrollMargin = useThrottledCallback(
    () => {
      const el = listRef.current;
      if (!el || typeof window === "undefined") return;
      const next = Math.max(0, Math.round(getDocumentOffsetTop(el)));
      setScrollMargin((prev) => (Math.abs(prev - next) > 1 ? next : prev));
    },
    { wait: 80, leading: true, trailing: true },
  );

  useIsomorphicLayoutEffect(() => {
    if (typeof window === "undefined") return;
    setMounted(true);

    const nextCols = resolveColumns(columns, window.innerWidth);
    setCols((prev) => (prev === nextCols ? prev : nextCols));

    const el = listRef.current;
    if (el) {
      const next = Math.max(0, Math.round(getDocumentOffsetTop(el)));
      setScrollMargin(next);
    }

    const onResize = () => {
      updateColumns();
      syncScrollMargin();
    };
    window.addEventListener("resize", onResize, { passive: true });

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && document.body) {
      resizeObserver = new ResizeObserver(() => {
        syncScrollMargin();
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
    };
  }, [columns, updateColumns, syncScrollMargin]);

  const rows = useMemo(() => {
    const result: T[][] = [];
    const step = Math.max(1, cols);
    for (let i = 0; i < items.length; i += step) {
      result.push(items.slice(i, i + step));
    }
    return result;
  }, [items, cols]);

  const virtualizer = useWindowVirtualizer({
    count: rows.length,
    enabled: mounted,
    estimateSize: () => estimateRowHeight,
    overscan,
    gap,
    scrollMargin,
    initialOffset: 0,
    initialRect: { width: 1280, height: 900 },
    getItemKey: (rowIndex) => {
      const row = rows[rowIndex];
      if (!row) return `empty-${rowIndex}`;
      return `${cols}:${row
        .map((item, idx) => String(getItemKey(item, rowIndex * cols + idx)))
        .join("|")}`;
    },
  });

  // Re-measure when columns, items count, or row estimate changes (e.g. view toggle)
  useIsomorphicLayoutEffect(() => {
    if (!mounted) return;
    virtualizer.measure();
    syncScrollMargin();
  }, [mounted, rows.length, cols, estimateRowHeight]);

  if (items.length === 0) {
    return null;
  }

  // Deterministic SSR + first hydration render to avoid mismatch on scrolled reloads or varying viewports
  if (!mounted) {
    const ssrPreviewCount = Math.min(items.length, 6);
    return (
      <div
        ref={listRef}
        className={cn(
          "relative grid w-full",
          staticGridClasses(columns),
          rowClassName,
          className,
        )}
        style={{ gap: `${gap}px` }}
      >
        {items.slice(0, ssrPreviewCount).map((item, idx) => (
          <div key={getItemKey(item, idx)} className="min-w-0 h-full">
            {renderItem(item, idx)}
          </div>
        ))}
      </div>
    );
  }

  const virtualRows = virtualizer.getVirtualItems();

  return (
    <div ref={listRef} className={cn("relative w-full", className)}>
      <div
        className="relative w-full"
        style={{
          height: `${virtualizer.getTotalSize()}px`,
        }}
      >
        {virtualRows.map((virtualRow) => {
          const row = rows[virtualRow.index];
          if (!row) return null;
          const startIndex = virtualRow.index * cols;

          return (
            <div
              key={virtualRow.key}
              data-index={virtualRow.index}
              ref={virtualizer.measureElement}
              className="absolute top-0 left-0 w-full will-change-transform"
              style={{
                transform: `translate3d(0, ${virtualRow.start - scrollMargin}px, 0)`,
              }}
            >
              <div
                className={cn("grid", rowClassName)}
                style={{
                  gap: `${gap}px`,
                  gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                }}
              >
                {row.map((item, colIndex) => {
                  const itemIndex = startIndex + colIndex;
                  return (
                    <div
                      key={getItemKey(item, itemIndex)}
                      className="min-w-0 h-full"
                    >
                      {renderItem(item, itemIndex)}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
