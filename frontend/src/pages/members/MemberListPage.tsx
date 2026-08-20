import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { memberApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { MemberFormModal } from './MemberFormModal';
import { MembershipCardModal } from '../../components/ui/MembershipCardModal';
import { useToast } from '../../components/ui/Toast';
import { Member, MembershipCard, MemberType, MemberStatus } from '../../types';
import { Users, Search, Plus, CreditCard, RefreshCw, Edit2, ShieldCheck, Mail, Phone, Calendar } from 'lucide-react';

export const MemberListPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [type, setType] = useState<MemberType | ''>('');
  const [status, setStatus] = useState<MemberStatus | ''>('');
  const [page, setPage] = useState(0);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedMemberToEdit, setSelectedMemberToEdit] = useState<Member | null>(null);

  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [cardData, setCardData] = useState<MembershipCard | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['members', search, type, status, page],
    queryFn: () =>
      memberApi.search({
        search: search || undefined,
        type: type || undefined,
        status: status || undefined,
        page,
        size: 10,
      }),
  });

  const renewMutation = useMutation({
    mutationFn: (id: number) => memberApi.renew(id, 12),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      showToast('Membership renewed for 12 months!');
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Renewal failed', 'error');
    },
  });

  const handleOpenCard = async (memberId: number) => {
    try {
      const card = await memberApi.getCard(memberId);
      setCardData(card);
      setIsCardModalOpen(true);
    } catch (e) {
      showToast('Failed to generate membership card', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Member Management & Profiles
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Registered students, faculty, researchers, borrowing limits, and printable library passes
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setSelectedMemberToEdit(null);
            setIsFormOpen(true);
          }}
        >
          Register Member
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Search member code, name, department..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value as any);
              setPage(0);
            }}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            <option value="">All Categories</option>
            <option value="STUDENT">Students</option>
            <option value="FACULTY">Faculty</option>
            <option value="RESEARCHER">Researchers</option>
            <option value="STAFF">Staff</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as any);
              setPage(0);
            }}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>
      </div>

      {/* Member Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Member Info</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Department & Course</th>
                <th className="py-3 px-4">Active Loans</th>
                <th className="py-3 px-4">Fines Due</th>
                <th className="py-3 px-4">Valid Until</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400">Loading directory...</td>
                </tr>
              ) : !data || data.content.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400">No members found</td>
                </tr>
              ) : (
                data.content.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900 dark:text-slate-100">{m.fullName}</p>
                      <p className="font-mono text-[11px] text-slate-400">{m.memberCode}</p>
                      <p className="text-[11px] text-slate-500">{m.email}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={m.membershipType === 'FACULTY' ? 'purple' : 'info'} size="sm">
                        {m.membershipType}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      <p className="font-medium">{m.department || '—'}</p>
                      <span className="text-[11px] text-slate-400">{m.course || ''}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {m.activeLoansCount || 0} / {m.maxBooksAllowed}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`font-semibold ${(m.totalFinesPending || 0) > 0 ? 'text-rose-600' : 'text-slate-500'}`}>
                        ₹{(m.totalFinesPending || 0).toFixed(2)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                      {new Date(m.expiryDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={m.status === 'ACTIVE' ? 'success' : 'danger'}>
                        {m.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<CreditCard className="w-3.5 h-3.5" />}
                        onClick={() => handleOpenCard(m.id)}
                      >
                        ID Card
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                        onClick={() => renewMutation.mutate(m.id)}
                        isLoading={renewMutation.isPending}
                        title="Extend 1 Year"
                      >
                        Renew
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedMemberToEdit(m);
                          setIsFormOpen(true);
                        }}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
            <span>Page {data.pageNumber + 1} of {data.totalPages}</span>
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

      {/* Member Form Modal */}
      <MemberFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        memberToEdit={selectedMemberToEdit}
      />

      {/* Digital ID Card Modal */}
      <MembershipCardModal
        isOpen={isCardModalOpen}
        onClose={() => setIsCardModalOpen(false)}
        card={cardData}
      />
    </div>
  );
};
