import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { FileText, Download, AlertTriangle, CheckCircle2, DollarSign, Calendar } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const [activeReport, setActiveReport] = useState<'overdue' | 'fines' | 'daily'>('overdue');

  const { data: overdueList = [], isLoading: isOverdueLoading } = useQuery({
    queryKey: ['report-overdue'],
    queryFn: () => reportApi.getOverdue(),
    enabled: activeReport === 'overdue',
  });

  const { data: finesList = [], isLoading: isFinesLoading } = useQuery({
    queryKey: ['report-fines'],
    queryFn: () => reportApi.getFines(),
    enabled: activeReport === 'fines',
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Institutional Reports & Exports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Official library audits, overdue books, financial statements, and downloadable PDF & CSV exports
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={reportApi.overdueCsvUrl()}
            download
            className="inline-flex items-center justify-center font-medium rounded-lg text-xs gap-1.5 px-3.5 py-2 border border-slate-300 dark:border-slate-700 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            <Download className="w-3.5 h-3.5 mr-1" /> Export Overdue CSV
          </a>
          <a
            href={reportApi.overduePdfUrl()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center font-medium rounded-lg text-xs gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            <FileText className="w-3.5 h-3.5 mr-1" /> Generate PDF Report
          </a>
        </div>
      </div>

      {/* Report Selection Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveReport('overdue')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeReport === 'overdue'
              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Overdue Books Report
        </button>
        <button
          onClick={() => setActiveReport('fines')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeReport === 'fines'
              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Outstanding Fines Audit
        </button>
      </div>

      {/* Active Report Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        {activeReport === 'overdue' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">Transaction #</th>
                  <th className="py-3 px-4">Borrower Details</th>
                  <th className="py-3 px-4">Book Title & Accession</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Overdue Days</th>
                  <th className="py-3 px-4">Accrued Fine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {isOverdueLoading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">Compiling overdue report...</td>
                  </tr>
                ) : overdueList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">No overdue books! All items returned on time.</td>
                  </tr>
                ) : (
                  overdueList.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                        {tx.transactionNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900 dark:text-slate-100">{tx.memberName}</p>
                        <p className="font-mono text-[11px] text-slate-400">{tx.memberCode} • {tx.memberPhone || tx.memberEmail}</p>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{tx.bookTitle}</p>
                        <span className="font-mono text-[11px] text-slate-400">{tx.accessionNumber}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {new Date(tx.dueDate).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-rose-600 dark:text-rose-400">
                          {tx.overdueDays || 0} Days Late
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-rose-600">
                        ₹{(tx.estimatedFine || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeReport === 'fines' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">Member Info</th>
                  <th className="py-3 px-4">Book Title / Reason</th>
                  <th className="py-3 px-4">Original Fine</th>
                  <th className="py-3 px-4">Current Balance Due</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {isFinesLoading ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-slate-400">Compiling financial report...</td>
                  </tr>
                ) : finesList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-slate-400">No outstanding fines recorded</td>
                  </tr>
                ) : (
                  finesList.map((fine) => (
                    <tr key={fine.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900 dark:text-slate-100">{fine.memberName}</p>
                        <span className="font-mono text-[11px] text-slate-400">{fine.memberCode}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{fine.bookTitle || 'General Penalty'}</p>
                        <span className="text-[11px] text-slate-400">{fine.reason}</span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        ₹{fine.amount.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-rose-600">
                        ₹{fine.balance.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant="danger">{fine.status}</Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
