"use client";

import { MouseEventHandler, ReactNode } from "react";

interface ButtonProps {
  label: string;
  onClick: MouseEventHandler<HTMLButtonElement>;
  icon?: ReactNode;
}

export function Button({ label, onClick, icon }: ButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 px-8 py-3 text-base font-semibold text-white shadow-[0_18px_40px_-15px_rgba(79,70,229,0.8)] transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
    >
      {icon}
      {label}
    </button>
  );
}
