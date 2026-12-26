import type { ComponentProps, ReactNode } from "react";

type Base = { label: string; name: string; error?: string; hint?: string };

function Frame({ label, name, error, hint, children }: Base & { children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && !error && <span id={`${name}-hint`} className="text-[0.9375rem] text-soft">{hint}</span>}
      {error && <span id={`${name}-error`} role="alert" className="error">{error}</span>}
    </label>
  );
}
const described = ({ name, error, hint }: Base) => ({
  "aria-invalid": error ? (true as const) : undefined,
  "aria-describedby": error ? `${name}-error` : hint ? `${name}-hint` : undefined,
});

export function Field({ label, error, hint, ...input }: Base & ComponentProps<"input">) {
  const base = { label, name: input.name, error, hint };
  return <Frame {...base}><input className="input" {...input} {...described(base)} /></Frame>;
}

export function SelectField({ label, error, hint, children, ...select }: Base & ComponentProps<"select">) {
  const base = { label, name: select.name, error, hint };
  return <Frame {...base}><select className="input" {...select} {...described(base)}>{children}</select></Frame>;
}

export function TextArea({ label, error, hint, ...area }: Base & ComponentProps<"textarea">) {
  const base = { label, name: area.name, error, hint };
  return <Frame {...base}><textarea className="input" rows={3} {...area} {...described(base)} /></Frame>;
}
