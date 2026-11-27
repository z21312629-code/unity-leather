import React from 'react';
import { X, Ruler } from 'lucide-react';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const SIZE_ROWS = [
  { eu: 39, uk: '5.5', us: '6.5', cm: '24.6 cm' },
  { eu: 40, uk: '6.5', us: '7.5', cm: '25.3 cm' },
  { eu: 41, uk: '7.5', us: '8.5', cm: '26.0 cm' },
  { eu: 42, uk: '8.0', us: '9.0', cm: '26.7 cm' },
  { eu: 43, uk: '9.0', us: '10.0', cm: '27.3 cm' },
  { eu: 44, uk: '9.5', us: '10.5', cm: '28.0 cm' },
  { eu: 45, uk: '10.5', us: '11.5', cm: '28.7 cm' },
];

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#24150F]/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
    >
      <div className="bg-[#F7F3EC] border border-[#E9DFD1] w-full max-w-xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E9DFD1]">
          <div className="flex items-center gap-2.5">
            <Ruler className="w-5 h-5 text-[#B58A4A]" />
            <h2 id="size-guide-title" className="font-display text-2xl font-semibold text-[#24150F]">
              Men’s Footwear Size Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="w-10 h-10 flex items-center justify-center text-[#24150F] hover:bg-[#E9DFD1] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-4 text-sm text-[#382318] leading-relaxed">
          Stand upright on a sheet of paper with your heel lightly touching a wall. Mark the tip of
          your longest toe and measure the distance in centimetres. For wider feet, consider sizing
          up or calling our Nahar Market team at 01721700847 for fit advice.
        </p>

        <div className="mt-5 overflow-x-auto border border-[#E9DFD1] bg-white">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="bg-[#E9DFD1]/60 text-[#24150F] text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-semibold">EU Size</th>
                <th className="px-4 py-3 font-semibold">UK Size</th>
                <th className="px-4 py-3 font-semibold">US Size</th>
                <th className="px-4 py-3 font-semibold">Foot Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9DFD1]">
              {SIZE_ROWS.map((row) => (
                <tr key={row.eu} className="hover:bg-[#F7F3EC]/60">
                  <td className="px-4 py-2.5 font-semibold text-[#24150F]">EU {row.eu}</td>
                  <td className="px-4 py-2.5 text-[#382318]">{row.uk}</td>
                  <td className="px-4 py-2.5 text-[#382318]">{row.us}</td>
                  <td className="px-4 py-2.5 text-[#382318]">{row.cm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
