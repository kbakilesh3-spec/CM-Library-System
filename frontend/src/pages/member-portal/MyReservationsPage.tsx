import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { memberPortalApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useToast } from '../../components/ui/Toast';
import { BookmarkCheck, Trash2, Clock, CheckCircle2 } from 'lucide-react';

export const MyReservationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: reservations = [], isLoading } = useQuery({
    queryKey: ['member-reservations'],
    queryFn: () => memberPortalApi.getMyReservations(),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => memberPortalApi.cancelReservation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['member-reservations'] });
      queryClient.invalidateQueries({ queryKey: ['member-summary'] });
      showToast('Reservation cancelled');
    },
    onError: (err: any) => {
      showToast('Failed to cancel reservation', 'error');
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          My Reserved Books & Waitlist
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Track your waitlist queue priority and pickup holds when borrowed titles are returned to shelves
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Queue Priority</th>
                <th className="py-3 px-4">Book Title & ISBN</th>
                <th className="py-3 px-4">Reservation Date</th>
                <th className="py-3 px-4">Hold Expiry</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">Loading your reservations...</td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">You have no active reservations.</td>
                </tr>
              ) : (
                reservations.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                      Position #{res.priorityQueueNo}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{res.bookTitle}</p>
                      <span className="font-mono text-[11px] text-slate-400">{res.bookIsbn}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {new Date(res.reservationDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {res.expiryDate ? new Date(res.expiryDate).toLocaleString() : 'Waiting for return'}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={res.status === 'READY_FOR_PICKUP' ? 'success' : 'warning'}>
                        {res.status === 'READY_FOR_PICKUP' ? 'Ready at Circulation Desk' : 'Waitlisted'}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {res.status === 'PENDING' || res.status === 'READY_FOR_PICKUP' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => cancelMutation.mutate(res.id)}
                          isLoading={cancelMutation.isPending}
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" /> Cancel Hold
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-400">—</span>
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
