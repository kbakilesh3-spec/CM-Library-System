import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { memberPortalApi } from '../../api/api';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNavigate } from 'react-router-dom';
import {
  BookMarked,
  AlertTriangle,
  CircleDollarSign,
  BookmarkCheck,
  CreditCard,
  Sparkles,
  ArrowRight,
  BookOpen,
  CheckCircle2
} from 'lucide-react';

export const MemberPortalDashboard: React.FC = () => {
  const navigate = useNavigate();

  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['member-summary'],
    queryFn: () => memberPortalApi.getSummary(),
  });

  const { data: myLoans = [], isLoading: isLoansLoading } = useQuery({
    queryKey: ['member-loans'],
    queryFn: () => memberPortalApi.getMyLoans(),
  });

  const { data: recommendations = [], isLoading: isRecsLoading } = useQuery({
    queryKey: ['member-recommendations'],
    queryFn: () => memberPortalApi.getRecommendations(4),
  });

  if (isSummaryLoading || !summary) {
    return <div className="p-8 text-center text-slate-400">Loading student portal...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900 via-slate-900 to-slate-950 p-6 sm:p-8 text-white shadow-xl border border-emerald-900/50">
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="inline-block px-3 py-1 text-[11px] font-extrabold uppercase rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 tracking-wider">
            {summary.membershipType} Account
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {summary.memberName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Member Code: <span className="font-mono font-bold text-white">{summary.memberCode}</span> • Valid Thru: {new Date(summary.expiryDate).toLocaleDateString()}
          </p>

          <div className="pt-3 flex flex-wrap gap-3">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<BookOpen className="w-4 h-4" />}
              onClick={() => navigate('/member/catalog')}
            >
              Browse Catalog
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-white border-slate-700 hover:bg-slate-800"
              leftIcon={<CreditCard className="w-4 h-4" />}
              onClick={() => navigate('/member/my-card')}
            >
              Digital Library Pass
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Borrowed Books"
          value={`${summary.activeLoansCount} / ${summary.maxBooksAllowed}`}
          subtitle="Currently in your possession"
          icon={<BookMarked className="w-6 h-6" />}
          color="blue"
          onClick={() => navigate('/member/my-loans')}
        />

        <StatCard
          title="Overdue Items"
          value={summary.overdueLoansCount}
          subtitle={summary.overdueLoansCount > 0 ? 'Fines accumulating' : 'All loans on time'}
          icon={<AlertTriangle className="w-6 h-6" />}
          color={summary.overdueLoansCount > 0 ? 'rose' : 'emerald'}
          onClick={() => navigate('/member/my-loans')}
        />

        <StatCard
          title="Pending Fines Due"
          value={`₹${summary.pendingFines?.toFixed(2) || '0.00'}`}
          subtitle="Outstanding penalties"
          icon={<CircleDollarSign className="w-6 h-6" />}
          color="amber"
          onClick={() => navigate('/member/my-fines')}
        />

        <StatCard
          title="Active Reservations"
          value={summary.activeReservationsCount}
          subtitle="Waitlisted book holds"
          icon={<BookmarkCheck className="w-6 h-6" />}
          color="purple"
          onClick={() => navigate('/member/my-reservations')}
        />
      </div>

      {/* Current Loans Section */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Currently Borrowed Books</h3>
            <p className="text-xs text-slate-500">Track due dates and renew eligible books</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/member/my-loans')}>
            View All ({myLoans.length}) <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>

        {myLoans.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            You currently have no borrowed books. Visit the catalog to search and reserve books!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myLoans.map((loan) => (
              <div
                key={loan.id}
                className="flex items-start justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50 dark:bg-slate-950/40"
              >
                <div className="space-y-1 max-w-[70%]">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{loan.bookTitle}</h4>
                  <p className="font-mono text-xs text-slate-500">Acc: {loan.accessionNumber}</p>
                  <p className="text-xs text-slate-500">Due: <span className={`font-semibold ${loan.overdue ? 'text-rose-600' : 'text-slate-700 dark:text-slate-300'}`}>{new Date(loan.dueDate).toLocaleDateString()}</span></p>
                </div>
                <div>
                  <Badge variant={loan.overdue ? 'danger' : 'info'} size="sm">
                    {loan.overdue ? `${loan.overdueDays}d Overdue` : 'Active Loan'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI / Smart Recommendations */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="flex items-center space-x-2 mb-4">
          <div className="rounded-lg bg-emerald-100 dark:bg-emerald-950/60 p-1.5 text-emerald-600 dark:text-emerald-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Recommended for Your Discipline</h3>
            <p className="text-xs text-slate-500">Personalized catalog suggestions based on your department</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendations.map((book) => (
            <div
              key={book.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-950/40 hover:shadow-md transition-all"
            >
              <div>
                <div className="h-32 w-full rounded-lg bg-slate-200 dark:bg-slate-800 mb-3 overflow-hidden">
                  {book.coverImage ? (
                    <img src={book.coverImage} alt={book.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400"><BookOpen className="w-8 h-8" /></div>
                  )}
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 line-clamp-2">{book.title}</h4>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{book.authors?.map((a) => a.name).join(', ') || 'Unknown'}</p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className={`text-[10px] font-bold ${book.availableCopies > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {book.availableCopies > 0 ? `${book.availableCopies} In Stock` : 'Reserved'}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/member/catalog')}
                >
                  View
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
