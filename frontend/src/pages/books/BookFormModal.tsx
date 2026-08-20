import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookApi, entityApi } from '../../api/api';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { Book } from '../../types';

interface BookFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookToEdit?: Book | null;
}

export const BookFormModal: React.FC<BookFormModalProps> = ({ isOpen, onClose, bookToEdit }) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [isbn, setIsbn] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [publisherId, setPublisherId] = useState<number | ''>('');
  const [authorIds, setAuthorIds] = useState<number[]>([]);
  const [publicationYear, setPublicationYear] = useState<number>(new Date().getFullYear());
  const [edition, setEdition] = useState('');
  const [language, setLanguage] = useState('English');
  const [pages, setPages] = useState<number>(300);
  const [price, setPrice] = useState<number>(499);
  const [coverImage, setCoverImage] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [initialCopies, setInitialCopies] = useState<number>(3);

  const isEdit = !!bookToEdit;

  // Load Categories, Publishers, Authors
  const { data: categories = [] } = useQuery({
    queryKey: ['categories-active'],
    queryFn: () => entityApi.getActiveCategories(),
    enabled: isOpen,
  });

  const { data: publishers = [] } = useQuery({
    queryKey: ['publishers-all'],
    queryFn: () => entityApi.getAllPublishers(),
    enabled: isOpen,
  });

  const { data: authors = [] } = useQuery({
    queryKey: ['authors-all'],
    queryFn: () => entityApi.getAllAuthors(),
    enabled: isOpen,
  });

  useEffect(() => {
    if (bookToEdit) {
      setTitle(bookToEdit.title);
      setSubtitle(bookToEdit.subtitle || '');
      setIsbn(bookToEdit.isbn);
      setCategoryId(bookToEdit.categoryId || '');
      setPublisherId(bookToEdit.publisherId || '');
      setAuthorIds(bookToEdit.authors?.map((a) => a.id) || []);
      setPublicationYear(bookToEdit.publicationYear || new Date().getFullYear());
      setEdition(bookToEdit.edition || '');
      setLanguage(bookToEdit.language || 'English');
      setPages(bookToEdit.pages || 300);
      setPrice(bookToEdit.price || 499);
      setCoverImage(bookToEdit.coverImage || '');
      setSubject(bookToEdit.subject || '');
      setDescription(bookToEdit.description || '');
    } else {
      setTitle('');
      setSubtitle('');
      setIsbn('');
      setCategoryId('');
      setPublisherId('');
      setAuthorIds([]);
      setPublicationYear(new Date().getFullYear());
      setEdition('');
      setLanguage('English');
      setPages(300);
      setPrice(499);
      setCoverImage('');
      setSubject('');
      setDescription('');
      setInitialCopies(3);
    }
  }, [bookToEdit, isOpen]);

  const saveMutation = useMutation({
    mutationFn: (data: any) =>
      isEdit && bookToEdit ? bookApi.update(bookToEdit.id, data) : bookApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      showToast(isEdit ? 'Book updated successfully!' : 'Book cataloged successfully!');
      onClose();
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Failed to save book', 'error');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      isbn: isbn.trim(),
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      publisherId: publisherId || undefined,
      publicationYear,
      edition: edition || undefined,
      language,
      categoryId: categoryId || undefined,
      subject: subject || undefined,
      description: description || undefined,
      pages,
      price,
      coverImage: coverImage || undefined,
      authorIds,
      initialCopies: !isEdit ? initialCopies : undefined,
    });
  };

  const handleAuthorToggle = (id: number) => {
    setAuthorIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Book Title' : 'Catalog New Book'} maxWidth="3xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Book Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Design Patterns: Elements of Reusable Object-Oriented Software"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              ISBN-10 / ISBN-13 *
            </label>
            <input
              type="text"
              required
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              placeholder="978-0201633610"
              className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Category / Discipline
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value ? parseInt(e.target.value) : '')}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Select Category...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Publisher
            </label>
            <select
              value={publisherId}
              onChange={(e) => setPublisherId(e.target.value ? parseInt(e.target.value) : '')}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Select Publisher...</option>
              {publishers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Publication Year
            </label>
            <input
              type="number"
              value={publicationYear}
              onChange={(e) => setPublicationYear(parseInt(e.target.value))}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Pages
            </label>
            <input
              type="number"
              value={pages}
              onChange={(e) => setPages(parseInt(e.target.value))}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Price (₹)
            </label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(parseFloat(e.target.value))}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Cover Image URL
            </label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          {!isEdit && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Initial Physical Copies to Generate
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={initialCopies}
                onChange={(e) => setInitialCopies(parseInt(e.target.value) || 1)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          )}

          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Authors
            </label>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              {authors.map((a) => (
                <button
                  type="button"
                  key={a.id}
                  onClick={() => handleAuthorToggle(a.id)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium border transition-colors ${
                    authorIds.includes(a.id)
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {a.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" isLoading={saveMutation.isPending}>
            {isEdit ? 'Save Changes' : 'Catalog Book & Generate Barcodes'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
