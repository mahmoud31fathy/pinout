"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/lib/auth-actions";
import { Field } from "./field";
import { PartDrawing } from "./part-drawing";

export function AuthForm({ mode, next }: { mode: "sign-in" | "sign-up"; next: string }) {
  const isNew = mode === "sign-up";
  const [state, action, pending] = useActionState<AuthState, FormData>(isNew ? signUp : signIn, {});
  const query = next === "/" ? "" : `?next=${encodeURIComponent(next)}`;

  return (
    <div className="page grid max-w-4xl gap-12 py-12 md:grid-cols-2">
      <div className="hidden place-items-center self-stretch bg-bag p-10 md:grid"><PartDrawing name={isNew ? "wire" : "relay"} className="w-full" /></div>
      {state.sentTo ? (
        <div role="status"><h1 className="wide text-4xl">Check your email</h1><p className="mt-4 text-lg">We sent a link to {state.sentTo}. Open it to finish creating your account.</p></div>
      ) : (
        <div>
          <h1 className="wide text-4xl">{isNew ? "Create an account" : "Sign in"}</h1>
          <p className="mt-3 text-lg">
            {isNew ? "Already have one? " : "New here? "}
            <Link className="link font-semibold" href={(isNew ? "/sign-in" : "/sign-up") + query}>{isNew ? "Sign in" : "Create an account"}</Link>
          </p>
          <form action={action} noValidate className="mt-6 grid gap-4">
            <input type="hidden" name="next" value={next} />
            {isNew && <Field label="Name" name="fullName" autoComplete="name" defaultValue={state.values?.fullName} error={state.fields?.fullName} />}
            <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} error={state.fields?.email} />
            <Field label="Password" name="password" type="password" autoComplete={isNew ? "new-password" : "current-password"} hint={isNew ? "At least 8 characters" : undefined} error={state.fields?.password} />
            {state.message && <p role="alert" className="error">{state.message}</p>}
            <button className="btn btn-signal text-lg" disabled={pending}>{isNew ? "Create account" : "Sign in"}</button>
          </form>
        </div>
      )}
    </div>
  );
}
