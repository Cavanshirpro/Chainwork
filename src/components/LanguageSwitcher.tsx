import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { getLanguageMeta, SUPPORTED_LANGUAGES, SupportedLanguage } from '../i18n/types';

interface LanguageSwitcherProps {
  lang: SupportedLanguage;
  label: string;
  compact?: boolean;
  onChange: (lang: SupportedLanguage) => void;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  lang,
  label,
  compact = false,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const current = getLanguageMeta(lang);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        tabIndex={compact ? -1 : 0}
        aria-label={`${label}: ${current.nativeName}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={(e) => {
          e.currentTarget.blur();
          setOpen((prev) => !prev);
        }}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-[rgba(24,26,24,0.14)] bg-white hover:bg-[#eae8e1] text-[#181a18] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d] ${
          compact ? 'h-9 sm:h-10 px-2.5 text-xs' : 'h-10 px-3 text-xs sm:text-sm'
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-[#5b5e58] shrink-0" aria-hidden="true" />
        <span className="font-mono font-semibold text-xs">{current.shortCode}</span>
        {!compact && <span className="hidden sm:inline text-[#5b5e58]">{current.nativeName}</span>}
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#5b5e58] transition-transform shrink-0 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute end-0 mt-1.5 w-48 rounded-xl border border-[rgba(24,26,24,0.14)] bg-white shadow-lg py-1.5 z-50 max-h-80 overflow-y-auto"
        >
          {SUPPORTED_LANGUAGES.map((item) => {
            const selected = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onChange(item.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'bg-[#f0fdf4] text-[#14532d] font-semibold'
                    : 'text-[#181a18] hover:bg-[#f8f7f3]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[11px] text-[#5b5e58] w-5 text-center shrink-0">
                    {item.shortCode}
                  </span>
                  <span className="truncate" dir={item.dir}>
                    {item.nativeName}
                  </span>
                </span>
                {selected && <Check className="w-3.5 h-3.5 text-[#15803d] shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
