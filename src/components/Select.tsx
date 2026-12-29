"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { FIELD } from "@/lib/ui";

export type SelectOption = { value: string; label: string; /** Shows the department's colour beside the label. */ hue?: number };

type SelectProps = {
  /** The visible label, or a hidden one when `hideLabel` is set. */
  label: string;
  hideLabel?: boolean;
  options: SelectOption[];
  /** Adds the value to the surrounding form under this name. */
  name?: string;
  /** Controlled value. Leave out and use `defaultValue` inside plain forms. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
};

const LIST_HEIGHT = 280;
const TYPEAHEAD_MS = 600;

const Swatch = ({ hue }: { hue: number }) => (
  <span aria-hidden className="size-3 shrink-0 rounded-sm" style={{ background: `hsl(${hue} 60% 72%)` }} />
);

/**
 * Custom dropdown that follows the ARIA "select-only combobox" pattern: focus
 * stays on the button, and arrows, Home, End, Enter, Space, Escape, Tab and
 * typing the first letters work as they do in a browser's own select.
 */
export function Select({ label, hideLabel, options, name, value, defaultValue, onChange, className = "" }: SelectProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [inner, setInner] = useState(defaultValue ?? options[0].value);
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [active, setActive] = useState(0);

  const current = value ?? inner;
  const selected = Math.max(0, options.findIndex((o) => o.value === current));
  const last = options.length - 1;

  // Keep the highlighted option in view without scrolling the page itself.
  useEffect(() => {
    const box = list.current;
    const item = box?.children[active] as HTMLElement | undefined;
    if (!open || !box || !item) return;
    if (item.offsetTop < box.scrollTop) box.scrollTop = item.offsetTop;
    else if (item.offsetTop + item.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = item.offsetTop + item.offsetHeight - box.clientHeight;
  }, [open, active]);

  function show(index = selected) {
    const rect = button.current!.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    setOpenUp(below < LIST_HEIGHT && rect.top > below);
    setActive(index);
    setOpen(true);
  }

  function close() {
    typed.current.text = "";
    setOpen(false);
  }

  function choose(index: number) {
    const next = options[index].value;
    close();
    if (next === current) return;
    setInner(next);
    onChange?.(next);
  }

  function findTyped(key: string) {
    const now = Date.now();
    const text = (now - typed.current.at < TYPEAHEAD_MS ? typed.current.text : "") + key.toLowerCase();
    typed.current = { text, at: now };
    return options.findIndex((o) => o.label.toLowerCase().startsWith(text));
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey) return;
    if (e.key.length === 1 && e.key !== " ") {
      const match = findTyped(e.key);
      if (match < 0) return;
      if (open) setActive(match);
      else show(match);
      return;
    }
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " ", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        show(e.key === "Home" ? 0 : e.key === "End" ? last : selected);
      }
      return;
    }
    if (e.key === "Tab") return choose(active);
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive(Math.min(last, active + 1)),
      ArrowUp: () => setActive(Math.max(0, active - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: close,
    };
    if (!moves[e.key]) return;
    e.preventDefault();
    moves[e.key]();
  }

  return (
    <div className={`relative text-sm ${className}`}>
      <span id={`${id}-label`} onClick={() => button.current?.focus()} className={hideLabel ? "sr-only" : "mb-1 block text-stone-600"}>{label}</span>
      {name && <input type="hidden" name={name} value={current} />}
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-labelledby={`${id}-label`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => {
          button.current?.focus(); // Safari does not focus a button on click.
          if (open) close();
          else show();
        }}
        onKeyDown={onKeyDown}
        onBlur={close}
        className={`${FIELD} flex items-center gap-2 text-left aria-expanded:border-stone-900`}
      >
        {options[selected].hue !== undefined && <Swatch hue={options[selected].hue} />}
        <span className="flex-1 truncate">{options[selected].label}</span>
        <svg aria-hidden viewBox="0 0 16 16" className={`size-4 shrink-0 text-stone-500 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        hidden={!open}
        // The height cuts a row in half, which shows there is more to scroll.
        // Pressing an option must not take focus from the button, or the list would close first.
        onMouseDown={(e) => e.preventDefault()}
        className={`absolute left-0 z-50 max-h-[16.5rem] min-w-full overflow-y-auto overscroll-contain rounded-lg sm:max-h-[17.25rem] border border-stone-300 bg-white p-1 shadow-lg shadow-stone-900/10 ${openUp ? "bottom-full mb-1" : "top-full mt-1"}`}
      >
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === selected}
            onClick={() => choose(i)}
            onPointerMove={() => active !== i && setActive(i)}
            className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-2.5 sm:py-2 ${i === active ? "bg-stone-100" : ""} ${i === selected ? "font-semibold" : ""}`}
          >
            {o.hue !== undefined && <Swatch hue={o.hue} />}
            <span className="flex-1">{o.label}</span>
            <svg aria-hidden viewBox="0 0 16 16" className={`size-4 shrink-0 text-amber-600 ${i === selected ? "" : "invisible"}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  );
}
