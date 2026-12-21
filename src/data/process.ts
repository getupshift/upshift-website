export interface ProcessStep {
  index: string;
  phase: string;
  title: string;
  description: string;
  output: string;
}

export const processSteps: ProcessStep[] = [
  {
    index: "01",
    phase: "Discover",
    title: "Understand before proposing.",
    description:
      "Understand the business, challenges, goals and opportunities. We listen closely to how your team works today and where momentum slows down.",
    output: "Discovery brief & opportunity map",
  },
  {
    index: "02",
    phase: "Strategize",
    title: "Choose the right path.",
    description:
      "Develop the right approach, technology and creative direction. No bloated feature lists—just clear scope aligned to practical priorities.",
    output: "Roadmap, architecture & creative direction",
  },
  {
    index: "03",
    phase: "Build",
    title: "Craft with precision.",
    description:
      "Design, develop, integrate and bring the solution to life in transparent checkpoints so you always see progress taking shape.",
    output: "Working design, code & connected systems",
  },
  {
    index: "04",
    phase: "Launch",
    title: "Ship with confidence.",
    description:
      "Test, optimize and launch with confidence—checking responsiveness, accessibility, speed, security basics, and search readiness.",
    output: "Verified release & handoff guide",
  },
  {
    index: "05",
    phase: "Grow",
    title: "Keep moving forward.",
    description:
      "Monitor, improve and continuously move forward as your business, audience, and technology requirements evolve.",
    output: "Iterative improvements & ongoing support",
  },
];
