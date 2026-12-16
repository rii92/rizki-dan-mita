import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, X } from 'lucide-react';
import { GIFT_ACCOUNTS } from '../data/weddingData';

interface GiftSheetProps {
  open: boolean;
  onClose: () => void;
}

export function GiftSheet({ open, onClose }: GiftSheetProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber.replace(/\s+/g, ''));
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#080706]/82"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gift-sheet-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] bg-[#FAF8F3] rounded-t-3xl border-t border-[#D4AF5A]/30 shadow-2xl overflow-hidden"
          >
            <div className="pt-3 pb-1 flex justify-center">
              <span className="w-10 h-1 rounded-full bg-[#12100D]/20" />
            </div>

            <div className="px-5 pt-2 pb-4 border-b border-[#12100D]/10 flex items-center justify-between">
              <div>
                <h3 id="gift-sheet-title" className="font-editorial text-2xl text-[#12100D]">
                  Tanda Kasih
                </h3>
                <p className="text-xs text-[#635C50] mt-0.5">
                  Doa restu Anda sudah merupakan hadiah terindah bagi kami
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup tanda kasih"
                className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#12100D]/70 hover:bg-[#12100D]/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-5 space-y-3 pb-8">
              {GIFT_ACCOUNTS.map((acc) => {
                const isCopied = copiedId === acc.id;
                return (
                  <div
                    key={acc.id}
                    className="p-4 rounded-2xl bg-white border border-[#12100D]/10 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium text-[#A37E32]">{acc.bank}</p>
                      <p className="text-base font-semibold text-[#12100D] tabular-nums tracking-wide">
                        {acc.accountNumber}
                      </p>
                      <p className="text-xs text-[#635C50]">a.n. {acc.accountHolder}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(acc.id, acc.accountNumber)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F2EDE2] hover:bg-[#E8E1D2] text-xs font-medium text-[#12100D] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#A37E32]" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#A37E32]" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
