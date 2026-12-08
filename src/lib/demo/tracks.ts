// ─── Demo talk tracks: one story per persona ─────────────────────────────────
//
// What /demo shows and what the presenter guide (components/demo/DemoGuide.tsx)
// walks through in demo mode. Each track opens with "Imagine you wake up
// tomorrow and ...", then follows the route a presenter takes that persona
// through the app: what is on screen, what to say, what to click next.
//
// The figures in `proof` are what the seeded data shows (checked on the pages);
// agent answers are live, so a run may word a finding differently. Keep a step's
// route a real page: the guide matches the current path against it.

export type DemoPersona =
  | "supply"
  ;

export type DemoStep = {
  title: string;
  /** Where the step happens. May carry a query (?q= auto-asks an agent). */
  route: string;
  /** What is on screen to point at. */
  show: string;
  /** The line to say. */
  say: string;
  /** What to click to move the story on. */
  click?: string;
  /** Figures worth quoting on this step. */
  proof?: string[];
};

export type DemoTrack = {
  id: DemoPersona;
  role: string;
  minutes: number;
  /** "Imagine you wake up tomorrow and ..." */
  hook: string;
  /** Why it matters before lunch. */
  stakes: string;
  today: string[];
  withIt: string[];
  steps: DemoStep[];
  close: string;
  /** The Snowflake capabilities the track shows. */
  snowflake: string[];
  /** Set-up and clean-up so the story lands the same way every time. */
  prep: string[];
};

const q = (s: string) => encodeURIComponent(s);

export const DEMO_TRACKS: DemoTrack[] = [
  {
    id: "supply",
    role: "Supply Chain Planner",
    minutes: 9,
    hook:
      "Imagine you wake up tomorrow and 12 of your 17 NSW stores have no Rascal + Friends Crawler Nappies, the DC has none to send, and the supplier's scorecard says it's not their fault.",
    stakes:
      "Every week out costs sales and sends customers to Woolworths, and chasing the wrong supplier wastes the week.",
    today: [
      "An exception email, a phone call to the supplier, and a guess at how much to transfer",
      "Planner overrides in the demand feed that nobody reviews",
      "DIFOT penalties argued from the supplier's scorecard, not ours",
    ],
    withIt: [
      "Alerts that turn straight into a recovery plan",
      "A recovery plan with costed options, approved in one click",
      "A DIFOT investigator that tells you whether a miss was the supplier's or ours",
    ],
    steps: [
      {
        title: "The morning picture",
        route: "/replenishment",
        show: "Replenishment dashboard: weeks of cover by brand. Uppababy, Huggies, Rascal + Friends and Bonds Baby are critical; Bugaboo is overstocked.",
        say: "POs, DC stock, the forecast and POS live in one place, so this is one view of the whole network. Four brands are critically low on cover, and Bugaboo is sitting on far too much.",
        click: "Open Alerts.",
        proof: ["Rascal + Friends 3 weeks of cover, below the 4-week minimum", "Bugaboo 18.3 weeks: overstock"],
      },
      {
        title: "One alert, two problems",
        route: "/replenishment/alerts",
        show: "The critical Rascal + Friends card: Rascal & Co has short-shipped NSW Crawler Nappies since May and NSW stores are running out.",
        say: "The supplier is short-shipping and the DC has nothing to send. Every day we wait is another day of empty shelves in NSW.",
        click: "Click Build a recovery plan on the Rascal + Friends card.",
      },
      {
        title: "Build the recovery",
        route: `/replenishment/recovery?q=${q("Rascal + Friends Crawler Nappies are out of stock in NSW. Get them back on shelf.")}`,
        show: "The Stockout Recovery agent's options: A transfer, B PO, C both, each costed, with the recommended option marked.",
        say: "It reads real demand from the tills and actual DC stock, then costs each way back to cover. Transfer alone isn't enough while supplier fill is under 90%, so it recommends both: move stock from VIC now and raise a PO to sustain it.",
        click: "Approve the recommended option. NSW moves from SHORT to LOW.",
        proof: ["12 of 17 NSW stores out, about 0.6 weeks of cover", "About AUD 467 a week of lost sales", "Option C: 79 units from VIC plus a 240-unit PO"],
      },
      {
        title: "Them or us?",
        route: `/replenishment/investigate?q=${q("Which suppliers are below the DIFOT target, and is it them or us?")}`,
        show: "The DIFOT Investigator: each supplier below the 96% target, with the miss attributed to SUPPLIER or BABY_MART and the evidence for each.",
        say: "Rascal & Co's misses are theirs: that's a credit claim. Kimberly-Clark's Huggies Crawler misses are ours: we ordered against an inflated demand feed. We'd have penalised the wrong supplier.",
        click: "Follow the Build a recovery plan hand-off on any supplier action, or move on.",
      },
      {
        title: "Find the source",
        route: "/replenishment/demand",
        show: "Customer Demand. Open Huggies, then a Crawler Nappies SKU: the override banner names the planner, the dates and the review date.",
        say: "Here's where the inflated orders came from: a manual uplift for a supplier TV campaign, past its review date and still live. Fix the override and the next PO is sized on what the tills sell.",
        click: "Point at the override banner. Check the DIFOT impact re-runs the investigator on that line, if there's time.",
      },
    ],
    close:
      "Before the first coffee is cold, stock is moving back into NSW, and you know which supplier to chase and which mistake was yours to fix.",
    snowflake: [
      "Cortex Agents with procedure tools that write DRAFT plans",
      "Human approval writing back to Snowflake tables",
      "One copy of POs, DC stock, the forecast and POS",
    ],
    prep: [
      "Stockout Recovery: press Reset demo before you present, so NSW is short again.",
      "Reset again after the demo.",
    ],
  },
];

export const trackById = (id: string | null | undefined): DemoTrack | undefined =>
  DEMO_TRACKS.find((t) => t.id === id);

/** The path a step's route points at, decoded, without its query. */
export function stepPath(route: string): string {
  const p = route.split("?")[0].split("#")[0];
  try { return decodeURIComponent(p); } catch { return p; }
}

/** The step of `track` a page is on. Two steps can share a page (/agent asks
 *  the decline, then the spike), so a page's ?q= picks the step that asks that
 *  question; otherwise the current step if it is on this page; otherwise the
 *  first step on it. -1 when the page is not in the track. The brand page's
 *  Investigate links carry ?q=, so a presenter who clicks them lands on the
 *  right step without touching Next. */
export function stepForPath(track: DemoTrack, pathname: string, current = -1, search = ""): number {
  let path = pathname;
  try { path = decodeURIComponent(pathname); } catch { /* keep raw */ }
  path = path.replace(/\/+$/, "") || "/";
  const onPage = track.steps.map((_, i) => i).filter((i) => stepPath(track.steps[i].route) === path);
  if (!onPage.length) return -1;
  const q = new URLSearchParams(search).get("q");
  if (q !== null) {
    const asked = onPage.find((i) => new URLSearchParams(track.steps[i].route.split("?")[1] ?? "").get("q") === q);
    if (asked !== undefined) return asked;
  }
  return current >= 0 && onPage.includes(current) ? current : onPage[0];
}

/** A step's route with the persona tag, so a shared page (/agent) keeps the
 *  track's sidebar across the full-page reload. */
export function stepHref(track: DemoTrack, step: DemoStep): string {
  if (!/^\/(agent|assessment|settings|demo)(\/|\?|$)/.test(step.route)) return step.route;
  return step.route + (step.route.includes("?") ? "&" : "?") + `persona=${track.id}`;
}
