"use client";

import {
  useCallback,
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
} from "react";
import { PROFILE } from "@/content/profile";
import { track } from "@/lib/analytics";
import {
  BUILDS,
  INTENTS,
  type IntentKey,
  LIMITS,
  OPPORTUNITIES,
  REPLY_CHANNELS,
  STAGES,
  TIMELINES,
} from "@/lib/inquiry/options.ts";

type Answers = Record<string, string>;

type StepId =
  | "opportunity"
  | "hiring-details"
  | "build"
  | "stage"
  | "timeline"
  | "notes"
  | "reply"
  | "general";

const FLOWS: Record<IntentKey, StepId[]> = {
  hiring: ["opportunity", "hiring-details"],
  project: ["build", "stage", "timeline", "notes", "reply"],
  collab: ["general"],
  other: ["general"],
};

/** Which step owns each field, so a server-side field error can send the visitor back to it. */
const FIELD_STEP: Record<string, StepId> = {
  opportunity: "opportunity",
  company: "hiring-details",
  roleLink: "hiring-details",
  build: "build",
  stage: "stage",
  timeline: "timeline",
  notes: "notes",
  link: "notes",
  replyVia: "reply",
  phone: "reply",
  linkedin: "reply",
};

const CHOICES: Partial<
  Record<
    StepId,
    { title: string; field: string; options: Record<string, string> }
  >
> = {
  opportunity: {
    title: "What kind of role is it?",
    field: "opportunity",
    options: OPPORTUNITIES,
  },
  build: {
    title: "What are you looking to build?",
    field: "build",
    options: BUILDS,
  },
  stage: {
    title: "Where are you in the process?",
    field: "stage",
    options: STAGES,
  },
  timeline: {
    title: "When would you like to start?",
    field: "timeline",
    options: TIMELINES,
  },
};

interface State {
  intent: IntentKey | null;
  step: number;
  answers: Answers;
  startedAt: number;
  key: string;
}

type Action =
  | { type: "restore"; state: State }
  | { type: "intent"; intent: IntentKey }
  | { type: "answer"; field: string; value: string }
  | { type: "next" }
  | { type: "back" }
  | { type: "goto"; step: number }
  | { type: "reset" };

const STORAGE_KEY = "huzfolio-inquiry";

