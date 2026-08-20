import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fineApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { Fine, FineStatus } from '../../types';
import { CircleDollarSign, Search, CheckCircle2, ShieldCheck, CreditCard, Banknote, DollarSign } from 'lucide-react';

export const FinesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<FineStatus | ''>('');
  const [page, setPage] = useState(0);

  // Collect Payment Modal
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedFineToPay, setSelectedFineToPay] = useState<Fine | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState('CASH');
  const [payRef, setPayRef] = useState('');

  // Waive Modal
  const [isWaiveModalOpen, setIsWaiveModalOpen] = useState(false);
  const [selectedFineToWaive, setSelectedFineToWaive] = useState<Fine | null>(null);
  const [waiverReason, setWaiverReason] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['fines', search, status, page],
    queryFn: () =>
      fineApi.search({
        search: search || undefined,
        status: status ? (status as FineStatus) : undefined,
        page,
        size: 10,
      }),
  });

  const payMutation = useMutation({
    mutationFn: (payload: any) => fineApi.pay(payload),
    onSuccess: (payment) => {
      queryClient.invalidateQueries({ queryKey: ['fines'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      showToast(`Payment of ₹${payment.amountPaid} recorded. Receipt #${payment.receiptNumber}`);
      setIsPayModalOpen(false);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Payment failed', 'error');
    },
  });

  const waiveMutation = useMutation({
    mutationFn: (payload: { fineId: number; waiverReason: string }) =>
      fineApi.waive(payload.fineId, payload.waiverReason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fines'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      showToast('Fine successfully waived with audit authorization');
      setIsWaiveModalOpen(false);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Waiver failed', 'error');
    },
  });

  const handleOpenPay = (fine: Fine) => {
    setSelectedFineToPay(fine);
    setPayAmount(fine.balance);
    setPayMethod('CASH');
    setPayRef('');
    setIsPayModalOpen(true);
  };

  const handleOpenWaive = (fine: Fine) => {
    setSelectedFineToWaive(fine);
    setWaiverReason('');
    setIsWaiveModalOpen(true);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFineToPay) return;
    payMutation.mutate({
      fineId: selectedFineToPay.id,
      amount: payAmount,
      paymentMethod: payMethod,
      transactionReference: payRef || undefined,
    });
  };

  const handleWaiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFineToWaive || !waiverReason.trim()) return;
    waiveMutation.mutate({
      fineId: selectedFineToWaive.id,
      waiverReason: waiverReason.trim(),
    });
  };

  const getStatusBadge = (st: FineStatus) => {
    switch (st) {
      case 'PENDING':
        return <Badge variant="danger">PENDING</Badge>;
      case 'PARTIALLY_PAID':
        return <Badge variant="warning">PARTIALLY PAID</Badge>;
      case 'PAID':
        return <Badge variant="success">PAID</Badge>;
      case 'WAIVED':
        return <Badge variant="info">WAIVED</Badge>;
      default:
        return <Badge variant="neutral">{st}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Fines & Payment Collections
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track overdue penalties, damaged book charges, collect receipts, and authorize waivers
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Search member, code, email, transaction..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as any);
            setPage(0);
          }}
          className="w-full sm:w-48 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
        >
          <option value="">All Fines</option>
          <option value="PENDING">Pending Fines</option>
          <option value="PAID">Settled (Paid)</option>
          <option value="WAIVED">Waived Fines</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Member Info</th>
                <th className="py-3 px-4">Book Title / Ref</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Balance Due</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">Loading fines records...</td>
                </tr>
              ) : !data || data.content.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">No fine records found</td>
                </tr>
              ) : (
                data.content.map((fine) => (
                  <tr key={fine.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 dark:text-slate-100">{fine.memberName}</p>
                      <span className="font-mono text-[11px] text-slate-400">{fine.memberCode}</span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{fine.bookTitle || '—'}</p>
                      <span className="font-mono text-[11px] text-slate-400">{fine.transactionNumber || ''}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-medium text-slate-600 dark:text-slate-400">{fine.reason}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      ₹{fine.amount.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`font-bold ${fine.balance > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500'}`}>
                        ₹{fine.balance.toFixed(2)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(fine.status)}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      {fine.balance > 0 ? (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            leftIcon={<DollarSign className="w-3.5 h-3.5" />}
                            onClick={() => handleOpenPay(fine)}
                          >
                            Pay
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenWaive(fine)}
                          >
                            Waive
                          </Button>
                        </>
                      ) : (
                        <span className="text-[11px] text-slate-400">Settled</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collect Payment Modal */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="Collect Fine Payment"
        maxWidth="md"
      >
        <form onSubmit={handlePaySubmit} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs space-y-1">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Member: {selectedFineToPay?.memberName} ({selectedFineToPay?.memberCode})</p>
            <p className="text-slate-500">Fine Balance: <span className="font-bold text-rose-600">₹{selectedFineToPay?.balance.toFixed(2)}</span></p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Amount to Pay (₹) *
            </label>
            <input
              type="number"
              step="0.01"
              max={selectedFineToPay?.balance}
              required
              value={payAmount}
              onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Payment Method *
            </label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            >
              <option value="CASH">Cash</option>
              <option value="UPI">UPI / QR</option>
              <option value="DEBIT_CARD">Debit Card</option>
              <option value="CREDIT_CARD">Credit Card</option>
              <option value="NET_BANKING">Net Banking</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Reference / Transaction ID (Optional)
            </label>
            <input
              type="text"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              placeholder="e.g. UPI-9988776655"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsPayModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={payMutation.isPending}>
              Confirm Payment & Print Receipt
            </Button>
          </div>
        </form>
      </Modal>

      {/* Waive Fine Modal */}
      <Modal
        isOpen={isWaiveModalOpen}
        onClose={() => setIsWaiveModalOpen(false)}
        title="Authorize Fine Waiver"
        maxWidth="md"
      >
        <form onSubmit={handleWaiveSubmit} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs space-y-1">
            <p className="font-semibold text-amber-900 dark:text-amber-300">Audited Action Warning</p>
            <p className="text-amber-800/80 dark:text-amber-400">
              Waiving fine of ₹{selectedFineToWaive?.balance.toFixed(2)} for {selectedFineToWaive?.memberName} will be permanently logged in the system forensic audit trail.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Waiver Reason *
            </label>
            <textarea
              required
              rows={3}
              value={waiverReason}
              onChange={(e) => setWaiverReason(e.target.value)}
              placeholder="Provide reason (e.g., Medical leave approved by Dean, Library system downtime)..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsWaiveModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" type="submit" isLoading={waiveMutation.isPending}>
              Authorize Waiver
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
