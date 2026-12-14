import { useEffect } from 'react';
import { X } from 'lucide-react';
import { spriteStyle, type EvidenceDetail } from '../caseData';

interface EvidenceModalProps {
  evidence: EvidenceDetail | null;
  onClose: () => void;
}

export function EvidenceModal({ evidence, onClose }: EvidenceModalProps) {
  useEffect(() => {
    if (!evidence) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [evidence, onClose]);

  if (!evidence) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1e0f07]/70 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-modal-title"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[540px] rounded-xl bg-[#f3e6d0] text-[#3a2618] shadow-[0_28px_60px_rgba(20,8,2,0.65)] border border-[#c9a46a]/60 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{ fontFamily: '"Aref Ruqaa", "Amiri", serif' }}
      >
        <div
          className="px-6 py-4 flex items-center justify-between border-b border-[#3a2618]/15"
          style={{
            background:
              'linear-gradient(115deg, rgba(85,57,42,0.12), rgba(201,164,106,0.18))',
          }}
        >
          <div className="flex flex-col">
            <span className="text-sm text-[#7a4526]">{evidence.caseLabel}</span>
            <h2
              id="evidence-modal-title"
              className="text-2xl sm:text-3xl font-bold text-[#2c1a0e] leading-snug"
            >
              {evidence.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق بطاقة الدليل"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#3a2618] hover:bg-[#3a2618]/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7a4526]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col sm:flex-row gap-6 items-center sm:items-start">
          <div className="w-36 sm:w-40 shrink-0 flex items-center justify-center p-2">
            <div
              className="sprite sh"
              style={spriteStyle(evidence.sprite)}
              role="img"
              aria-label={evidence.title}
            />
          </div>

          <div className="flex-1 text-right space-y-4">
            <div className="text-sm text-[#8a4f2c] font-bold">
              {evidence.category}
            </div>
            <p className="text-lg leading-relaxed text-[#2c1a0e]">
              {evidence.summary}
            </p>
            <div className="pt-3 border-t border-[#3a2618]/15">
              <div className="text-sm font-bold text-[#b02a20] mb-1">
                ملاحظة المحققة مارا كويل
              </div>
              <p className="text-base leading-relaxed text-[#4b3220]">
                {evidence.clueNote}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 bg-[#ead8bc]/70 border-t border-[#3a2618]/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#3b2a1f] text-[#f6ece0] text-base font-bold hover:bg-[#55392a] transition-colors cursor-pointer whitespace-nowrap"
          >
            العودة إلى الدفتر
          </button>
        </div>
      </div>
    </div>
  );
}
