import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookCopyApi, entityApi } from '../../api/api';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { BarcodeLabelModal } from '../../components/ui/BarcodeLabelModal';
import { useToast } from '../../components/ui/Toast';
import { Book, BookCopy, BarcodePrintLabel, CopyCondition, CopyStatus } from '../../types';
import { Plus, Barcode, Printer, Layers, Trash2 } from 'lucide-react';

interface CopyManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: Book | null;
}

export const CopyManagementModal: React.FC<CopyManagementModalProps> = ({ isOpen, onClose, book }) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  // Print label modal state
  const [selectedLabel, setSelectedLabel] = useState<BarcodePrintLabel | null>(null);
  const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);

  // Add Copy Form State
  const [isAddingCopy, setIsAddingCopy] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [shelfLocationId, setShelfLocationId] = useState<number | ''>('');
  const [condition, setCondition] = useState<CopyCondition>('NEW');

  const { data: copies = [], isLoading } = useQuery({
    queryKey: ['book-copies', book?.id],
    queryFn: () => (book ? bookCopyApi.getByBookId(book.id) : Promise.resolve([])),
    enabled: !!book && isOpen,
  });

  const { data: shelves = [] } = useQuery({
    queryKey: ['shelves'],
    queryFn: () => entityApi.getShelves(),
    enabled: isOpen,
  });

  const addCopiesMutation = useMutation({
    mutationFn: (data: any) => bookCopyApi.addCopies(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['book-copies', book?.id] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      showToast('Physical copies added successfully!');
      setIsAddingCopy(false);
      setQuantity(1);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Failed to add copies', 'error');
    },
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;
    addCopiesMutation.mutate({
      bookId: book.id,
      quantity,
      condition,
      shelfLocationId: shelfLocationId || undefined,
    });
  };

  const handlePrintLabel = async (copyId: number) => {
    try {
      const label = await bookCopyApi.getBarcodeLabel(copyId);
      setSelectedLabel(label);
      setIsLabelModalOpen(true);
    } catch (e) {
      showToast('Failed to generate label', 'error');
    }
  };

  if (!book) return null;

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title={`Manage Physical Copies - ${book.title}`} maxWidth="2xl">
        <div className="space-y-6">
          {/* Header Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 font-mono">ISBN: {book.isbn}</p>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{book.title}</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Total: <span className="font-bold text-slate-700 dark:text-slate-200">{book.totalCopies}</span> |
                Available: <span className="font-bold text-emerald-600">{book.availableCopies}</span> |
                Issued: <span className="font-bold text-blue-600">{book.issuedCopies}</span>
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsAddingCopy(!isAddingCopy)}
            >
              {isAddingCopy ? 'Cancel' : 'Add Copies'}
            </Button>
          </div>

          {/* Add Copies Form Drawer */}
          {isAddingCopy && (
            <form onSubmit={handleAddSubmit} className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Register New Inventory Copies
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Number of Copies
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Initial Condition
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as CopyCondition)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="NEW">New</option>
                    <option value="GOOD">Good</option>
                    <option value="FAIR">Fair</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Shelf Location
                  </label>
                  <select
                    value={shelfLocationId}
                    onChange={(e) => setShelfLocationId(e.target.value ? parseInt(e.target.value) : '')}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="">Select Shelf/Rack...</option>
                    {shelves.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullLocation || `${s.section} - Floor ${s.floor}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="sm" isLoading={addCopiesMutation.isPending}>
                  Confirm & Generate Barcodes
                </Button>
              </div>
            </form>
          )}

          {/* Copies List */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Accession #</th>
                  <th className="py-2.5 px-3">Barcode</th>
                  <th className="py-2.5 px-3">Shelf</th>
                  <th className="py-2.5 px-3">Condition</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Label</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-slate-400">Loading copies...</td>
                  </tr>
                ) : copies.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-slate-400">No physical copies registered yet</td>
                  </tr>
                ) : (
                  copies.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-slate-100">
                        {c.accessionNumber}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">{c.barcode}</td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        {c.shelfLocationName || 'Unassigned'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">{c.condition}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <Badge variant={c.status === 'AVAILABLE' ? 'success' : c.status === 'ISSUED' ? 'info' : 'warning'} size="sm">
                          {c.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Printer className="w-3.5 h-3.5" />}
                          onClick={() => handlePrintLabel(c.id)}
                        >
                          Print Label
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Modal>

      {/* Barcode Print Modal */}
      <BarcodeLabelModal
        isOpen={isLabelModalOpen}
        onClose={() => setIsLabelModalOpen(false)}
        label={selectedLabel}
      />
    </>
  );
};
