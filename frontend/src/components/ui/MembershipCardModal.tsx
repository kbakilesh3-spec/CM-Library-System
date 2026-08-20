import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { MembershipCard } from '../../types';
import { Printer, Library, ShieldCheck, User } from 'lucide-react';

interface MembershipCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: MembershipCard | null;
}

export const MembershipCardModal: React.FC<MembershipCardModalProps> = ({ isOpen, onClose, card }) => {
  if (!card) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Digital Membership Card" maxWidth="lg">
      <div className="space-y-6 printable-area">
        {/* Card Front Preview */}
        <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-6 text-white shadow-2xl border border-slate-700">
          {/* Card Header */}
          <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
            <div className="flex items-center space-x-2">
              <div className="rounded-lg bg-emerald-500/20 p-1.5 text-emerald-400">
                <Library className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">Library Pass</p>
                <p className="text-xs text-slate-300 font-medium">{card.libraryName}</p>
              </div>
            </div>
            <div className="flex items-center text-xs text-emerald-400 space-x-1">
              <ShieldCheck className="w-4 h-4" />
              <span className="font-semibold">{card.membershipType}</span>
            </div>
          </div>

          {/* Card Body */}
          <div className="mt-5 flex items-center space-x-4">
            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border-2 border-emerald-500/40 bg-slate-800 flex items-center justify-center">
              {card.profileImage ? (
                <img src={card.profileImage} alt={card.fullName} className="h-full w-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-slate-400" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <h4 className="text-base font-bold truncate">{card.fullName}</h4>
              <p className="text-xs text-slate-300 font-mono tracking-wide">{card.memberCode}</p>
              <p className="text-xs text-slate-400 truncate">{card.department || 'General Membership'}</p>
              <p className="text-[11px] text-emerald-400/90 font-medium">Valid Thru: {new Date(card.validUntil).toLocaleDateString()}</p>
            </div>

            {/* QR Code */}
            {card.qrCodeBase64 && (
              <div className="flex-shrink-0 rounded-xl bg-white p-1.5 shadow-sm">
                <img src={card.qrCodeBase64} alt="Member QR" className="h-16 w-16" />
              </div>
            )}
          </div>

          {/* Barcode Footer */}
          {card.barcodeBase64 && (
            <div className="mt-5 flex flex-col items-center rounded-xl bg-white/95 p-2 text-slate-900">
              <img src={card.barcodeBase64} alt="Member Barcode" className="h-10 w-full object-contain" />
              <span className="text-[10px] font-mono tracking-widest text-slate-600 mt-0.5">{card.memberCode}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-2 print:hidden">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" leftIcon={<Printer className="w-4 h-4" />} onClick={handlePrint}>
            Print ID Card
          </Button>
        </div>
      </div>
    </Modal>
  );
};
