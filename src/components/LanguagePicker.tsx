import { Check, ChevronDown, Globe } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { UI_TEXT } from '../data/i18n';
import { LANGUAGES, getLanguageMeta } from '../data/languages';
import type { Language } from '../types/puzzle';

interface LanguagePickerProps {
  language: Language;
  onSelect: (lang: Language) => void;
  variant?: 'light' | 'dark';
}

export function LanguagePicker({
  language,
  onSelect,
  variant = 'light',
}: LanguagePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const current = getLanguageMeta(language);
  const t = UI_TEXT[language];

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const buttonClasses =
    variant === 'dark'
      ? 'text-[#FDF8EC] bg-[#2F2117]/60 hover:bg-[#2F2117]/80 border-2 border-[#FDF8EC]/40'
      : 'text-[#2F2117] bg-[#FFFEFA] hover:bg-[#FAF3E3] clue-btn';

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.chooseLanguage}: ${current.nativeName}`}
        className={`h-8 sm:h-9 inline-flex items-center gap-1 px-1.5 sm:px-2.5 text-[11px] sm:text-xs font-bold tracking-wide rounded-lg sm:rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC4433] ${buttonClasses}`}
      >
        <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="sm:hidden">{current.code.toUpperCase()}</span>
        <span className="hidden sm:inline">{current.shortCode}</span>
        <ChevronDown
          className={`hidden sm:block w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.chooseLanguage}
          className={`absolute top-full mt-2 w-48 max-w-[calc(100vw-1rem)] max-h-[340px] overflow-y-auto bg-[#FFFFFF] border border-[#ECDEC6] rounded-xl shadow-lg py-1.5 z-50 panel-enter ${
            current.dir === 'rtl' ? 'left-0' : 'right-0'
          }`}
        >
          {LANGUAGES.map((lang) => {
            const active = lang.code === language;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={active}
                dir={lang.dir}
                onClick={() => {
                  onSelect(lang.code);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E6F6EC] text-[#1D643D] font-bold'
                    : 'text-[#35281E] hover:bg-[#FFF8EC]'
                }`}
              >
                <span className="truncate">{lang.nativeName}</span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono text-[11px] text-[#907C6B]">
                    {lang.code.toUpperCase()}
                  </span>
                  {active && (
                    <Check className="w-3.5 h-3.5 text-[#2F855A] stroke-[2.75]" aria-hidden="true" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
