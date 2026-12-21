export interface Differentiator {
  index: string;
  title: string;
  description: string;
  tag: string;
}

export const differentiatorsData: Differentiator[] = [
  {
    index: "01",
    title: "Business-first thinking",
    description:
      "Every design choice and technical build starts with how your business actually earns trust, serves customers, and saves time.",
    tag: "Strategy",
  },
  {
    index: "02",
    title: "Design that serves a purpose",
    description:
      "Visual craft is paired with clear hierarchy, fast comprehension, and friction-free pathways—never decoration for its own sake.",
    tag: "Craft",
  },
  {
    index: "03",
    title: "Technology that solves real problems",
    description:
      "We recommend modern tools when they make life simpler and measurably easier to maintain, skipping trend-chasing complexity.",
    tag: "Engineering",
  },
  {
    index: "04",
    title: "Scalable digital solutions",
    description:
      "Clean, modular architecture lets you launch lean today and add pages, integrations, automations, or portals as you grow.",
    tag: "Architecture",
  },
  {
    index: "05",
    title: "Clear communication",
    description:
      "No jargon walls or silent weeks. We explain tradeoffs in plain English, share regular checkpoints, and keep decisions transparent.",
    tag: "Partnership",
  },
  {
    index: "06",
    title: "Integrated services",
    description:
      "Brand, website, search visibility, automation, and internal software work as one cohesive ecosystem instead of fragmented vendors.",
    tag: "Unity",
  },
  {
    index: "07",
    title: "Focus on measurable outcomes",
    description:
      "We track practical indicators like speed, usability, inquiry clarity, and workflow reliability—without promising guaranteed rankings or revenue.",
    tag: "Accountability",
  },
];
