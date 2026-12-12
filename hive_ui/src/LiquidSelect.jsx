import React, { useState, useEffect, useRef } from 'react';

/**
 * LiquidSelect - Apple Liquid Glass Custom Select Dropdown
 * Replaces raw native HTML5 <select> with a smooth frosted glass dropdown menu.
 */
export default function LiquidSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select an option...',
  className = '',
  buttonClassName = '',
  menuClassName = '',
  onOpenChange
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const normalizedOptions = options.map((opt) => {
    if (typeof opt === 'string') {
      return { value: opt, label: opt };
    }
    return opt;
  });

  const selectedOption = normalizedOptions.find((opt) => opt.value === value) || {
    value: value,
    label: value || placeholder
  };

  const handleToggle = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (onOpenChange) onOpenChange(nextState);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        if (onOpenChange) onOpenChange(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        if (onOpenChange) onOpenChange(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onOpenChange]);

  return (
    <div ref={containerRef} className={`relative ${isOpen ? 'z-50' : 'z-10'} ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        className={`w-full p-2.5 px-3 rounded-xl bg-white dark:bg-[#202328] backdrop-blur-[8px] border transition-all duration-200 flex items-center justify-between text-xs font-bold cursor-pointer text-left ${buttonClassName} ${
          isOpen
            ? 'border-amber-400 ring-2 ring-amber-400/20 shadow-md text-slate-900 dark:text-white'
            : 'border-slate-300 dark:border-white/10 hover:border-amber-400/60 text-slate-900 dark:text-white'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {selectedOption.icon && (
            <span className="shrink-0">{selectedOption.icon}</span>
          )}
          <div className="min-w-0">
            <span className="truncate block">{selectedOption.label}</span>
            {selectedOption.subLabel && (
              <span className="text-[10px] font-normal text-slate-400 block truncate leading-tight">
                {selectedOption.subLabel}
              </span>
            )}
          </div>
        </div>
        <svg
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-amber-500' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className={`absolute top-full mt-1.5 left-0 right-0 z-50 p-1.5 rounded-2xl bg-white/95 dark:bg-[#1a1d21]/95 backdrop-blur-2xl border border-slate-200/90 dark:border-white/15 shadow-[0_12px_36px_rgba(0,0,0,0.18)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.5)] max-h-56 overflow-y-auto custom-scrollbar animate-ios-menu ${menuClassName}`}>
          <div className="space-y-0.5">
            {normalizedOptions.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                    if (onOpenChange) onOpenChange(false);
                  }}
                  className={`w-full text-left p-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 font-black shadow-sm'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-amber-400/15 dark:hover:bg-amber-400/10 hover:text-amber-500'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                    <div className="min-w-0">
                      <div className="truncate">{opt.label}</div>
                      {opt.subLabel && (
                        <div className={`text-[10px] font-normal truncate ${isSelected ? 'text-slate-950/80' : 'text-slate-400'}`}>
                          {opt.subLabel}
                        </div>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <svg className="w-4 h-4 shrink-0 text-slate-950" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.8} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

