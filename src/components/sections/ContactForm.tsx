"use client";

import { useState, type FormEvent } from "react";
import { LuCircleAlert, LuCircleCheck, LuLoader, LuSend } from "react-icons/lu";

type Status = "idle" | "sending" | "success" | "error";
type Fields = { name: string; email: string; message: string };
type FieldErrors = Partial<Record<keyof Fields, string>>;

const MAX_MESSAGE = 4000;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function validate(values: Fields): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!EMAIL_RE.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (values.message.trim().length < 10) errors.message = "Please write at least a couple of sentences.";
  if (values.message.length > MAX_MESSAGE) errors.message = `Please keep it under ${MAX_MESSAGE} characters.`;
  return errors;
}

const inputBase =
  "w-full rounded-lg border bg-bg px-3.5 py-2.5 text-body text-text placeholder:text-text-faint transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent/30";

export function ContactForm() {
  const [values, setValues] = useState<Fields>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");

  const update = (key: keyof Fields) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const honeypot = (new FormData(e.currentTarget).get("website") as string) ?? "";
    setStatus("sending");
    setServerError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: honeypot }),
      });
      const data: { ok?: boolean; error?: string } = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus("success");
        setValues({ name: "", email: "", message: "" });
      } else {
        setServerError(data.error ?? "Something went wrong — please try again.");
        setStatus("error");
      }
    } catch {
      setServerError("Network error — please check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex min-h-[22rem] flex-col items-center justify-center rounded-2xl border border-accent-border bg-accent-muted p-8 text-center"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-on-accent">
          <LuCircleCheck className="h-7 w-7" aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-h3 font-semibold text-text">Message sent</h3>
        <p className="mt-2 max-w-sm text-body text-text-muted">
          Thanks for reaching out — I&apos;ll reply to the email you provided as soon as I can.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 rounded-md border border-border bg-bg-elevated px-4 py-2 font-mono text-caption text-text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-border hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Send another message
        </button>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <form onSubmit={onSubmit} noValidate className="surface-card rounded-2xl p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="mb-1.5 block font-mono text-caption text-text-muted">
            Name
          </label>
          <input
            id="cf-name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={update("name")}
            disabled={sending}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "cf-name-err" : undefined}
            placeholder="Jane Doe"
            className={`${inputBase} ${errors.name ? "border-red-500/70" : "border-border hover:border-border-hover focus:border-accent"}`}
          />
          {errors.name && (
            <p id="cf-name-err" className="mt-1.5 text-caption text-red-500">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="cf-email" className="mb-1.5 block font-mono text-caption text-text-muted">
            Email
          </label>
          <input
            id="cf-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={update("email")}
            disabled={sending}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "cf-email-err" : undefined}
            placeholder="jane@company.com"
            className={`${inputBase} ${errors.email ? "border-red-500/70" : "border-border hover:border-border-hover focus:border-accent"}`}
          />
          {errors.email && (
            <p id="cf-email-err" className="mt-1.5 text-caption text-red-500">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-1.5 flex items-baseline justify-between">
          <label htmlFor="cf-message" className="font-mono text-caption text-text-muted">
            Message
          </label>
          <span
            className={`font-mono text-caption ${values.message.length > MAX_MESSAGE ? "text-red-500" : "text-text-faint"}`}
          >
            {values.message.length}/{MAX_MESSAGE}
          </span>
        </div>
        <textarea
          id="cf-message"
          name="message"
          rows={6}
          value={values.message}
          onChange={update("message")}
          disabled={sending}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "cf-message-err" : undefined}
          placeholder="Tell me about your project, role or idea…"
          className={`${inputBase} resize-y ${errors.message ? "border-red-500/70" : "border-border hover:border-border-hover focus:border-accent"}`}
        />
        {errors.message && (
          <p id="cf-message-err" className="mt-1.5 text-caption text-red-500">
            {errors.message}
          </p>
        )}
      </div>

      {/* Honeypot — hidden from people and assistive tech; bots tend to fill it. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div aria-live="polite" className="mt-4 min-h-[1.5rem]">
        {status === "error" && (
          <p className="flex items-start gap-2 text-caption text-red-500">
            <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {serverError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={sending}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-body font-medium text-on-accent shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-[0_10px_24px_-10px_var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
      >
        {sending ? (
          <>
            <LuLoader className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>
            <LuSend className="h-4 w-4" aria-hidden="true" />
            Send message
          </>
        )}
      </button>
    </form>
  );
}
