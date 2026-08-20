import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookApi, entityApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { BookFormModal } from './BookFormModal';
import { CopyManagementModal } from './CopyManagementModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { useToast } from '../../components/ui/Toast';
import { Book } from '../../types';
import {
  BookOpen,
  Search,
  Plus,
  Copy,
  Edit2,
  Trash2,
  Download,
  Upload,
  LayoutGrid,
  List,
  Filter,
  CheckCircle,
  XCircle,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const BookCatalogPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [page, setPage] = useState(0);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedBookToEdit, setSelectedBookToEdit] = useState<Book | null>(null);

  const [isCopiesOpen, setIsCopiesOpen] = useState(false);
  const [selectedBookForCopies, setSelectedBookForCopies] = useState<Book | null>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);

  // Queries
  const { data: booksData, isLoading } = useQuery({
    queryKey: ['books', search, categoryId, availableOnly, page],
    queryFn: () =>
      bookApi.search({
        search: search || undefined,
        categoryId: categoryId || undefined,
        availableOnly: availableOnly || undefined,
        page,
        size: 12,
      }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories-active'],
    queryFn: () => entityApi.getActiveCategories(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => bookApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      showToast('Book removed from catalog');
      setIsDeleteOpen(false);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Failed to delete book', 'error');
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const count = await bookApi.importCsv(file);
      showToast(`Imported ${count} books from CSV!`);
      queryClient.invalidateQueries({ queryKey: ['books'] });
    } catch (err: any) {
      showToast('CSV import failed. Please check format.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Book Title Catalog & Inventory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse, search, and manage book metadata, copies, barcodes, and shelves
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* CSV Import */}
          <label className="cursor-pointer">
            <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} />
            <span className="inline-flex items-center justify-center font-medium rounded-lg text-xs gap-1.5 px-3 py-2 border border-slate-300 dark:border-slate-700 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200">
              <Upload className="w-3.5 h-3.5 mr-1" /> Import CSV
            </span>
          </label>

          {/* Excel Export */}
          <a
            href={bookApi.exportExcelUrl()}
            download
            className="inline-flex items-center justify-center font-medium rounded-lg text-xs gap-1.5 px-3 py-2 border border-slate-300 dark:border-slate-700 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            <Download className="w-3.5 h-3.5 mr-1" /> Export Excel
          </a>

          <Button
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setSelectedBookToEdit(null);
              setIsFormOpen(true);
            }}
          >
            Catalog Book
          </Button>
        </div>
      </div>

      {/* Filter and View Mode Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto flex-1">
          {/* Search Box */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              placeholder="Search title, ISBN, author..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value ? parseInt(e.target.value) : '');
              setPage(0);
            }}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Available Only Filter */}
          <label className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer self-center">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => {
                setAvailableOnly(e.target.checked);
                setPage(0);
              }}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>Available on shelf</span>
          </label>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center space-x-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg transition-colors ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-sm'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-lg transition-colors ${
              viewMode === 'table'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-sm'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading ? (
            [...Array(8)].map((_, i) => (
              <div key={i} className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
            ))
          ) : !booksData || booksData.content.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400">
              No books matched your criteria.
            </div>
          ) : (
            booksData.content.map((book) => (
              <div
                key={book.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-all"
              >
                <div>
                  {/* Book Cover / Placeholder */}
                  <div className="relative mb-4 h-44 w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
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
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                    By {book.authors?.map((a) => a.name).join(', ') || 'Unknown'}
                  </p>
                  <p className="mt-0.5 text-[11px] font-mono text-slate-400">{book.isbn}</p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  {/* Copies availability bar */}
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="text-slate-500">Availability</span>
                    <span className={`font-bold ${book.availableCopies > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {book.availableCopies} / {book.totalCopies} Available
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Copy className="w-3.5 h-3.5" />}
                      onClick={() => {
                        setSelectedBookForCopies(book);
                        setIsCopiesOpen(true);
                      }}
                    >
                      Copies
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                      onClick={() => {
                        setSelectedBookToEdit(book);
                        setIsFormOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      onClick={() => {
                        setBookToDelete(book);
                        setIsDeleteOpen(true);
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">Title & ISBN</th>
                  <th className="py-3 px-4">Authors</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Publisher</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-400">Loading catalog...</td>
                  </tr>
                ) : !booksData || booksData.content.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-400">No books found</td>
                  </tr>
                ) : (
                  booksData.content.map((book) => (
                    <tr key={book.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100 max-w-xs">
                        <p className="truncate">{book.title}</p>
                        <span className="font-mono text-[11px] text-slate-400">{book.isbn}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {book.authors?.map((a) => a.name).join(', ') || '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant="neutral" size="sm">{book.categoryName || 'General'}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {book.publisherName || '—'}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        ₹{book.price?.toFixed(2) || '0.00'}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={book.availableCopies > 0 ? 'success' : 'danger'}>
                          {book.availableCopies} / {book.totalCopies} Available
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedBookForCopies(book);
                            setIsCopiesOpen(true);
                          }}
                        >
                          Copies ({book.totalCopies})
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedBookToEdit(book);
                            setIsFormOpen(true);
                          }}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => {
                            setBookToDelete(book);
                            setIsDeleteOpen(true);
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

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

      {/* Book Form Modal (Create / Edit) */}
      <BookFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        bookToEdit={selectedBookToEdit}
      />

      {/* Copy Management Modal */}
      <CopyManagementModal
        isOpen={isCopiesOpen}
        onClose={() => setIsCopiesOpen(false)}
        book={selectedBookForCopies}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => bookToDelete && deleteMutation.mutate(bookToDelete.id)}
        title="Remove Book Title"
        message={`Are you sure you want to remove '${bookToDelete?.title}' from the active catalog? Active loans will remain archived.`}
        confirmText="Delete Book"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
