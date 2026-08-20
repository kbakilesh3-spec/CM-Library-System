import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { acquisitionApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { PurchaseOrder, POStatus, Supplier } from '../../types';
import { ShoppingCart, Plus, CheckCircle2, PackageCheck, FileText, Building2 } from 'lucide-react';

export const PurchaseOrdersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [status, setStatus] = useState<POStatus | ''>('');
  const [page, setPage] = useState(0);

  // New PO Modal State
  const [isNewPoOpen, setIsNewPoOpen] = useState(false);
  const [supplierId, setSupplierId] = useState<number | ''>('');
  const [fundingSource, setFundingSource] = useState('University Annual Grant');
  const [items, setItems] = useState<any[]>([
    { bookTitle: '', isbn: '', quantity: 5, unitPrice: 500 },
  ]);

  const { data, isLoading } = useQuery({
    queryKey: ['purchase-orders', status, page],
    queryFn: () =>
      acquisitionApi.searchOrders({
        status: status ? (status as POStatus) : undefined,
        page,
        size: 10,
      }),
  });

  const { data: suppliers = [] } = useQuery({
    queryKey: ['suppliers-active'],
    queryFn: () => acquisitionApi.getAllSuppliers(),
    enabled: isNewPoOpen,
  });

  const createPoMutation = useMutation({
    mutationFn: (payload: any) => acquisitionApi.createOrder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      showToast('Purchase Order created successfully!');
      setIsNewPoOpen(false);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Failed to create PO', 'error');
    },
  });

  const receivePoMutation = useMutation({
    mutationFn: (id: number) => acquisitionApi.receiveOrder(id),
    onSuccess: (po) => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      showToast(`PO ${po.poNumber} received! New physical copies generated with accession numbers.`);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Failed to receive PO', 'error');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (payload: { id: number; status: POStatus }) =>
      acquisitionApi.updateOrderStatus(payload.id, payload.status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchase-orders'] });
      showToast('PO status updated');
    },
  });

  const handleAddItem = () => {
    setItems((prev) => [...prev, { bookTitle: '', isbn: '', quantity: 5, unitPrice: 500 }]);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handlePoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || items.length === 0) {
      showToast('Please select a supplier and add at least one item', 'error');
      return;
    }
    createPoMutation.mutate({
      supplierId,
      fundingSource,
      items,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Book Acquisitions & Purchase Orders
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Vendor procurement workflow, funding allocation, and automated copy accessioning upon delivery
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setSupplierId('');
            setItems([{ bookTitle: '', isbn: '', quantity: 5, unitPrice: 500 }]);
            setIsNewPoOpen(true);
          }}
        >
          Create Purchase Order
        </Button>
      </div>

      {/* PO Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">PO Number</th>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4">Order Date</th>
                <th className="py-3 px-4">Items Count</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">Loading purchase orders...</td>
                </tr>
              ) : !data || data.content.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">No purchase orders found</td>
                </tr>
              ) : (
                data.content.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                      {po.poNumber}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                      {po.supplierName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {new Date(po.orderDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      {po.items?.length || 0} Titles ({po.items?.reduce((acc, it) => acc + it.quantity, 0) || 0} Copies)
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{po.finalAmount.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          po.status === 'RECEIVED'
                            ? 'success'
                            : po.status === 'APPROVED'
                            ? 'info'
                            : po.status === 'SUBMITTED'
                            ? 'warning'
                            : 'neutral'
                        }
                      >
                        {po.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      {po.status === 'DRAFT' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({ id: po.id, status: 'SUBMITTED' })}
                        >
                          Submit
                        </Button>
                      )}
                      {po.status === 'SUBMITTED' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({ id: po.id, status: 'APPROVED' })}
                        >
                          Approve
                        </Button>
                      )}
                      {po.status === 'APPROVED' && (
                        <Button
                          variant="success"
                          size="sm"
                          leftIcon={<PackageCheck className="w-3.5 h-3.5" />}
                          onClick={() => receivePoMutation.mutate(po.id)}
                          isLoading={receivePoMutation.isPending}
                        >
                          Receive Order & Ingest
                        </Button>
                      )}
                      {po.status === 'RECEIVED' && (
                        <span className="text-[11px] text-emerald-600 font-semibold flex items-center justify-end">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Copies Added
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

      {/* New PO Modal */}
      <Modal
        isOpen={isNewPoOpen}
        onClose={() => setIsNewPoOpen(false)}
        title="Create New Purchase Order"
        maxWidth="3xl"
      >
        <form onSubmit={handlePoSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Vendor / Supplier *
              </label>
              <select
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value ? parseInt(e.target.value) : '')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              >
                <option value="">Select Supplier...</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.companyName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Funding Grant / Budget Line
              </label>
              <input
                type="text"
                value={fundingSource}
                onChange={(e) => setFundingSource(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              />
            </div>
          </div>

          {/* Items Section */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Order Items & Quantity
              </h5>
              <Button variant="outline" size="sm" type="button" onClick={handleAddItem}>
                + Add Title
              </Button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {items.map((item, idx) => (
                <div key={idx} className="flex gap-2 items-center p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <input
                    type="text"
                    required
                    placeholder="Book Title"
                    value={item.bookTitle}
                    onChange={(e) => handleItemChange(idx, 'bookTitle', e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    placeholder="ISBN (Optional)"
                    value={item.isbn}
                    onChange={(e) => handleItemChange(idx, 'isbn', e.target.value)}
                    className="w-32 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                    className="w-16 px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Unit Price"
                    value={item.unitPrice}
                    onChange={(e) => handleItemChange(idx, 'unitPrice', parseFloat(e.target.value) || 0)}
                    className="w-24 px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  />
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1.5 text-rose-500 hover:text-rose-700"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsNewPoOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={createPoMutation.isPending}>
              Generate Purchase Order
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
