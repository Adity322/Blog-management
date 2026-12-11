"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type Mode = "login" | "register";

export default function AuthForm({ mode }: { mode: Mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const router = useRouter();

  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (field: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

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
    if (Object.keys(clientErrors).length) return;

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
    id: "name" | "email" | "password",
    label: string,
    type: string,
    autoComplete: string
  ) => (
    <div>
      <label htmlFor={id} className="mb-1 block text-base text-muted">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={values[id]}
        onChange={set(id)}
        autoComplete={autoComplete}
        aria-invalid={!!errors[id]}
        className="w-full border border-rule bg-white/60 px-3 py-2 focus:border-accent focus:outline-none"
      />
      {errors[id] && <p className="mt-1 text-sm text-red-700">{errors[id]}</p>}
    </div>
  );

  return (
    <section className="mx-auto max-w-md py-16">
      <h1 className="text-4xl">
        {isRegister ? (
          <>
            Join and <em className="text-accent">write</em>
          </>
        ) : (
          <>
            Welcome <em className="text-accent">back</em>
          </>
        )}
      </h1>
      <p className="mt-3 text-muted">
        {isRegister
          ? "Create an account to publish your own posts. Reading never requires one."
          : "Log in to write and manage your posts."}
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        {isRegister && field("name", "Name", "text", "name")}
        {field("email", "Email", "email", "email")}
        {field("password", "Password", "password", isRegister ? "new-password" : "current-password")}

        {formError && (
          <p role="alert" className="text-base text-red-700">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="bg-accent px-6 py-2.5 text-paper transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? "Please wait…" : isRegister ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-base text-muted">
        {isRegister ? "Already have an account? " : "New here? "}
        <Link
          href={isRegister ? "/login" : "/register"}
          className="text-accent underline-offset-4 hover:underline"
        >
          {isRegister ? "Log in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}