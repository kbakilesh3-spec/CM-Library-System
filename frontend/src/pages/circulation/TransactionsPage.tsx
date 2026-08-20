import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { circulationApi } from '../../api/api';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { TransactionStatus } from '../../types';
import { Search, Filter, History, Clock, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const TransactionsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TransactionStatus | ''>('');
  const [page, setPage] = useState(0);
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', search, status, page],
    queryFn: () =>
      circulationApi.searchTransactions({
        search: search || undefined,
        status: status ? (status as TransactionStatus) : undefined,
        page,
        size: 10,
      }),
  });

  const getStatusBadge = (txStatus: TransactionStatus, isOverdue: boolean) => {
    if (isOverdue && txStatus === 'ISSUED') {
      return <Badge variant="danger">OVERDUE</Badge>;
    }
    switch (txStatus) {
      case 'ISSUED':
        return <Badge variant="info">ISSUED (ACTIVE)</Badge>;
      case 'RETURNED':
        return <Badge variant="success">RETURNED</Badge>;
      case 'OVERDUE':
        return <Badge variant="danger">OVERDUE</Badge>;
      case 'LOST':
        return <Badge variant="neutral">LOST</Badge>;
      case 'DAMAGED':
        return <Badge variant="warning">DAMAGED</Badge>;
      default:
        return <Badge variant="neutral">{txStatus}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Circulation Loan Transactions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete historical audit trail of all library checkouts, returns, and overdue states
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<History className="w-4 h-4" />}
          onClick={() => navigate('/circulation')}
        >
          New Circulation Action
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Search transaction #, member, accession, title..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as any);
              setPage(0);
            }}
            className="w-full sm:w-48 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">All Statuses</option>
            <option value="ISSUED">Active Loans</option>
            <option value="OVERDUE">Overdue Loans</option>
            <option value="RETURNED">Returned Loans</option>
            <option value="LOST">Lost Records</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Transaction #</th>
                <th className="py-3 px-4">Member Info</th>
                <th className="py-3 px-4">Book Title & Accession</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Renewals</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">Loading transactions...</td>
                </tr>
              ) : !data || data.content.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">No circulation records found</td>
                </tr>
              ) : (
                data.content.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                      {tx.transactionNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{tx.memberName}</p>
                      <span className="font-mono text-[11px] text-slate-400">{tx.memberCode}</span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{tx.bookTitle}</p>
                      <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                        <span className="font-mono">{tx.accessionNumber}</span>
                        <span>•</span>
                        <span>{tx.shelfLocation || 'Main Stack'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {new Date(tx.issueDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`font-semibold ${tx.overdue ? 'text-rose-600 dark:text-rose-400 flex items-center' : 'text-slate-700 dark:text-slate-300'}`}>
                        {tx.overdue && <AlertTriangle className="w-3.5 h-3.5 mr-1" />}
                        {new Date(tx.dueDate).toLocaleDateString()}
                      </span>
                      {tx.overdue && tx.overdueDays !== undefined && (
                        <p className="text-[10px] text-rose-500 font-bold">{tx.overdueDays} days late (Fine: ₹{tx.estimatedFine?.toFixed(2)})</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(tx.status, tx.overdue)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono">
                      {tx.renewalCount} / {tx.maxRenewals}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            <span className="text-slate-500">
              Showing page {data.pageNumber + 1} of {data.totalPages} ({data.totalElements} items)
            </span>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                disabled={data.first}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={data.last}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
