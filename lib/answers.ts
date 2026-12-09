import { z } from "zod";
import type { Leak } from "./types";
import { usd } from "./cn";

/** Rule 3b: the questions that make the leak report THEIRS. Each answer changes what the report says. */

export const GOALS = {
  emergency: { short: "an emergency fund", label: "An emergency fund", phrase: "your emergency fund", line: "Even a few hundred dollars set aside turns a bad week into a small problem." },
  card: { short: "paying off a card", label: "Paying off a credit card", phrase: "paying off your card", line: "Every dollar that stops leaking can go to the card with the highest rate." },
  trip: { short: "a trip", label: "A trip or something big", phrase: "your trip", line: "Leaks you cut today become a real date on the calendar." },
  breathing: { short: "more room each month", label: "More room at the end of the month", phrase: "more room each month", line: "No big plan needed: just keep what you already earn." },
} as const;
export type GoalKey = keyof typeof GOALS;

export const USES = {
  weekly: { label: "Yes, every week", verdict: "Keep it: you use it", tone: "gain" },
  sometimes: { label: "Sometimes", verdict: "Worth a look: maybe a cheaper plan", tone: "muted" },
  rarely: { label: "Hardly ever", verdict: "Cancel candidate", tone: "loss" },
  forgot: { label: "I forgot I had it", verdict: "Cancel candidate: you forgot it", tone: "loss" },
} as const;
export type UseKey = keyof typeof USES;

export const TARGETS = [25, 50, 100, 200] as const;

export const AnswersSchema = z.object({
  goal: z.enum(Object.keys(GOALS) as [GoalKey, ...GoalKey[]]).optional(),
  uses: z.record(z.string().max(80), z.enum(Object.keys(USES) as [UseKey, ...UseKey[]])).optional(),
  target: z.number().min(0).max(100000).optional(),
});
export type Answers = z.infer<typeof AnswersSchema>;

const KEY = "bdg_answers";

/** Accounts made before the quiz existed skip it (rule: existing users skip the new onboarding). */
export const QUIZ_SINCE = "2026-12-09T00:00:00Z";

export function profileAnswers(profile: { answers?: unknown; created_at?: string } | null | undefined): { answers: Answers; quiz: boolean } {
  const p = AnswersSchema.safeParse(profile?.answers ?? {});
  return { answers: p.success ? p.data : {}, quiz: !profile?.created_at || Date.parse(profile.created_at) >= Date.parse(QUIZ_SINCE) };
}

export function readLocalAnswers(): Answers {
  try {
    const p = AnswersSchema.safeParse(JSON.parse(localStorage.getItem(KEY) || "{}"));
    return p.success ? p.data : {};
  } catch {
    return {};
  }
}

export function mergeAnswers(a: Answers, b: Answers): Answers {
  return { ...a, ...b, uses: { ...(a.uses ?? {}), ...(b.uses ?? {}) } };
}

/** Saves in this browser at once, and on the account when signed in (profiles.answers). */
export function saveAnswers(patch: Answers): Answers {
  const next = mergeAnswers(readLocalAnswers(), patch);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("bdg-answers"));
  } catch {}
  pushAnswers(next);
  return next;
}

/** Sends this browser's answers to the account (no-op when signed out). */
export function pushAnswers(a: Answers = readLocalAnswers()) {
  if (!Object.keys(a).length) return;
  fetch("/api/answers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(a), keepalive: true }).catch(() => {});
}

/** "For your goal — paying off your card: Hulu alone is $215.88 a year toward it." */
export function goalLine(goal: GoalKey, yearly: number, subject: string, verb = "alone is") {
  return `${subject} ${verb} ${usd(yearly)} a year toward ${GOALS[goal].phrase}.`;
}

/** Which leaks (biggest first) reach a monthly target, if any set does. */
export function pathToTarget(leaks: Leak[], target: number) {
  const pick: Leak[] = [];
  let sum = 0;
  for (const l of [...leaks].sort((a, b) => b.monthly - a.monthly)) {
    if (sum >= target) break;
    pick.push(l);
    sum += l.monthly;
  }
  return { pick, sum, reached: sum >= target };
}

export function listNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}