function newKey() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `k-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

const initialState = (): State => ({
  intent: null,
  step: 0,
  answers: {},
  startedAt: 0,
  key: "",
});

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "restore":
      return action.state;
    case "intent":
      return {
        intent: action.intent,
        step: 0,
        answers: state.answers,
        startedAt: state.startedAt || Date.now(),
        key: state.key || newKey(),
      };
    case "answer":
      return {
        ...state,
        answers: { ...state.answers, [action.field]: action.value },
      };
    case "next":
      return state.intent
        ? {
            ...state,
            step: Math.min(state.step + 1, FLOWS[state.intent].length - 1),
          }
        : state;
    case "back":
      return state.step > 0
        ? { ...state, step: state.step - 1 }
        : { ...state, intent: null, step: 0 };
    case "goto":
      return { ...state, step: action.step };
    case "reset":
      return initialState();
  }
}

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id: string) => void;
    };
  }
}

function useTurnstile(active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [token, setToken] = useState("");
  const widgetId = useRef<string | null>(null);

  useEffect(() => {
    if (!active || !TURNSTILE_SITE_KEY || !ref.current) return;
    const el = ref.current;
    const render = () => {
      if (!window.turnstile || widgetId.current) return;
      widgetId.current = window.turnstile.render(el, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: "dark",
        // Shows only when Cloudflare needs the visitor to act, so it rarely takes space.
        appearance: "interaction-only",
        callback: (value: string) => setToken(value),
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
    };
    if (window.turnstile) {
      render();
    } else if (!document.querySelector("script[data-turnstile]")) {
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.dataset.turnstile = "";
      script.addEventListener("load", render);
      document.head.appendChild(script);
    } else {
      document
        .querySelector("script[data-turnstile]")
        ?.addEventListener("load", render);
    }
    return () => {
      if (widgetId.current && window.turnstile)
        window.turnstile.remove(widgetId.current);
      widgetId.current = null;
      setToken("");
    };
  }, [active]);

  // A Turnstile token is single-use. After any failed submit the server may already have
  // spent it, so ask Cloudflare for a fresh one before the visitor retries.
  const reset = useCallback(() => {
    setToken("");
    if (widgetId.current && window.turnstile)
      window.turnstile.reset(widgetId.current);
  }, []);

  return { ref, token, reset, required: Boolean(TURNSTILE_SITE_KEY) };
}

const inputClass =
  "mt-2 block w-full rounded-xl border border-line bg-ground/70 px-4 py-3 text-base text-text placeholder:text-faint transition-colors duration-150 hover:border-faint focus:border-accent focus:outline-none aria-[invalid=true]:border-accent-strong";

function Field({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-text">
        {label}
        {optional && (
          <span className="font-normal text-faint"> (optional)</span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-faint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-accent-strong">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Every state of the flow renders in the same shell. On large screens it fills the
 * contact column and keeps one height (tall enough for the longest step), and the
 * Back / Continue row is pinned to its bottom, so moving between questions never
 * resizes the card or moves the controls.
 */
const CARD =
  "card flex flex-1 flex-col p-6 md:p-10 lg:min-h-[var(--inquiry-h)]";

export function InquiryFlow() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const interacted = useRef(false);
  const restored = useRef(false);
  const uid = useId();

  const flow = state.intent ? FLOWS[state.intent] : null;
  const stepId = flow ? flow[state.step] : null;
  const isLast = flow ? state.step === flow.length - 1 : false;
  const turnstile = useTurnstile(isLast && status.kind !== "sent");

  // Restore an unfinished inquiry from this tab, then pick up intent deep links.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as State;
        if (parsed && (parsed.intent === null || parsed.intent in FLOWS))
          dispatch({ type: "restore", state: parsed });
      }
    } catch {
      // Storage can be unavailable (private mode); the flow still works without it.
    }
    restored.current = true;

    const fromHash = () => {
      const hash = window.location.hash;
      const intent =
        hash === "#contact-hiring"
          ? "hiring"
          : hash === "#contact-project"
            ? "project"
            : null;
      if (intent) {
        dispatch({ type: "intent", intent });
        track("inquiry_start", { intent, source: "link" });
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  useEffect(() => {
    if (!restored.current) return;
    try {
      if (state.intent)
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures.
    }
  }, [state]);

  // Move focus to the new question only after the visitor has interacted, never on page load.
  // biome-ignore lint/correctness/useExhaustiveDependencies: focus follows step and intent changes.
  useEffect(() => {
    if (interacted.current) headingRef.current?.focus({ preventScroll: false });
  }, [state.intent, state.step, status.kind]);

  const answer = (field: string, value: string) => {
    dispatch({ type: "answer", field, value });
    if (errors[field]) setErrors(({ [field]: _removed, ...rest }) => rest);
  };

  const chooseIntent = (intent: IntentKey) => {
    interacted.current = true;
    setErrors({});
    dispatch({ type: "intent", intent });
    track("inquiry_start", { intent, source: "flow" });
  };

  const goNext = () => {
    interacted.current = true;
    if (state.intent)
      track("inquiry_step", { intent: state.intent, step: state.step + 1 });
    dispatch({ type: "next" });
  };

  const goBack = () => {
    interacted.current = true;
    setErrors({});
    setStatus({ kind: "idle" });
    dispatch({ type: "back" });
  };

  const startOver = () => {
    interacted.current = true;
    setErrors({});
    setStatus({ kind: "idle" });
    dispatch({ type: "reset" });
  };

  const validateLocal = useCallback((): Record<string, string> => {
    const a = state.answers;
    const found: Record<string, string> = {};
    const need = (field: string, message: string) => {
      if (!a[field]?.trim()) found[field] = message;
    };
    if (stepId === "hiring-details") {
      need("name", "Please add your name.");
      need("email", "Please add an email address.");
    }
    if (stepId === "general") {
      need("name", "Please add your name.");
      need("email", "Please add an email address.");
      need("message", "Please add a short message.");
    }
    if (stepId === "reply") {
      need("name", "Please add your name.");
      if (!a.replyVia) found.replyVia = "Please choose how I should reply.";
      if (a.replyVia === "email") need("email", "Please add an email address.");
      if (a.replyVia === "whatsapp")
        need("phone", "Please add your WhatsApp number.");
      if (a.replyVia === "linkedin")
        need("linkedin", "Please add your LinkedIn profile link.");
    }
    if (
      a.email &&
      found.email === undefined &&
      /\s|^[^@]+$/.test(a.email.trim())
    ) {
      found.email = "Please check the email address.";
    }
    return found;
  }, [state.answers, stepId]);

  const submit = async () => {
    if (!state.intent || status.kind === "sending") return;
    const local = validateLocal();
    if (Object.keys(local).length > 0) {
      setErrors(local);
      return;
    }
    if (turnstile.required && !turnstile.token) {
      setStatus({
        kind: "error",
        message:
          "The spam check is still running. Please try again in a moment.",
      });
      return;
    }
    setStatus({ kind: "sending" });
    setErrors({});
    const a = state.answers;
    const body: Record<string, unknown> = {
      intent: state.intent,
      idempotencyKey: state.key,
      startedAt: state.startedAt,
      turnstileToken: turnstile.token,
      website: honeypot,
    };
    const fields: Record<IntentKey, string[]> = {
      hiring: [
        "opportunity",
        "name",
        "company",
        "email",
        "roleLink",
        "message",
      ],
      project: [
        "build",
        "stage",
        "timeline",
        "notes",
        "link",
        "name",
        "replyVia",
      ],
      collab: ["name", "email", "message"],
      other: ["name", "email", "message"],
    };
    for (const field of fields[state.intent]) body[field] = a[field] ?? "";
    if (state.intent === "project") {
      const channel = a.replyVia;
      if (channel === "email") body.email = a.email ?? "";
      if (channel === "whatsapp") body.phone = a.phone ?? "";
      if (channel === "linkedin") body.linkedin = a.linkedin ?? "";
    }

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        field?: string;
        error?: string;
      };
      interacted.current = true;
      if (response.ok && data.ok) {
        track("inquiry_submit", { intent: state.intent });
        try {
          sessionStorage.removeItem(STORAGE_KEY);
        } catch {}
        setStatus({ kind: "sent" });
        return;
      }
      track("inquiry_error", { intent: state.intent, status: response.status });
      turnstile.reset();
      if (data.field && flow) {
        const target = FIELD_STEP[data.field] ?? flow[flow.length - 1];
        const index = flow.indexOf(target);
        if (index >= 0 && index !== state.step)
          dispatch({ type: "goto", step: index });
        setErrors({ [data.field]: data.error ?? "Please check this field." });
        setStatus({ kind: "idle" });
        return;
      }
      setStatus({
        kind: "error",
        message:
          data.error ?? "Something went wrong. Please email me directly.",
      });
    } catch {
      track("inquiry_error", { intent: state.intent, status: 0 });
      turnstile.reset();
      setStatus({
        kind: "error",
        message:
          "The network request failed. Check your connection and try again.",
      });
    }
  };

  const onFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!stepId) return;
    const choice = CHOICES[stepId];
    if (choice) {
      if (!state.answers[choice.field]) {
        setErrors({ [choice.field]: "Please choose one of the options." });
        return;
      }
      goNext();
      return;
    }
    if (isLast) {
      void submit();
      return;
    }
    goNext();
  };

  const err = (field: string) => errors[field];
  const describedBy = (id: string, field: string, hint?: boolean) =>
    err(field) ? `${id}-error` : hint ? `${id}-hint` : undefined;

  // Sent
  if (status.kind === "sent") {
    const viaEmail =
      state.intent === "project"
        ? state.answers.replyVia === "email"
          ? "by email"
          : state.answers.replyVia === "whatsapp"
            ? "on WhatsApp"
            : "on LinkedIn"
        : "by email";
    return (
      <div className={`step-enter ${CARD}`}>
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-bold tracking-[-0.02em] text-text focus:outline-none"
        >
          Thanks, your message reached me.
        </h3>
        <p className="mt-3 max-w-[52ch] leading-relaxed text-muted">
          I&apos;ll reply {viaEmail}. I&apos;m based in {PROFILE.location} (
          {PROFILE.timezone}).
        </p>
        <button
          type="button"
          onClick={startOver}
          className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-text underline decoration-faint underline-offset-4 hover:decoration-accent"
        >
          Send another message
        </button>
      </div>
    );
  }

  // Intent picker
  if (!state.intent || !flow || !stepId) {
    return (
      <div className={CARD}>
        <p className="flex h-6 items-center text-sm text-muted">Start here</p>
        <h3
          ref={headingRef}
          tabIndex={-1}
          id={`${uid}-intent`}
          className="mt-6 text-2xl font-bold tracking-[-0.02em] text-text focus:outline-none md:text-3xl"
        >
          What brings you here?
        </h3>
        <ul className="mt-6 grid flex-1 gap-3 sm:grid-cols-2 lg:auto-rows-fr">
          {(Object.keys(INTENTS) as IntentKey[]).map((intent) => (
            <li key={intent}>
              <button
                type="button"
                onClick={() => chooseIntent(intent)}
                className="flex h-full min-h-16 w-full items-center justify-between gap-4 rounded-2xl border border-line bg-ground/70 px-5 py-4 text-left font-semibold text-text transition-[border-color,background-color,transform] duration-200 hover:border-accent/70 hover:bg-accent/5 active:scale-[0.98] lg:flex-col lg:items-start lg:p-6 lg:text-lg"
              >
                {INTENTS[intent]}
                <span
                  aria-hidden="true"
                  className="arrow-nudge text-faint lg:self-end lg:text-xl"
                >
                  →
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const total = flow.length;
  const choice = CHOICES[stepId];
  const headingId = `${uid}-heading`;
  const title =
    choice?.title ??
    {
      "hiring-details": "Where can I reach you?",
      notes: "Anything I should know?",
      reply: "How should I reply?",
      general:
        state.intent === "collab"
          ? "What would you like to work on together?"
          : "What's on your mind?",
      opportunity: "",
      build: "",
      stage: "",
      timeline: "",
    }[stepId];

  return (
    <form noValidate onSubmit={onFormSubmit} className={CARD}>
      <div className="flex h-6 items-center justify-between gap-3">
        <p className="truncate text-sm text-muted">{INTENTS[state.intent]}</p>
        {total > 1 && (
          <p className="flex shrink-0 items-center gap-3 font-label text-xs text-faint">
            <span>
              Step {state.step + 1} of {total}
            </span>
            <progress
              value={state.step + 1}
              max={total}
              aria-label={`Step ${state.step + 1} of ${total}`}
              className="h-1.5 w-24 appearance-none overflow-hidden rounded-full bg-line [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-accent"
            />
          </p>
        )}
      </div>

      <div
        key={`${state.intent}-${stepId}`}
        className="step-enter flex flex-1 flex-col"
      >
        <h3
          ref={headingRef}
          tabIndex={-1}
          id={headingId}
          className="mt-6 text-2xl font-bold tracking-[-0.02em] text-text focus:outline-none md:text-3xl"
        >
          {title}
        </h3>

        {choice && (
          <fieldset
            aria-labelledby={headingId}
            className="mt-6 grid gap-3 sm:grid-cols-2 lg:flex-1 lg:auto-rows-fr"
          >
            {Object.entries(choice.options).map(([value, label]) => {
              const checked = state.answers[choice.field] === value;
              return (
                <label
                  key={value}
                  className={`flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border px-5 py-4 font-semibold transition-[border-color,background-color,transform] duration-200 active:scale-[0.98] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-strong ${
                    checked
                      ? "border-accent bg-accent/10 text-text"
                      : "border-line bg-ground/70 text-text hover:border-accent/60"
                  }`}
                >
                  <input
                    type="radio"
                    name={choice.field}
                    value={value}
                    checked={checked}
                    onChange={() => answer(choice.field, value)}
                    onClick={(event) => {
                      // Auto-advance on a pointer click only; arrow keys just move the selection.
                      if (event.detail > 0) {
                        answer(choice.field, value);
                        goNext();
                      }
                    }}
                    className="size-4 shrink-0 accent-[var(--color-accent)]"
                  />
                  {label}
                </label>
              );
            })}
          </fieldset>
        )}
        {choice && err(choice.field) && (
          <p className="mt-3 text-sm text-accent-strong" role="alert">
            {err(choice.field)}
          </p>
        )}

        {stepId === "hiring-details" && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field id={`${uid}-name`} label="Your name" error={err("name")}>
              <input
                id={`${uid}-name`}
                name="name"
                autoComplete="name"
                maxLength={LIMITS.name}
                value={state.answers.name ?? ""}
                onChange={(e) => answer("name", e.target.value)}
                aria-invalid={Boolean(err("name"))}
                aria-describedby={describedBy(`${uid}-name`, "name")}
                className={inputClass}
                placeholder="Your name"
              />
            </Field>
            <Field
              id={`${uid}-company`}
              label="Company"
              optional
              error={err("company")}
            >
              <input
                id={`${uid}-company`}
                name="company"
                autoComplete="organization"
                maxLength={LIMITS.company}
                value={state.answers.company ?? ""}
                onChange={(e) => answer("company", e.target.value)}
                aria-invalid={Boolean(err("company"))}
                aria-describedby={describedBy(`${uid}-company`, "company")}
                className={inputClass}
                placeholder="Company name"
              />
            </Field>
            <Field id={`${uid}-email`} label="Work email" error={err("email")}>
              <input
                id={`${uid}-email`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={LIMITS.email}
                value={state.answers.email ?? ""}
                onChange={(e) => answer("email", e.target.value)}
                aria-invalid={Boolean(err("email"))}
                aria-describedby={describedBy(`${uid}-email`, "email")}
                className={inputClass}
                placeholder="you@company.com"
              />
            </Field>
            <Field
              id={`${uid}-role`}
              label="Link to the role"
              optional
              error={err("roleLink")}
            >
              <input
                id={`${uid}-role`}
                name="roleLink"
                type="url"
                inputMode="url"
                maxLength={LIMITS.url}
                value={state.answers.roleLink ?? ""}
                onChange={(e) => answer("roleLink", e.target.value)}
                aria-invalid={Boolean(err("roleLink"))}
                aria-describedby={describedBy(`${uid}-role`, "roleLink")}
                className={inputClass}
                placeholder="Job post or description URL"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field
                id={`${uid}-message`}
                label="Message"
                optional
                error={err("message")}
              >
                <textarea
                  id={`${uid}-message`}
                  name="message"
                  rows={3}
                  maxLength={LIMITS.message}
                  value={state.answers.message ?? ""}
                  onChange={(e) => answer("message", e.target.value)}
                  aria-invalid={Boolean(err("message"))}
                  aria-describedby={describedBy(`${uid}-message`, "message")}
                  className={`${inputClass} resize-y`}
                  placeholder="Team, stack, time zone, anything useful"
                />
              </Field>
            </div>
          </div>
        )}

        {stepId === "notes" && (
          <div className="mt-6 grid gap-5">
            <Field
              id={`${uid}-notes`}
              label="A few lines about the project"
              optional
              hint="You can skip this. We'll talk it through."
              error={err("notes")}
            >
              <textarea
                id={`${uid}-notes`}
                name="notes"
                rows={4}
                maxLength={LIMITS.message}
                value={state.answers.notes ?? ""}
                onChange={(e) => answer("notes", e.target.value)}
                aria-invalid={Boolean(err("notes"))}
                aria-describedby={describedBy(`${uid}-notes`, "notes", true)}
                className={`${inputClass} resize-y`}
                placeholder="What it does, who uses it, what's already in place"
              />
            </Field>
            <Field
              id={`${uid}-link`}
              label="Link"
              optional
              hint="Website, design file or brief"
              error={err("link")}
            >
              <input
                id={`${uid}-link`}
                name="link"
                type="url"
                inputMode="url"
                maxLength={LIMITS.url}
                value={state.answers.link ?? ""}
                onChange={(e) => answer("link", e.target.value)}
                aria-invalid={Boolean(err("link"))}
                aria-describedby={describedBy(`${uid}-link`, "link", true)}
                className={inputClass}
                placeholder="https://"
              />
            </Field>
          </div>
        )}

        {stepId === "reply" && (
          <div className="mt-6 grid gap-5">
            <Field id={`${uid}-name`} label="Your name" error={err("name")}>
              <input
                id={`${uid}-name`}
                name="name"
                autoComplete="name"
                maxLength={LIMITS.name}
                value={state.answers.name ?? ""}
                onChange={(e) => answer("name", e.target.value)}
                aria-invalid={Boolean(err("name"))}
                aria-describedby={describedBy(`${uid}-name`, "name")}
                className={inputClass}
                placeholder="Your name"
              />
            </Field>
            <fieldset>
              <legend className="text-sm font-semibold text-text">
                Reply by
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {Object.entries(REPLY_CHANNELS).map(([value, label]) => (
                  <label
                    key={value}
                    className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-strong ${
                      state.answers.replyVia === value
                        ? "border-accent bg-accent/10 text-text"
                        : "border-line text-muted hover:border-accent/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="replyVia"
                      value={value}
                      checked={state.answers.replyVia === value}
                      onChange={() => answer("replyVia", value)}
                      className="size-4 accent-[var(--color-accent)]"
                    />
                    {label}
                  </label>
                ))}
              </div>
              {err("replyVia") && (
                <p className="mt-1.5 text-sm text-accent-strong" role="alert">
                  {err("replyVia")}
                </p>
              )}
            </fieldset>
            {state.answers.replyVia === "email" && (
              <Field id={`${uid}-email`} label="Email" error={err("email")}>
                <input
                  id={`${uid}-email`}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={LIMITS.email}
                  value={state.answers.email ?? ""}
                  onChange={(e) => answer("email", e.target.value)}
                  aria-invalid={Boolean(err("email"))}
                  aria-describedby={describedBy(`${uid}-email`, "email")}
                  className={inputClass}
                  placeholder="you@example.com"
                />
              </Field>
            )}
            {state.answers.replyVia === "whatsapp" && (
              <Field
                id={`${uid}-phone`}
                label="WhatsApp number"
                hint="Start with + and your country code"
                error={err("phone")}
              >
                <input
                  id={`${uid}-phone`}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={LIMITS.phone}
                  value={state.answers.phone ?? ""}
                  onChange={(e) => answer("phone", e.target.value)}
                  aria-invalid={Boolean(err("phone"))}
                  aria-describedby={describedBy(`${uid}-phone`, "phone", true)}
                  className={inputClass}
                  placeholder="+44 20 7946 0000"
                />
              </Field>
            )}
            {state.answers.replyVia === "linkedin" && (
              <Field
                id={`${uid}-linkedin`}
                label="LinkedIn profile"
                error={err("linkedin")}
              >
                <input
                  id={`${uid}-linkedin`}
                  name="linkedin"
                  type="url"
                  inputMode="url"
                  maxLength={LIMITS.url}
                  value={state.answers.linkedin ?? ""}
                  onChange={(e) => answer("linkedin", e.target.value)}
                  aria-invalid={Boolean(err("linkedin"))}
                  aria-describedby={describedBy(`${uid}-linkedin`, "linkedin")}
                  className={inputClass}
                  placeholder="linkedin.com/in/your-name"
                />
              </Field>
            )}
          </div>
        )}

        {stepId === "general" && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field id={`${uid}-name`} label="Your name" error={err("name")}>
              <input
                id={`${uid}-name`}
                name="name"
                autoComplete="name"
                maxLength={LIMITS.name}
                value={state.answers.name ?? ""}
                onChange={(e) => answer("name", e.target.value)}
                aria-invalid={Boolean(err("name"))}
                aria-describedby={describedBy(`${uid}-name`, "name")}
                className={inputClass}
                placeholder="Your name"
              />
            </Field>
            <Field id={`${uid}-email`} label="Email" error={err("email")}>
              <input
                id={`${uid}-email`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={LIMITS.email}
                value={state.answers.email ?? ""}
                onChange={(e) => answer("email", e.target.value)}
                aria-invalid={Boolean(err("email"))}
                aria-describedby={describedBy(`${uid}-email`, "email")}
                className={inputClass}
                placeholder="you@example.com"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field
                id={`${uid}-message`}
                label="Message"
                error={err("message")}
              >
                <textarea
                  id={`${uid}-message`}
                  name="message"
                  rows={4}
                  maxLength={LIMITS.message}
                  value={state.answers.message ?? ""}
                  onChange={(e) => answer("message", e.target.value)}
                  aria-invalid={Boolean(err("message"))}
                  aria-describedby={describedBy(`${uid}-message`, "message")}
                  className={`${inputClass} resize-y`}
                  placeholder="Drop your message here"
                />
              </Field>
            </div>
          </div>
        )}
      </div>

      {/* Honeypot: hidden from people and assistive tech, attractive to form-filling bots. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor={`${uid}-website`}>Website</label>
        <input
          id={`${uid}-website`}
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {isLast && turnstile.required && (
        <div ref={turnstile.ref} className="mt-4" />
      )}

      {status.kind === "error" && (
        <div
          className="mt-6 rounded-2xl border border-accent/60 bg-accent/5 p-4 text-sm"
          role="alert"
        >
          <p className="text-text">{status.message}</p>
          <p className="mt-1 text-muted">
            You can also email{" "}
            <a href={`mailto:${PROFILE.email}`} className="text-link text-text">
              {PROFILE.email}
            </a>
            .
          </p>
        </div>
      )}

      <div className="mt-auto flex items-end justify-between gap-4 pt-8">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-muted transition-colors duration-150 hover:text-text"
        >
          <span aria-hidden="true">←</span> Back
        </button>
        <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
          {isLast && (
            <p className="max-w-[34ch] text-right text-xs text-faint">
              Sent privately to me. Not stored on this site.
            </p>
          )}
          <button
            type="submit"
            disabled={status.kind === "sending"}
            className="btn btn-primary min-h-12 px-6 disabled:cursor-wait disabled:opacity-70"
          >
            {isLast
              ? status.kind === "sending"
                ? "Sending…"
                : "Send message"
              : "Continue"}
          </button>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {status.kind === "sending" ? "Sending your message." : ""}
      </p>
    </form>
  );
}
