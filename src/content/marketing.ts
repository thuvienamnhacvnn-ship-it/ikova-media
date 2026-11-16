export type MkFilter = "all" | "agents" | "campaigns";

export const MK_FILTERS: { id: MkFilter; label: string }[] = [
  { id: "all", label: "ALL" },
  { id: "agents", label: "AI AGENTS" },
  { id: "campaigns", label: "CAMPAIGNS" },
];

export const MK_MODULES = [
  { id: "strategy", title: "STRATEGY", tags: ["PLAN", "POSITION", "ALIGN"], desc: "Turns a brief into a positioning map: who you speak to, what you stand for, and where each message belongs." },
  { id: "content", title: "CONTENT", tags: ["GENERATE", "ADAPT", "SCALE"], desc: "Drafts, adapts and sizes one idea for every channel, so the voice stays yours while the formats multiply." },
  { id: "conversion", title: "CONVERSION", tags: ["ATTRACT", "ENGAGE", "GROW"], desc: "Connects attention to action: landing paths, follow-ups and signals that show what is worth repeating." },
] as const;

export const NEXUS_STEPS = [
  { id: "brief", label: "BRIEF", text: "Describe the goal, audience and tone once. The agent turns it into a structured brief your team can edit." },
  { id: "create", label: "CREATE", text: "Copy, visuals and variations are drafted from the brief, each one checked against your brand rules." },
  { id: "activate", label: "ACTIVATE", text: "Approved pieces are scheduled across channels and the agent keeps watching what comes back." },
] as const;

export interface MkThumb { img: number; caption?: string; icon?: "instagram" | "youtube" | "tiktok" }

export interface MkCard {
  id: "nexus" | "orbit" | "pulse";
  title: string;
  sub: string;
  cats: MkFilter[];
  thumbs?: MkThumb[];
  modal: { intro: string; goal: string; features: string[]; roadmap: string[] };
}

export const MK_CARDS: MkCard[] = [
  {
    id: "nexus",
    title: "NEXUS AGENT",
    sub: "YOUR END-TO-END MARKETING AUTOMATION",
    cats: ["agents"],
    modal: {
      intro: "A single agent that carries a campaign from the first brief to the live channel.",
      goal: "Remove hand-offs between planning, making and publishing, so a small team can run a consistent presence.",
      features: ["Brief intake that structures goals, audience and tone", "Draft generation checked against brand rules", "Approval step before anything goes live", "Scheduling across connected channels", "A plain-language summary of what happened"],
      roadmap: ["Reusable brand memory per client", "Agent hand-over notes for human editors", "Optional multi-language drafting"],
    },
  },
  {
    id: "orbit",
    title: "ORBIT CAMPAIGNS",
    sub: "MULTI-CHANNEL CAMPAIGNS, POWERED BY AI",
    cats: ["campaigns"],
    thumbs: [{ img: 0, caption: "New Collection" }, { img: 1 }, { img: 2 }],
    modal: {
      intro: "Campaigns planned as one orbit: a central idea with satellite formats around it.",
      goal: "Keep every channel telling the same story while each format respects its own rules.",
      features: ["One idea, many formats: feed, story, video, email", "Shared calendar with channel-specific timing", "Variant testing set up from the same brief", "Asset library that stays on brand"],
      roadmap: ["Seasonal campaign templates", "Retargeting paths linked to the landing page", "Post-campaign learnings fed back into the brief"],
    },
  },
  {
    id: "pulse",
    title: "PULSE CONTENT",
    sub: "AI-NATIVE CONTENT FOR EVERY CHANNEL",
    cats: ["agents", "campaigns"],
    thumbs: [
      { img: 3, caption: "Beyond Routine.", icon: "instagram" },
      { img: 4, caption: "Smarter Creation.", icon: "youtube" },
      { img: 5, caption: "Create Forward.", icon: "tiktok" },
    ],
    modal: {
      intro: "A content engine that writes for the platform first and the calendar second.",
      goal: "Give every channel native-feeling content without rebuilding the idea from scratch each time.",
      features: ["Platform-aware captions, hooks and lengths", "Visual direction notes for each format", "Tone control from a short style guide", "Review queue with side-by-side variants"],
      roadmap: ["Video script drafts with shot lists", "Community reply suggestions", "Content reuse suggestions from past posts"],
    },
  },
];

export const MK_PROCESS = [
  { n: "01", title: "DISCOVER", sub: "UNCOVER OPPORTUNITIES", text: "We listen first: audience, market and the gaps your competitors leave open.", outputs: ["Audience notes", "Opportunity map", "Goal framing"] },
  { n: "02", title: "CONNECT", sub: "TURN INSIGHTS INTO PLANS", text: "Insights become a plan: positioning, channels and a content architecture that fits your team.", outputs: ["Positioning", "Channel plan", "Content architecture"] },
  { n: "03", title: "ACTIVATE", sub: "LAUNCH AI-DRIVEN CAMPAIGNS", text: "Agents and people launch together, with approvals where they matter and automation where they do not.", outputs: ["Agent setup", "Campaign launch", "Approval flow"] },
  { n: "04", title: "EVOLVE", sub: "LEARN, OPTIMIZE, AND SCALE", text: "What comes back is read, summarized and fed into the next round, so the system gets sharper over time.", outputs: ["Learning summary", "Optimization ideas", "Scale-up plan"] },
] as const;
