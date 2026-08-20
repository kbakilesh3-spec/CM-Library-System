import React, { useState, useRef, useEffect } from 'react';
import { circulationApi } from '../../api/api';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { ReceiptModal } from '../../components/ui/ReceiptModal';
import { CirculationReceipt, CopyCondition } from '../../types';
import {
  Repeat,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Barcode,
  QrCode,
  User,
  Book,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  ShieldAlert
} from 'lucide-react';

export const CirculationDeskPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'issue' | 'return' | 'renew'>('issue');
  const { showToast } = useToast();

  // Receipt Modal State
  const [receipt, setReceipt] = useState<CirculationReceipt | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Issue Form State
  const [memberIdentifier, setMemberIdentifier] = useState('');
  const [copyIdentifier, setCopyIdentifier] = useState('');
  const [customDueDate, setCustomDueDate] = useState('');
  const [issueRemarks, setIssueRemarks] = useState('');

  // Return Form State
  const [returnCopyIdentifier, setReturnCopyIdentifier] = useState('');
  const [returnCondition, setReturnCondition] = useState<CopyCondition>('GOOD');
  const [isDamaged, setIsDamaged] = useState(false);
  const [isLost, setIsLost] = useState(false);
  const [waiveFine, setWaiveFine] = useState(false);
  const [waiverReason, setWaiverReason] = useState('');
  const [collectFineNow, setCollectFineNow] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [returnRemarks, setReturnRemarks] = useState('');

  // Renew Form State
  const [renewIdentifier, setRenewIdentifier] = useState('');

  const memberInputRef = useRef<HTMLInputElement>(null);
  const returnInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeTab === 'issue') {
      memberInputRef.current?.focus();
    } else if (activeTab === 'return') {
      returnInputRef.current?.focus();
    }
  }, [activeTab]);

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberIdentifier || !copyIdentifier) {
      showToast('Please specify member and book copy identifiers', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const result = await circulationApi.issue({
        memberIdentifier: memberIdentifier.trim(),
        copyIdentifier: copyIdentifier.trim(),
        customDueDate: customDueDate || undefined,
        remarks: issueRemarks || undefined,
      });
      setReceipt(result);
      setIsReceiptOpen(true);
      showToast('Book successfully issued!');
      setCopyIdentifier('');
      setIssueRemarks('');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to issue book. Check copy availability or member quota.';
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnCopyIdentifier) {
      showToast('Please enter or scan book copy identifier', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const result = await circulationApi.return({
        identifier: returnCopyIdentifier.trim(),
        condition: returnCondition,
        isDamaged,
        isLost,
        waiveFine,
        waiverReason: waiveFine ? waiverReason : undefined,
        collectFineNow: !waiveFine && collectFineNow,
        paymentMethod: collectFineNow ? paymentMethod : undefined,
        remarks: returnRemarks || undefined,
      });
      setReceipt(result);
      setIsReceiptOpen(true);
      showToast('Book successfully returned!');
      setReturnCopyIdentifier('');
      setReturnRemarks('');
      setIsDamaged(false);
      setIsLost(false);
      setWaiveFine(false);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to return book. Please verify accession number.';
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRenewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewIdentifier) {
      showToast('Please enter transaction number or copy barcode', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const result = await circulationApi.renew(renewIdentifier.trim());
      showToast(`Book renewed successfully! New due date is ${new Date(result.newDueDate).toLocaleDateString()}`);
      setRenewIdentifier('');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Renewal failed. Max renewals exceeded or book is reserved by another patron.';
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Circulation Automation Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Barcode / QR scanning terminal for instant book issue, return, condition assessment, and renewals
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center rounded-2xl bg-slate-100 dark:bg-slate-900 p-1.5 border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('issue')}
            className={`flex items-center space-x-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'issue'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Issue Book</span>
          </button>

          <button
            onClick={() => setActiveTab('return')}
            className={`flex items-center space-x-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'return'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Return Book</span>
          </button>

          <button
            onClick={() => setActiveTab('renew')}
            className={`flex items-center space-x-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'renew'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            <span>Renew Loan</span>
          </button>
        </div>
      </div>

      {/* Main Terminal Box */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
        {/* TAB 1: ISSUE BOOK */}
        {activeTab === 'issue' && (
          <form onSubmit={handleIssueSubmit} className="space-y-6">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="rounded-xl bg-emerald-100 dark:bg-emerald-950/60 p-2.5 text-emerald-600 dark:text-emerald-400">
                <ArrowUpRight className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Checkout Book Copy</h3>
                <p className="text-xs text-slate-500">Scan or type patron barcode and physical book copy accession</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Member Identifier */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Member ID / Barcode / Email
                </label>
                <div className="relative">
                  <User className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    ref={memberInputRef}
                    type="text"
                    required
                    value={memberIdentifier}
                    onChange={(e) => setMemberIdentifier(e.target.value)}
                    placeholder="e.g. MEM-2026-0001 or student@library.com"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">Quick test: <span className="font-mono text-emerald-600 dark:text-emerald-400 cursor-pointer" onClick={() => setMemberIdentifier('MEM-2026-0001')}>MEM-2026-0001</span> or <span className="font-mono text-emerald-600 dark:text-emerald-400 cursor-pointer" onClick={() => setMemberIdentifier('student@library.com')}>student@library.com</span></p>
              </div>

              {/* Book Copy Identifier */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Book Copy Accession / Barcode
                </label>
                <div className="relative">
                  <Barcode className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={copyIdentifier}
                    onChange={(e) => setCopyIdentifier(e.target.value)}
                    placeholder="e.g. ACC-2026-1003 or BC1003"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">Quick test: <span className="font-mono text-emerald-600 dark:text-emerald-400 cursor-pointer" onClick={() => setCopyIdentifier('ACC-2026-1003')}>ACC-2026-1003</span> or <span className="font-mono text-emerald-600 dark:text-emerald-400 cursor-pointer" onClick={() => setCopyIdentifier('BC1003')}>BC1003</span></p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Optional Custom Due Date */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Custom Due Date (Optional)
                </label>
                <div className="relative">
                  <Calendar className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    value={customDueDate}
                    onChange={(e) => setCustomDueDate(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">Leave blank for automatic rule calculation (Student: 14 days, Faculty: 30 days, skipping holidays).</p>
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Circulation Remarks
                </label>
                <input
                  type="text"
                  value={issueRemarks}
                  onChange={(e) => setIssueRemarks(e.target.value)}
                  placeholder="e.g. Special reference loan, research grant"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                leftIcon={<ArrowUpRight className="w-5 h-5" />}
              >
                Complete Issue & Print Receipt
              </Button>
            </div>
          </form>
        )}

        {/* TAB 2: RETURN BOOK */}
        {activeTab === 'return' && (
          <form onSubmit={handleReturnSubmit} className="space-y-6">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="rounded-xl bg-blue-100 dark:bg-blue-950/60 p-2.5 text-blue-600 dark:text-blue-400">
                <ArrowDownLeft className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Check-in / Return Book Copy</h3>
                <p className="text-xs text-slate-500">Scan barcode, inspect physical condition, and settle overdue fines</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Return Copy Identifier */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Book Copy Accession / Barcode
                </label>
                <div className="relative">
                  <Barcode className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    ref={returnInputRef}
                    type="text"
                    required
                    value={returnCopyIdentifier}
                    onChange={(e) => setReturnCopyIdentifier(e.target.value)}
                    placeholder="e.g. ACC-2026-1001 or BC1001"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">Quick test active loan: <span className="font-mono text-blue-600 dark:text-blue-400 cursor-pointer" onClick={() => setReturnCopyIdentifier('ACC-2026-1001')}>ACC-2026-1001</span> or overdue: <span className="font-mono text-blue-600 dark:text-blue-400 cursor-pointer" onClick={() => setReturnCopyIdentifier('ACC-2026-1002')}>ACC-2026-1002</span></p>
              </div>

              {/* Physical Condition */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Returned Book Condition
                </label>
                <select
                  value={returnCondition}
                  onChange={(e) => setReturnCondition(e.target.value as CopyCondition)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="NEW">New (Pristine)</option>
                  <option value="GOOD">Good (Normal wear)</option>
                  <option value="FAIR">Fair (Slight shelf wear)</option>
                  <option value="POOR">Poor (Heavy wear)</option>
                  <option value="DAMAGED">Damaged (Torn / Water damage)</option>
                </select>
              </div>
            </div>

            {/* Assessment Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDamaged}
                  onChange={(e) => setIsDamaged(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Book is Damaged</span>
              </label>

              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isLost}
                  onChange={(e) => setIsLost(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Reported Lost (Charge 1.5x)</span>
              </label>

              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={waiveFine}
                  onChange={(e) => setWaiveFine(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Waive Any Fines</span>
              </label>
            </div>

            {/* Fine Settlement Options */}
            {waiveFine ? (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Authorized Waiver Reason
                </label>
                <input
                  type="text"
                  required
                  value={waiverReason}
                  onChange={(e) => setWaiverReason(e.target.value)}
                  placeholder="e.g. Medical emergency certificate, system maintenance exemption"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Payment Collection Option
                  </label>
                  <div className="flex items-center space-x-4 mt-2">
                    <label className="flex items-center space-x-2 text-xs cursor-pointer font-medium">
                      <input
                        type="radio"
                        name="fineCollect"
                        checked={collectFineNow}
                        onChange={() => setCollectFineNow(true)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span>Collect Fine at Desk Now</span>
                    </label>
                    <label className="flex items-center space-x-2 text-xs cursor-pointer font-medium">
                      <input
                        type="radio"
                        name="fineCollect"
                        checked={!collectFineNow}
                        onChange={() => setCollectFineNow(false)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span>Add to Account Balance</span>
                    </label>
                  </div>
                </div>

                {collectFineNow && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                      Payment Mode
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="CASH">Cash Payment</option>
                      <option value="UPI">UPI / QR Code</option>
                      <option value="DEBIT_CARD">Debit Card</option>
                      <option value="CREDIT_CARD">Credit Card</option>
                      <option value="NET_BANKING">Net Banking</option>
                    </select>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="submit"
                variant="secondary"
                size="lg"
                isLoading={isLoading}
                leftIcon={<ArrowDownLeft className="w-5 h-5" />}
              >
                Process Return & Complete Check-in
              </Button>
            </div>
          </form>
        )}

        {/* TAB 3: RENEW LOAN */}
        {activeTab === 'renew' && (
          <form onSubmit={handleRenewSubmit} className="space-y-6">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="rounded-xl bg-purple-100 dark:bg-purple-950/60 p-2.5 text-purple-600 dark:text-purple-400">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Extend / Renew Book Loan</h3>
                <p className="text-xs text-slate-500">Extend borrower loan period by institutional default duration</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Transaction Number or Book Copy Barcode / Accession
              </label>
              <div className="relative">
                <Barcode className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={renewIdentifier}
                  onChange={(e) => setRenewIdentifier(e.target.value)}
                  placeholder="e.g. ISS-2026-0001 or ACC-2026-1001"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                leftIcon={<RefreshCw className="w-5 h-5" />}
              >
                Renew Loan
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Printable Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        receipt={receipt}
      />
    </div>
  );
};
