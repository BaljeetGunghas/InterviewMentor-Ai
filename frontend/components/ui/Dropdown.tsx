"use client";

import { useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

interface Option {
  value: string;
  label: string;
  color?: string;
}

interface DropdownProps {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
}

export function Dropdown({ id, value, onChange, options, placeholder, className = "" }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find(o => o.value === value);

  const handleBlur = () => setTimeout(() => setOpen(false), 150);

  return (
    <div ref={ref} className={`relative ${className}`} onBlur={handleBlur}>
      <button id={id} type="button" onClick={() => setOpen(p => !p)}
        className={`w-full h-11 pl-3.5 pr-3 rounded-xl border text-sm font-medium flex items-center gap-2 transition-all
          ${open
            ? "bg-[#0F172A] border-[#7C3AED] ring-2 ring-[#7C3AED]/30 text-slate-100"
            : "bg-[#0F172A] border-slate-700 hover:border-slate-600 text-slate-100"}`}>
        {selected?.color && <span className={`w-2 h-2 rounded-full border shrink-0 ${selected.color}`} />}
        <span className="flex-1 text-left truncate">{selected?.label ?? placeholder ?? "Select…"}</span>
        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1.5 z-50 min-w-full w-max max-w-[min(16rem,calc(100vw-1.5rem))] rounded-xl bg-[#1E293B] border border-slate-700 shadow-2xl overflow-hidden py-1">
          {options.map(opt => (
            <button key={opt.value} type="button"
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm transition-colors text-left
                ${value === opt.value
                  ? "bg-[#7C3AED]/15 text-[#A476FF]"
                  : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-100"}`}>
              {opt.color
                ? <span className={`w-2 h-2 rounded-full border shrink-0 ${opt.color}`} />
                : <span className="w-2 h-2 shrink-0" />}
              <span className="flex-1 whitespace-nowrap">{opt.label}</span>
              {value === opt.value && <Check className="w-3.5 h-3.5 shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
