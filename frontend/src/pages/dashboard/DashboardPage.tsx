import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../../api/api';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle,
  Repeat,
  AlertTriangle,
  Users,
  CircleDollarSign,
  BookmarkCheck,
  Building2,
  TrendingUp,
  ArrowRight,
  PlusCircle,
  QrCode,
  Download
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardApi.getStats,
    refetchInterval: 30000, // Refresh every 30s
  });

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#6366f1'];

  if (isLoading || !stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Library Analytics & Control Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time circulation metrics, inventory status, and financial summaries
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            leftIcon={<Repeat className="w-4 h-4" />}
            onClick={() => navigate('/circulation')}
          >
            Circulation Desk
          </Button>
          <Button
            variant="outline"
            leftIcon={<PlusCircle className="w-4 h-4" />}
            onClick={() => navigate('/books')}
          >
            Catalog Book
          </Button>
        </div>
      </div>

      {/* KPI StatCards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Total Book Titles & Copies"
          value={stats.totalBooks}
          subtitle={`${stats.availableBooks} Available on shelves`}
          icon={<BookOpen className="w-6 h-6" />}
          color="emerald"
          onClick={() => navigate('/books')}
        />

        <StatCard
          title="Active Borrowed Loans"
          value={stats.issuedBooks}
          subtitle="Currently checked out"
          icon={<Repeat className="w-6 h-6" />}
          color="blue"
          onClick={() => navigate('/transactions')}
        />

        <StatCard
          title="Overdue Books"
          value={stats.overdueBooks}
          subtitle="Late returns accumulating fines"
          icon={<AlertTriangle className="w-6 h-6" />}
          color="rose"
          onClick={() => navigate('/reports')}
        />

        <StatCard
          title="Registered Members"
          value={stats.totalMembers}
          subtitle={`${stats.activeMembers} Active accounts`}
          icon={<Users className="w-6 h-6" />}
          color="purple"
          onClick={() => navigate('/members')}
        />

        <StatCard
          title="Outstanding Fines"
          value={`₹${stats.pendingFines.toFixed(2)}`}
          subtitle="Pending collection"
          icon={<CircleDollarSign className="w-6 h-6" />}
          color="amber"
          onClick={() => navigate('/fines')}
        />

        <StatCard
          title="Collected Fines"
          value={`₹${stats.collectedFines.toFixed(2)}`}
          subtitle="Total revenue collected"
          icon={<CheckCircle className="w-6 h-6" />}
          color="emerald"
          onClick={() => navigate('/fines')}
        />

        <StatCard
          title="Reservations in Queue"
          value={stats.totalReservations}
          subtitle="Waitlisted patron holds"
          icon={<BookmarkCheck className="w-6 h-6" />}
          color="indigo"
          onClick={() => navigate('/reservations')}
        />

        <StatCard
          title="Library Branches"
          value={stats.totalBranches}
          subtitle="Active campus locations"
          icon={<Building2 className="w-6 h-6" />}
          color="blue"
          onClick={() => navigate('/shelves')}
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Circulation Trend Chart (Area Chart) */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Circulation Activity</h3>
              <p className="text-xs text-slate-500">Monthly book checkouts vs returns</p>
            </div>
            <div className="flex items-center space-x-4 text-xs">
              <span className="flex items-center text-slate-600 dark:text-slate-300">
                <span className="h-3 w-3 rounded-full bg-emerald-500 mr-1.5" /> Issues
              </span>
              <span className="flex items-center text-slate-600 dark:text-slate-300">
                <span className="h-3 w-3 rounded-full bg-blue-500 mr-1.5" /> Returns
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.monthlyCirculation} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIssue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorReturn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorIssue)" name="Issues" />
                <Area type="monotone" dataKey="secondaryValue" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorReturn)" name="Returns" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown (Pie Chart) */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Category Breakdown</h3>
            <p className="text-xs text-slate-500">Distribution across disciplines</p>
          </div>

          <div className="h-64 w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.categoryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.categoryDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-100 dark:border-slate-800">
            {stats.categoryDistribution.slice(0, 4).map((c, i) => (
              <div key={i} className="flex items-center space-x-1.5 truncate">
                <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-slate-600 dark:text-slate-400 truncate">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Borrowed Books Table & Fine Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Most Borrowed Books Table */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Most Popular / Trending Books</h3>
              <p className="text-xs text-slate-500">Highest circulation titles this semester</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/books')}>
              View Catalog <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Title & ISBN</th>
                  <th className="py-2.5 px-3">Circulation</th>
                  <th className="py-2.5 px-3">Available</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {stats.mostBorrowedBooks.map((b, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-xs">{b.title}</p>
                      <span className="font-mono text-[10px] text-slate-400">{b.isbn}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{b.borrowCount} Loans</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full font-semibold text-[10px] ${
                        b.available > 0
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}>
                        {b.available > 0 ? `${b.available} In Stock` : 'All Checked Out'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Monthly Fine Collection Trend (Bar Chart) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Fine Revenue Collections</h3>
            <p className="text-xs text-slate-500">Total fines collected per month in ₹</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.fineCollectionTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  formatter={(val: any) => [`₹${val}`, 'Collected']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="value" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
