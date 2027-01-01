import { init } from "@plausible-analytics/tracker";

const DOMAIN = "mta-subway-alert-affected-riders.yufeng.place";

export function initAnalytics() {
  // Skip local development and other people's deployments.
  if (window.location.hostname !== DOMAIN) return;

  init({
    domain: DOMAIN,
    endpoint: "https://plausible.yufeng.place/api/event",
    outboundLinks: true,
  });
}
