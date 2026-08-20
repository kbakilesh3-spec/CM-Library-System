import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { CirculationReceipt } from '../../types';
import { Printer, CheckCircle2 } from 'lucide-react';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: CirculationReceipt | null;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ isOpen, onClose, receipt }) => {
  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  const isIssue = receipt.receiptType === 'ISSUE';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${receipt.receiptType} Confirmation & Receipt`} maxWidth="lg">
      <div className="space-y-6 printable-area">
        {/* Header Badge */}
        <div className="flex flex-col items-center justify-center text-center pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 p-3 text-emerald-600 dark:text-emerald-400 mb-2">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{receipt.libraryName}</h2>
          <p className="text-xs text-slate-500">{receipt.branchName}</p>
          <span className="mt-2 inline-block px-3 py-1 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            Receipt #{receipt.transactionNumber}
          </span>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl">
            <span className="text-xs font-semibold text-slate-400 uppercase">Member Details</span>
            <p className="font-semibold text-slate-900 dark:text-slate-100 mt-1">{receipt.memberName}</p>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{receipt.memberCode}</p>
            <p className="text-xs text-slate-500">{receipt.memberEmail}</p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl">
            <span className="text-xs font-semibold text-slate-400 uppercase">Book Details</span>
            <p className="font-semibold text-slate-900 dark:text-slate-100 mt-1">{receipt.bookTitle}</p>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Acc: {receipt.accessionNumber}</p>
            <p className="text-xs text-slate-500">ISBN: {receipt.bookIsbn}</p>
          </div>
        </div>

        {/* Timings and Fines */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800 text-sm">
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-slate-500">Issue Date</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">{new Date(receipt.issueDate).toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between px-4 py-2.5">
            <span className="text-slate-500">Due Date</span>
            <span className={`font-semibold ${isIssue ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-slate-100'}`}>
              {new Date(receipt.dueDate).toLocaleDateString()}
            </span>
          </div>
          {receipt.returnDate && (
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-slate-500">Return Date</span>
              <span className="font-medium text-slate-900 dark:text-slate-100">{new Date(receipt.returnDate).toLocaleDateString()}</span>
            </div>
          )}
          {receipt.overdueDays !== undefined && receipt.overdueDays > 0 && (
            <div className="flex justify-between px-4 py-2.5 bg-rose-50/50 dark:bg-rose-950/20">
              <span className="text-rose-600 dark:text-rose-400 font-medium">Overdue Days</span>
              <span className="font-bold text-rose-600 dark:text-rose-400">{receipt.overdueDays} days</span>
            </div>
          )}
          {receipt.fineCharged !== undefined && receipt.fineCharged > 0 && (
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-slate-500">Fine Charged</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">₹{receipt.fineCharged.toFixed(2)}</span>
            </div>
          )}
          {receipt.finePaid !== undefined && receipt.finePaid > 0 && (
            <div className="flex justify-between px-4 py-2.5 bg-emerald-50/50 dark:bg-emerald-950/20">
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">Fine Paid</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{receipt.finePaid.toFixed(2)}</span>
            </div>
          )}
          {receipt.fineWaived !== undefined && receipt.fineWaived > 0 && (
            <div className="flex justify-between px-4 py-2.5 bg-blue-50/50 dark:bg-blue-950/20">
              <span className="text-blue-600 dark:text-blue-400 font-medium">Fine Waived</span>
              <span className="font-bold text-blue-600 dark:text-blue-400">₹{receipt.fineWaived.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between px-4 py-2.5 text-xs text-slate-400">
            <span>Issued / Processed By</span>
            <span>{receipt.operatorName}</span>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-slate-400">
          Generated on {new Date(receipt.generatedAt).toLocaleString()}. Please keep this slip for your records.
        </p>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-2 print:hidden">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" leftIcon={<Printer className="w-4 h-4" />} onClick={handlePrint}>
            Print Receipt
          </Button>
        </div>
      </div>
    </Modal>
  );
};
