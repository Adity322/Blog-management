"use client";

import { useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type Mode = "login" | "register";
type FieldId = "name" | "email" | "password";

const inputClass =
  "w-full rounded-xl border border-rule bg-paper px-4 py-3 text-base transition-colors " +
  "focus:border-accent focus:ring-4 focus:ring-accent/15 focus-visible:outline-none " +
  "aria-invalid:border-red-600 aria-invalid:focus:ring-red-600/15";

export default function AuthForm({ mode }: { mode: Mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const router = useRouter();

  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set = (field: FieldId) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (isRegister && (values.name.trim().length < 2 || values.name.trim().length > 100))
      next.name = "Name must be 2 to 100 characters";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      next.email = "Enter a valid email address";
    if (isRegister && (values.password.length < 8 || values.password.length > 72))
      next.password = "Password must be 8 to 72 characters";
    if (!isRegister && !values.password) next.password = "Enter your password";
    return next;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    const clientErrors = validate();
    setErrors(clientErrors);

    const firstInvalid = (["name", "email", "password"] as FieldId[]).find((f) => clientErrors[f]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSubmitting(true);
    const result = isRegister
      ? await register(values.name.trim(), values.email.trim(), values.password)
      : await login(values.email.trim(), values.password);
    setSubmitting(false);

    if (result.ok) {
      router.push("/");
      router.refresh();
      return;
    }
    if (result.errors) setErrors(result.errors);
    if (result.message) setFormError(result.message);
  };

  const field = (
    id: FieldId,
    label: string,
    type: string,
    autoComplete: string,
    hint?: string
  ) => {
    const isPassword = id === "password";
    const describedBy = errors[id] ? `${id}-error` : hint ? `${id}-hint` : undefined;

    return (
      <div>
        <label htmlFor={id} className="mb-1.5 block font-medium">
          {label}
        </label>
        <div className="relative">
          <input
            id={id}
            type={isPassword && showPassword ? "text" : type}
            value={values[id]}
            onChange={set(id)}
            autoComplete={autoComplete}
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={errors[id] ? true : undefined}
            aria-describedby={describedBy}
            className={`${inputClass} ${isPassword ? "pr-20" : ""}`}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-2 my-auto h-9 rounded-full px-3 text-sm text-muted transition-colors hover:text-ink"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          )}
        </div>
        {errors[id] ? (
          <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">
            {errors[id]}
          </p>
        ) : (
          hint && (
            <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
              {hint}
            </p>
          )
        )}
      </div>
    );
  };

  return (
    <section className="mx-auto my-10 grid max-w-5xl overflow-hidden rounded-[2rem] bg-sand md:my-16 md:grid-cols-[0.85fr_1.15fr]">
      <div className="relative hidden min-h-[30rem] md:block">
        <Image
          src="/reader.jpg"
          alt=""
          fill
          sizes="(min-width: 768px) 420px, 0px"
          className="object-cover"
        />
      </div>

      <div className="p-6 sm:p-10 lg:p-14">
        <h1 className="text-3xl md:text-4xl">{isRegister ? "Create your account" : "Log in"}</h1>
        <p className="mt-3 max-w-sm text-muted">
          {isRegister
            ? "Publish your own posts. Reading never needs an account."
            : "Log in to write and manage your posts."}
        </p>

        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          {isRegister && field("name", "Name", "text", "name")}
          {field("email", "Email", "email", "email")}
          {field(
            "password",
            "Password",
            "password",
            isRegister ? "new-password" : "current-password",
            isRegister ? "8 to 72 characters." : undefined
          )}

          {formError && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-red-800">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-paper transition-colors hover:bg-accent/90 disabled:opacity-70"
          >
            {submitting && (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                aria-hidden
                className="animate-spin motion-reduce:animate-none"
              >
                <path d="M12 3a9 9 0 1 0 9 9" />
              </svg>
            )}
            {submitting
              ? isRegister
                ? "Creating account…"
                : "Logging in…"
              : isRegister
                ? "Create account"
                : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-muted">
          {isRegister ? "Already have an account? " : "New here? "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-medium text-accent underline-offset-4 hover:underline"
          >
            {isRegister ? "Log in" : "Create an account"}
          </Link>
        </p>
      </div>
    </section>
  );
}