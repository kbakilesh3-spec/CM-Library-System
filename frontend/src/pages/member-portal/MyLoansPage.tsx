import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { memberPortalApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useToast } from '../../components/ui/Toast';
import { BookMarked, RefreshCw, AlertTriangle, Clock } from 'lucide-react';

export const MyLoansPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: myLoans = [], isLoading } = useQuery({
    queryKey: ['member-loans'],
    queryFn: () => memberPortalApi.getMyLoans(),
  });

  const renewMutation = useMutation({
    mutationFn: (txNumber: string) => memberPortalApi.renewLoan(txNumber),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['member-loans'] });
      queryClient.invalidateQueries({ queryKey: ['member-summary'] });
      showToast(`Book renewed successfully! New due date is ${new Date(res.newDueDate).toLocaleDateString()}`);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Renewal not permitted (Max renewals reached or book is reserved by another patron)', 'error');
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          My Borrowed Books & Active Loans
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review current checked-out items, countdown to return deadlines, and perform 1-click self-service renewals
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Transaction #</th>
                <th className="py-3 px-4">Book Title & ISBN</th>
                <th className="py-3 px-4">Accession Code</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Renewals</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Self-Service Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400">Loading your loans...</td>
                </tr>
              ) : myLoans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400">You currently have no active book loans.</td>
                </tr>
              ) : (
                myLoans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                      {loan.transactionNumber}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{loan.bookTitle}</p>
                      <span className="font-mono text-[11px] text-slate-400">{loan.bookIsbn}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">
                      {loan.accessionNumber}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {new Date(loan.issueDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`font-semibold ${loan.overdue ? 'text-rose-600 flex items-center' : 'text-slate-700 dark:text-slate-300'}`}>
                        {loan.overdue && <AlertTriangle className="w-3.5 h-3.5 mr-1" />}
                        {new Date(loan.dueDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">
                      {loan.renewalCount} / {loan.maxRenewals}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={loan.overdue ? 'danger' : 'info'}>
                        {loan.overdue ? `${loan.overdueDays}d OVERDUE` : 'ACTIVE LOAN'}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {loan.renewalCount < loan.maxRenewals && !loan.overdue ? (
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                          onClick={() => renewMutation.mutate(loan.transactionNumber)}
                          isLoading={renewMutation.isPending}
                        >
                          Renew (+14d)
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          {loan.overdue ? 'Return required' : 'Max renewals reached'}
                        </span>
                      )}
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
