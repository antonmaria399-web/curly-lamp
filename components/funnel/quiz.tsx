"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { mergeAnswers, readLocalAnswers, type Answers } from "@/lib/answers";

export type QuizQuestion = {
  id: string;
  title: string;
  options: { value: string; label: string; line: string }[];
};

/** One question per screen, typed in (18 ms a letter), square ticks, the answer's line opening like a drawer, auto-next after 1.3 s. */
export function Quiz({
  label,
  questions,
  onAnswer,
  onDone,
  onSkip,
  dark,
}: {
  label: string;
  questions: QuizQuestion[];
  onAnswer: (id: string, value: string) => void;
  onDone: () => void;
  onSkip?: () => void;
  dark?: boolean;
}) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [typed, setTyped] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const q = questions[i];

  useEffect(() => {
    if (!q) return;
    if (reduce) {
      setTyped(q.title.length);
      return;
    }
    setTyped(0);
    const t = setInterval(() => setTyped((n) => (n >= q.title.length ? (clearInterval(t), n) : n + 1)), 18);
    return () => clearInterval(t);
  }, [q, reduce]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  if (!q) return null;
  const doneTyping = typed >= q.title.length;

  const choose = (v: string) => {
    if (timer.current) clearTimeout(timer.current);
    setPicked((p) => ({ ...p, [q.id]: v }));
    onAnswer(q.id, v);
    timer.current = setTimeout(
      () => {
        if (i + 1 < questions.length) setI(i + 1);
        else onDone();
      },
      reduce ? 600 : 1300,
    );
  };

  return (
    <div className={cn("rounded-[22px] border p-5 sm:p-7", dark ? "border-white/10 bg-white/[0.04] text-white" : "border-line bg-surface")}>
      <div className={cn("h-[3px] overflow-hidden rounded-full", dark ? "bg-white/10" : "bg-fg/10")}>
        <motion.div className="h-full rounded-full bg-lime" initial={false} animate={{ width: `${((i + (picked[q.id] ? 1 : 0)) / questions.length) * 100}%` }} transition={{ duration: 0.4 }} />
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className={cn("label-mono", dark ? "text-lime" : "text-muted")}>
          [ {label} · {i + 1} of {questions.length} ]
        </span>
        {onSkip && (
          <button onClick={onSkip} className={cn("text-xs underline-offset-4 hover:underline", dark ? "text-white/50" : "text-muted")}>
            Skip
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={reduce ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
          <h3 className="mt-3 min-h-[2.6em] text-[22px] font-semibold leading-tight tracking-[-0.02em] sm:text-[26px]" aria-label={q.title}>
            <span aria-hidden>{q.title.slice(0, typed)}</span>
            {!doneTyping && <span aria-hidden className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[2px] bg-lime" style={{ animation: "blink 1s step-end infinite" }} />}
          </h3>
          <ul className={cn("mt-5 divide-y transition-opacity duration-300", dark ? "divide-white/10" : "divide-line", doneTyping ? "opacity-100" : "opacity-0")}>
            {q.options.map((o) => {
              const on = picked[q.id] === o.value;
              return (
                <li key={o.value}>
                  <button
                    onClick={() => choose(o.value)}
                    disabled={!doneTyping}
                    className={cn("flex w-full items-center gap-3 py-3.5 text-left text-[16px] font-medium transition active:scale-[0.99]", on ? "" : dark ? "text-white/85 hover:text-white" : "text-fg/85 hover:text-fg")}
                    aria-pressed={on}
                  >
                    <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border transition", on ? "border-lime bg-lime text-ink" : dark ? "border-white/30" : "border-fg/30")}>
                      {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                    {o.label}
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 0.8, 0.24, 1] }}
                        className={cn("overflow-hidden pl-8 text-sm", dark ? "text-white/60" : "text-muted")}
                      >
                        <span className="block pb-3.5">{o.line}</span>
                      </motion.p>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </motion.div>
      </AnimatePresence>

      {i > 0 && (
        <button
          onClick={() => {
            if (timer.current) clearTimeout(timer.current);
            setI(i - 1);
          }}
          className={cn("mt-3 inline-flex items-center gap-1.5 text-sm", dark ? "text-white/60" : "text-muted")}
        >
          <ArrowLeft className="h-4 w-4" /> Previous question
        </button>
      )}
    </div>
  );
}

/** This browser's answers merged over the account's (profiles.answers), kept in sync across components. */
export function useAnswers(server?: Answers | null) {
  const [a, setA] = useState<Answers>(server ?? {});
  useEffect(() => {
    const load = () => setA(mergeAnswers(server ?? {}, readLocalAnswers()));
    load();
    window.addEventListener("bdg-answers", load);
    return () => window.removeEventListener("bdg-answers", load);
  }, [server]);
  return a;
}
