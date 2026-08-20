import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookApi, entityApi, memberPortalApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useToast } from '../../components/ui/Toast';
import { Book } from '../../types';
import { Search, BookOpen, BookmarkCheck, CheckCircle2, Layers } from 'lucide-react';

export const BrowseCatalogPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [page, setPage] = useState(0);

  const { data: booksData, isLoading } = useQuery({
    queryKey: ['portal-books', search, categoryId, page],
    queryFn: () =>
      bookApi.search({
        search: search || undefined,
        categoryId: categoryId || undefined,
        page,
        size: 12,
      }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories-active'],
    queryFn: () => entityApi.getActiveCategories(),
  });

  const reserveMutation = useMutation({
    mutationFn: (bookId: number) => memberPortalApi.reserve(bookId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['member-reservations'] });
      queryClient.invalidateQueries({ queryKey: ['member-summary'] });
      showToast(`Book reserved! You are #${res.priorityQueueNo} in queue.`);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Reservation failed. Check account status or existing holds.', 'error');
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          Browse Library Catalog
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Search thousands of academic and research titles, verify real-time shelf copies, and place online holds
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Search by book title, author, ISBN, subject..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value ? parseInt(e.target.value) : '');
            setPage(0);
          }}
          className="w-full sm:w-60 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
        >
          <option value="">All Categories & Disciplines</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          [...Array(8)].map((_, i) => (
            <div key={i} className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))
        ) : !booksData || booksData.content.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400">
            No matching books found.
          </div>
        ) : (
          booksData.content.map((book) => (
            <div
              key={book.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-all"
            >
              <div>
                <div className="relative mb-3 h-44 w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600" />
                  )}
                  <span className="absolute top-2 right-2 rounded-lg bg-slate-950/80 px-2 py-1 text-[10px] font-mono font-bold text-white backdrop-blur-sm">
                    {book.categoryName || 'General'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2" title={book.title}>
                  {book.title}
                </h3>
                <p className="text-xs text-slate-500 truncate mt-1">
                  By {book.authors?.map((a) => a.name).join(', ') || 'Unknown'}
                </p>
                <p className="text-[11px] font-mono text-slate-400 mt-0.5">{book.isbn}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Status</span>
                  <span className={`font-bold ${book.availableCopies > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {book.availableCopies > 0 ? `${book.availableCopies} Available on Shelf` : 'All Borrowed'}
                  </span>
                </div>

                <Button
                  variant={book.availableCopies > 0 ? 'primary' : 'outline'}
                  size="sm"
                  className="w-full"
                  leftIcon={<BookmarkCheck className="w-4 h-4" />}
                  onClick={() => reserveMutation.mutate(book.id)}
                  isLoading={reserveMutation.isPending}
                >
                  {book.availableCopies > 0 ? 'Reserve for Pickup' : 'Join Waitlist Queue'}
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {booksData && booksData.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
          <span>Page {booksData.pageNumber + 1} of {booksData.totalPages}</span>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={booksData.first}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={booksData.last}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
