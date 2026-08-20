import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { memberPortalApi } from '../../api/api';
import { Badge } from '../../components/ui/Badge';
import { CircleDollarSign, CheckCircle2 } from 'lucide-react';

export const MyFinesPage: React.FC = () => {
  const { data: myFines = [], isLoading } = useQuery({
    queryKey: ['member-fines'],
    queryFn: () => memberPortalApi.getMyFines(),
  });

  const totalOutstanding = myFines
    .filter((f) => f.status === 'PENDING' || f.status === 'PARTIALLY_PAID')
    .reduce((acc, f) => acc + f.balance, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            My Fines & Penalty Dues
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Overdue penalty details, payment receipts, and balance statement
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3 shadow-sm flex items-center space-x-3">
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/60 p-2 text-amber-600">
            <CircleDollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Balance Due</span>
            <p className="text-lg font-bold text-slate-900 dark:text-slate-100">₹{totalOutstanding.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Date Issued</th>
                <th className="py-3 px-4">Book Title / Reference</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Remaining Balance</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">Loading fine ledger...</td>
                </tr>
              ) : myFines.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">You have no fines recorded. Clean account record!</td>
                </tr>
              ) : (
                myFines.map((fine) => (
                  <tr key={fine.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {new Date(fine.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100 max-w-xs truncate">
                      {fine.bookTitle || 'General Circulation Item'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                      {fine.reason}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      ₹{fine.amount.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`font-bold ${fine.balance > 0 ? 'text-rose-600' : 'text-slate-500'}`}>
                        ₹{fine.balance.toFixed(2)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={fine.status === 'PAID' ? 'success' : fine.status === 'WAIVED' ? 'info' : 'danger'}>
                        {fine.status}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
