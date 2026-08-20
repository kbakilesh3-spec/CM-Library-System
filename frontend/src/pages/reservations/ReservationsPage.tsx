import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reservationApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { useToast } from '../../components/ui/Toast';
import { Reservation } from '../../types';
import { BookmarkCheck, Search, Trash2, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export const ReservationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [reservationToCancel, setReservationToCancel] = useState<Reservation | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['reservations', search, status, page],
    queryFn: () =>
      reservationApi.search({
        search: search || undefined,
        status: status || undefined,
        page,
        size: 10,
      }),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => reservationApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      showToast('Reservation cancelled');
      setIsCancelModalOpen(false);
    },
    onError: (err: any) => {
      showToast('Failed to cancel reservation', 'error');
    },
  });

  const getStatusBadge = (resStatus: string) => {
    switch (resStatus) {
      case 'PENDING':
        return <Badge variant="warning">WAITLISTED</Badge>;
      case 'READY_FOR_PICKUP':
        return <Badge variant="success">READY FOR PICKUP (HOLD 48H)</Badge>;
      case 'FULFILLED':
        return <Badge variant="info">FULFILLED</Badge>;
      case 'EXPIRED':
        return <Badge variant="danger">EXPIRED</Badge>;
      case 'CANCELLED':
        return <Badge variant="neutral">CANCELLED</Badge>;
      default:
        return <Badge variant="neutral">{resStatus}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Book Reservations Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Automated waitlist queue and 48-hour reservation holds for returned books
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
            placeholder="Search book title, member, ISBN..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
          className="w-full sm:w-48 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
        >
          <option value="">All Reservations</option>
          <option value="PENDING">Waitlisted (Pending)</option>
          <option value="READY_FOR_PICKUP">Ready for Pickup</option>
          <option value="FULFILLED">Fulfilled</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Priority #</th>
                <th className="py-3 px-4">Book Title & ISBN</th>
                <th className="py-3 px-4">Member Name & Code</th>
                <th className="py-3 px-4">Reservation Date</th>
                <th className="py-3 px-4">Allocated Copy</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">Loading reservations...</td>
                </tr>
              ) : !data || data.content.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">No reservations found</td>
                </tr>
              ) : (
                data.content.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                      #{res.priorityQueueNo}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{res.bookTitle}</p>
                      <span className="font-mono text-[11px] text-slate-400">{res.bookIsbn}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{res.memberName}</p>
                      <span className="font-mono text-[11px] text-slate-400">{res.memberCode}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {new Date(res.reservationDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">
                      {res.allocatedCopyAccession || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(res.status)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {res.status === 'PENDING' || res.status === 'READY_FOR_PICKUP' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => {
                            setReservationToCancel(res);
                            setIsCancelModalOpen(true);
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" /> Cancel
                        </Button>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cancel Modal */}
      <ConfirmModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={() => reservationToCancel && cancelMutation.mutate(reservationToCancel.id)}
        title="Cancel Reservation"
        message={`Are you sure you want to cancel the reservation for '${reservationToCancel?.bookTitle}'?`}
        confirmText="Cancel Reservation"
        isLoading={cancelMutation.isPending}
      />
    </div>
  );
};
