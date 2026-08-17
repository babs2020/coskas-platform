import { ReactNode } from "react";
import clsx from "clsx";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={clsx("rounded-xl border bg-white shadow-sm", className)} style={{ borderColor: "#e5e5e0" }}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "green" | "gold" | "red" | "neutral";
}) {
  const tones: Record<string, string> = {
    green: "bg-[var(--coskas-green-100)] text-[var(--coskas-green-800)]",
    gold: "bg-[var(--coskas-gold-100)] text-[var(--coskas-gold-600)]",
    red: "bg-red-100 text-[var(--coskas-red-600)]",
    neutral: "bg-gray-100 text-gray-700",
  };
  return (
    <span className={clsx("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold", tones[tone])}>
      {children}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-3xl font-bold" style={{ color: "var(--coskas-green-800)" }}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </Card>
  );
}

export function PrimaryButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
      style={{ background: "var(--coskas-green-700)", color: "white" }}
      {...props}
    >
      {children}
    </button>
  );
}

export function GoldButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
      style={{ background: "var(--coskas-gold-500)", color: "var(--coskas-green-950)" }}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({
  label,
  error,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      <input
        className={clsx(
          "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2",
          error ? "border-red-400" : "border-gray-300",
          className
        )}
        style={{ boxShadow: "none" }}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function Select({
  label,
  error,
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      <select
        className={clsx(
          "w-full rounded-lg border px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2",
          error ? "border-red-400" : "border-gray-300",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
