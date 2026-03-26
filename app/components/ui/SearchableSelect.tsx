"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchableSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  /** Máximo de itens visíveis no dropdown (altura) */
  maxListHeight?: number;
}

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const filterOptions = (options: string[], query: string): string[] => {
  if (!query.trim()) return options;
  const q = normalize(query.trim());
  return options.filter((opt) => normalize(opt).includes(q));
};

export function SearchableSelect({
  value,
  onValueChange,
  options,
  placeholder = "Buscar...",
  disabled = false,
  required = false,
  className,
  maxListHeight = 280,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState(value);
  const [highlightedIndex, setHighlightedIndex] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);

  const filtered = React.useMemo(
    () => filterOptions(options, inputValue),
    [options, inputValue]
  );

  // Sincronizar input com value quando value mudar externamente (ex.: ao trocar marca)
  React.useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Fechar ao clicar fora
  React.useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setInputValue(value);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, value]);

  // Ao abrir ou ao filtrar, ajustar índice destacado
  React.useEffect(() => {
    if (open) {
      setHighlightedIndex((i) =>
        filtered.length === 0 ? 0 : Math.min(i, filtered.length - 1)
      );
    }
  }, [open, inputValue, filtered.length]);

  // Manter item destacado visível no scroll
  React.useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.children[highlightedIndex] as HTMLElement | undefined;
    if (el) el.scrollIntoView({ block: "nearest", behavior: "auto" });
  }, [highlightedIndex, open]);

  const select = React.useCallback(
    (option: string) => {
      onValueChange(option);
      setInputValue(option);
      setOpen(false);
    },
    [onValueChange]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((i) => (i + 1) % filtered.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((i) => (i - 1 + filtered.length) % filtered.length);
        break;
      case "Enter":
        e.preventDefault();
        if (filtered[highlightedIndex]) select(filtered[highlightedIndex]);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        setInputValue(value);
        break;
      default:
        break;
    }
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div
        className={cn(
          "flex h-10 w-full items-center rounded-lg border bg-gray-800/50 px-4 py-2 text-sm text-white",
          "border-gray-700 ring-offset-background",
          "focus-within:ring-2 focus-within:ring-green-500 focus-within:border-transparent",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "cursor-pointer"
        )}
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          required={required && !value}
          placeholder={placeholder}
          className="flex-1 min-w-0 bg-transparent outline-none placeholder:text-gray-500"
        />
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 opacity-50 transition-transform", open && "rotate-180")}
        />
      </div>

      {open && (
        <ul
          ref={listRef}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 overflow-auto rounded-lg border border-gray-700 bg-gray-900 py-1 shadow-lg"
          style={{ maxHeight: maxListHeight }}
        >
          {filtered.length === 0 ? (
            <li className="px-4 py-2 text-sm text-gray-500">Nenhum resultado</li>
          ) : (
            filtered.map((option, i) => (
              <li
                key={option}
                role="option"
                aria-selected={option === value}
                className={cn(
                  "cursor-pointer px-4 py-2 text-sm transition-colors",
                  i === highlightedIndex
                    ? "bg-green-600/30 text-white"
                    : "text-gray-300 hover:bg-gray-800"
                )}
                onMouseEnter={() => setHighlightedIndex(i)}
                onClick={() => select(option)}
              >
                {option}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
