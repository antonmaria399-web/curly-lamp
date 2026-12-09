import { supabaseServer, getUser } from "@/lib/supabase/server";
import { fail, json, sameOrigin } from "@/lib/http";
import { AnswersSchema, mergeAnswers, type Answers } from "@/lib/answers";

/** Saves the "make it yours" answers on the account (profiles.answers, own row only via RLS + column grant). */
export async function POST(req: Request) {
  if (!(await sameOrigin())) return fail("Bad origin", 403);
  const user = await getUser();
  if (!user) return json({ ok: false, saved: "local" });
  const parsed = AnswersSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Bad answers");
  const sb = await supabaseServer();
  const { data } = await sb.from("profiles").select("answers").eq("id", user.id).maybeSingle();
  const prev = AnswersSchema.safeParse(data?.answers ?? {});
  const next: Answers = mergeAnswers(prev.success ? prev.data : {}, parsed.data);
  // Keep it small: the 50 most recent leak answers.
  if (next.uses) next.uses = Object.fromEntries(Object.entries(next.uses).slice(-50));
  const { error } = await sb.from("profiles").update({ answers: next }).eq("id", user.id);
  if (error) return fail("Couldn't save", 500);
  return json({ ok: true });
}
