const BASE = "https://dptc.website";

const routes = [
  { path: "", priority: 1 },
  { path: "/catalog", priority: 0.9 },
  { path: "/brands", priority: 0.7 },
  { path: "/promotions", priority: 0.7 },
  { path: "/about", priority: 0.6 },
  { path: "/blog", priority: 0.6 },
  { path: "/contacts", priority: 0.6 },
  { path: "/support", priority: 0.5 },
  { path: "/terms", priority: 0.4 },
  { path: "/privacy-policy", priority: 0.3 },
  { path: "/user-agreement", priority: 0.3 },
];

export default function sitemap() {
  return routes.map(({ path, priority }) => ({
    url: `${BASE}${path}`,
    changeFrequency: "weekly",
    priority,
  }));
}
