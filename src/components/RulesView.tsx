import { Check, X } from 'lucide-react';
import { UI_TEXT } from '../data/i18n';
import type { Language } from '../types/puzzle';

interface RulesViewProps {
  language: Language;
  onStartSolving: () => void;
}

export function RulesView({ language, onStartSolving }: RulesViewProps) {
  const t = UI_TEXT[language];

  return (
    <div className="max-w-[780px] mx-auto space-y-10 panel-enter">
      <div className="border-b border-[#E5D9C3] pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2D241C] tracking-tight">
          {t.rulesTitle}
        </h1>
        <p className="mt-3 text-[16px] leading-relaxed text-[#685849]">
          {t.rulesIntro}
        </p>
      </div>

      {/* Visual mark legend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl p-5 flex items-center gap-4 warm-shadow">
          <div className="w-12 h-12 rounded-xl bg-[#FBEAE5] border border-[#EBC0B4] flex items-center justify-center shrink-0">
            <X className="w-6 h-6 text-[#C8553D] stroke-[2.5]" aria-hidden="true" />
          </div>
          <div>
            <p className="font-semibold text-sm text-[#2D241C]">{t.legendNo}</p>
            <p className="text-xs text-[#685849] mt-0.5">
              {t.rulesTips[0]}
            </p>
          </div>
        </div>

        <div className="bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl p-5 flex items-center gap-4 warm-shadow">
          <div className="w-12 h-12 rounded-xl bg-[#E3F1EA] border border-[#BBD9C9] flex items-center justify-center shrink-0">
            <Check className="w-6 h-6 text-[#2D6A4F] stroke-[2.75]" aria-hidden="true" />
          </div>
          <div>
            <p className="font-semibold text-sm text-[#2D241C]">{t.legendYes}</p>
            <p className="text-xs text-[#685849] mt-0.5">
              {t.rulesTips[1] ?? t.autoCross}
            </p>
          </div>
        </div>
      </div>

      {/* Steps */}
      <ol className="divide-y divide-[#E5D9C3] border-y border-[#E5D9C3]">
        {t.rulesSteps.map((step, idx) => (
          <li key={idx} className="py-6">
            <h2 className="font-display text-xl font-semibold text-[#2D241C]">
              {step.title}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#5B4C3F] max-w-[65ch]">
              {step.body}
            </p>
          </li>
        ))}
      </ol>

      {/* Shortcuts */}
      <section className="bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl p-6 warm-shadow">
        <h2 className="font-display text-lg font-semibold text-[#2D241C]">
          {t.rulesTipsTitle}
        </h2>
        <ul className="mt-3 space-y-2.5 text-sm text-[#5B4C3F]">
          {t.rulesTips.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-[#C7861B] mt-0.5">–</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="pt-2">
        <button
          type="button"
          onClick={onStartSolving}
          className="px-6 py-3 text-sm font-semibold text-[#FFFDF9] bg-[#2D6A4F] hover:bg-[#21513B] rounded-xl transition-colors cursor-pointer warm-shadow"
        >
          {t.startSolving}
        </button>
      </div>
    </div>
  );
}
