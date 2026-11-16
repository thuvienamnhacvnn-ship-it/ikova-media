export type WaFilter = "all" | "sites" | "apps";

export const WA_FILTERS: { id: WaFilter; label: string }[] = [
  { id: "all", label: "ALL" },
  { id: "sites", label: "WEBSITES" },
  { id: "apps", label: "WEB APPS" },
];

export interface WaProject {
  id: "sora" | "maison" | "flow";
  name: string;
  tag: string;
  kind: Exclude<WaFilter, "all">;
  url: string;
  intro: string;
  goal: string;
  features: string[];
  roadmap: string[];
}

export const WA_PROJECTS: WaProject[] = [
  {
    id: "sora",
    name: "SORA DINING",
    tag: "HOSPITALITY",
    kind: "sites",
    url: "soradining.com",
    intro: "Concept website for a contemporary Japanese restaurant. A seasonal story told through light, wood and food.",
    goal: "Let a guest feel the room before they arrive, and make booking a table the easiest thing on the page.",
    features: ["Full-bleed hero that follows the season", "Menu with dietary notes and seasonal rotation", "Chef profile and story section", "Reservation flow with a one-tap Book a Table", "Mobile layout that keeps the booking button within reach"],
    roadmap: ["Live availability from the booking system", "Private dining and events enquiry", "Seasonal menu editor for the kitchen team"],
  },
  {
    id: "maison",
    name: "MAISON STUDIO",
    tag: "ARCHITECTURE",
    kind: "sites",
    url: "maisonstudio.co",
    intro: "Concept portfolio for an architecture and interior studio. Quiet type, generous space, large photography.",
    goal: "Show projects the way the studio sees them: calm, spatial and human, with the photography doing the talking.",
    features: ["Project gallery with large, uncropped imagery", "Studio and journal sections", "Light editorial type system", "Enquiry page with a short project brief", "Fast image loading with graceful placeholders"],
    roadmap: ["Project filters by typology and place", "Case-study template with drawings", "Journal with an editor-friendly workflow"],
  },
  {
    id: "flow",
    name: "FLOW WORKSPACE",
    tag: "WEB APPLICATION",
    kind: "apps",
    url: "flowworkspace.ai",
    intro: "Concept web app for scheduling. An AI assistant that understands appointments, clients and the day ahead.",
    goal: "Take the busywork out of booking: plan, move and confirm appointments in plain language.",
    features: ["Month calendar with a clear day focus", "Upcoming list for the selected day", "Clients and appointments in one place", "AI assistant for rescheduling and reminders", "Keyboard-friendly, responsive layout"],
    roadmap: ["Two-way calendar sync", "Client self-booking page", "Reminder rules per appointment type"],
  },
];

export const WA_SKILLS = ["UX STRATEGY", "UI DESIGN", "DEVELOPMENT", "AI INTEGRATION"];

/** Dữ liệu mẫu cho UI Flow (Sample, không phải dữ liệu thật). */
export const FLOW_SAMPLE: { title: string; time: string }[] = [
  { title: "Client Consultation", time: "10:00 – 10:45" },
  { title: "Project Review", time: "14:00 – 15:00" },
  { title: "Planning Session", time: "11:30 – 12:00" },
  { title: "Follow-up Call", time: "16:00 – 16:30" },
];
