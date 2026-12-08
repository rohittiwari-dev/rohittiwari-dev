export type NotebookItem = {
  id: string;
  title: string;
  subtitle: string;
  domain: string;
  url: string;
  image: string;
  badge: string;
  description: string;
  highlights: string[];
  accent: {
    grad: string;
    border: string;
    badge: string;
    text: string;
    glow: string;
  };
};

export const NOTEBOOKS: NotebookItem[] = [
  {
    id: "dsa-cheat-sheet",
    title: "DSA Cheat Sheet",
    subtitle: "Hand-drawn notes · Booklet edition",
    domain: "dsa-rt.netlify.app",
    url: "https://dsa-rt.netlify.app",
    image: "/notebooks/dsa-rt.png",
    badge: "ALGORITHMS",
    description:
      "Excalidraw-styled DSA notebook covering 22 core topics, complexity intuition, memory-ready TypeScript templates, 313 tracked problems, and fold-and-staple print mode.",
    highlights: [
      "22 topics",
      "313 tracked problems",
      "TypeScript templates",
      "Booklet print",
    ],
    accent: {
      grad: "from-sky-400 via-cyan-300 to-indigo-400",
      border: "hover:border-sky-300/40",
      badge: "border-sky-300/30 bg-sky-400/10 text-sky-100",
      text: "text-sky-300",
      glow: "via-sky-300/20",
    },
  },
  {
    id: "gosketch",
    title: "Gosketch",
    subtitle: "Go, sketched out",
    domain: "go-run.netlify.app",
    url: "https://go-run.netlify.app",
    image: "/notebooks/go-run.png",
    badge: "GO COURSE",
    description:
      "Beginner-to-mastery Go notebook from package main to the scheduler and GC: 116 plain-words lessons, 116 runnable programs, 172 fix-the-error puzzles, and 322 spaced-repetition cards.",
    highlights: [
      "116 lessons",
      "116 runnable programs",
      "172 fix-the-error",
      "322 review Qs",
    ],
    accent: {
      grad: "from-cyan-400 via-teal-300 to-emerald-400",
      border: "hover:border-cyan-300/40",
      badge: "border-cyan-300/30 bg-cyan-400/10 text-cyan-100",
      text: "text-cyan-300",
      glow: "via-cyan-300/20",
    },
  },
  {
    id: "rust-sketched",
    title: "Rust, Sketched",
    subtitle: "Interactive Rust Book notebook",
    domain: "rust-run.netlify.app",
    url: "https://rust-run.netlify.app",
    image: "/notebooks/rust-run.png",
    badge: "RUST BOOK",
    description:
      "The official Rust Book retold on notebook paper with 139 lessons, 335 runnable programs, 398 compiler experiments, 344 fix-the-compiler-error puzzles, and a 140-term glossary.",
    highlights: [
      "139 lessons",
      "335 runnable programs",
      "344 compiler puzzles",
      "140 glossary terms",
    ],
    accent: {
      grad: "from-amber-400 via-orange-400 to-rose-400",
      border: "hover:border-amber-300/40",
      badge: "border-amber-300/30 bg-amber-400/10 text-amber-100",
      text: "text-amber-300",
      glow: "via-amber-300/20",
    },
  },
];
