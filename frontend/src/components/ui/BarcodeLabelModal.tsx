import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { BarcodePrintLabel } from '../../types';
import { Printer } from 'lucide-react';

interface BarcodeLabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  label: BarcodePrintLabel | null;
}

export const BarcodeLabelModal: React.FC<BarcodeLabelModalProps> = ({ isOpen, onClose, label }) => {
  if (!label) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Book Spine & Barcode Label" maxWidth="md">
      <div className="space-y-6 printable-area">
        {/* Label Sticker Preview (Standard Library 2"x3" format) */}
        <div className="mx-auto w-72 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white p-4 text-slate-900 shadow-md">
          <div className="text-center border-b border-slate-200 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-tight text-emerald-800">{label.branchName || 'Central Library'}</h4>
            <p className="text-sm font-bold truncate mt-0.5">{label.title}</p>
            <p className="text-[11px] text-slate-500 truncate">{label.author}</p>
          </div>

          <div className="my-3 flex items-center justify-between px-2">
            <div className="space-y-0.5 text-left">
              <span className="text-[10px] font-bold uppercase text-slate-400">Shelf Location</span>
              <p className="text-xs font-bold font-mono text-emerald-700">{label.shelfLocation}</p>
              <p className="text-[11px] font-mono text-slate-600 font-semibold">{label.accessionNumber}</p>
            </div>
            {label.qrCodeBase64 && (
              <img src={label.qrCodeBase64} alt="QR Code" className="h-12 w-12 rounded border border-slate-200 p-0.5" />
            )}
          </div>

          {label.barcodeBase64 && (
            <div className="flex flex-col items-center pt-2 border-t border-slate-200">
              <img src={label.barcodeBase64} alt="Barcode" className="h-9 w-full object-contain" />
              <span className="text-[10px] font-mono font-semibold tracking-widest text-slate-700">{label.accessionNumber}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-2 print:hidden">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" leftIcon={<Printer className="w-4 h-4" />} onClick={handlePrint}>
            Print Label Sticker
          </Button>
        </div>
      </div>
    </Modal>
  );
};
