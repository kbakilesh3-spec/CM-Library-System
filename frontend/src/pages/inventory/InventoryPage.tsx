import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryApi, entityApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { InventoryAudit } from '../../types';
import { ClipboardCheck, Plus, Barcode, CheckCircle2, AlertTriangle, Play, Check } from 'lucide-react';

export const InventoryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [page, setPage] = useState(0);

  // New Audit Modal
  const [isNewAuditOpen, setIsNewAuditOpen] = useState(false);
  const [branchId, setBranchId] = useState<number | ''>('');
  const [auditNotes, setAuditNotes] = useState('Annual Physical Stock Audit');

  // Active Scanning Session Modal
  const [activeAudit, setActiveAudit] = useState<InventoryAudit | null>(null);
  const [scannedBarcode, setScannedBarcode] = useState('');
  const scanInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['inventory-audits', page],
    queryFn: () => inventoryApi.searchAudits({ page, size: 10 }),
  });

  const { data: branches = [] } = useQuery({
    queryKey: ['branches'],
    queryFn: () => entityApi.getBranches(),
    enabled: isNewAuditOpen,
  });

  const startAuditMutation = useMutation({
    mutationFn: (payload: any) => inventoryApi.startAudit(payload),
    onSuccess: (audit) => {
      queryClient.invalidateQueries({ queryKey: ['inventory-audits'] });
      showToast(`Audit session #${audit.auditCode} initiated!`);
      setIsNewAuditOpen(false);
      setActiveAudit(audit);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Failed to start audit', 'error');
    },
  });

  const recordScanMutation = useMutation({
    mutationFn: (payload: { id: number; barcode: string }) =>
      inventoryApi.recordScan(payload.id, payload.barcode),
    onSuccess: (updatedAudit) => {
      setActiveAudit(updatedAudit);
      queryClient.invalidateQueries({ queryKey: ['inventory-audits'] });
      setScannedBarcode('');
      scanInputRef.current?.focus();
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Scan error', 'error');
    },
  });

  const completeAuditMutation = useMutation({
    mutationFn: (id: number) => inventoryApi.completeAudit(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-audits'] });
      showToast('Stock audit finalized and completed!');
      setActiveAudit(null);
    },
  });

  const handleStartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchId) {
      showToast('Please select branch to audit', 'error');
      return;
    }
    startAuditMutation.mutate({
      branchId,
      notes: auditNotes,
    });
  };

  const handleBarcodeScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAudit || !scannedBarcode.trim()) return;
    recordScanMutation.mutate({
      id: activeAudit.id,
      barcode: scannedBarcode.trim(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Physical Stock Verification & Audit
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Conduct live barcode shelf scans, reconcile physical inventory, and identify missing or displaced copies
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setBranchId('');
            setIsNewAuditOpen(true);
          }}
        >
          Start Stock Audit
        </Button>
      </div>

      {/* Audits Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Audit Code</th>
                <th className="py-3 px-4">Branch</th>
                <th className="py-3 px-4">Started By</th>
                <th className="py-3 px-4">Scanned Copies</th>
                <th className="py-3 px-4">Matched On Shelf</th>
                <th className="py-3 px-4">Missing / Damaged</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400">Loading audit records...</td>
                </tr>
              ) : !data || data.content.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-slate-400">No stock audits conducted yet</td>
                </tr>
              ) : (
                data.content.map((audit) => (
                  <tr key={audit.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                      {audit.auditCode}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                      {audit.branchName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {audit.initiatedByUserName}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                      {audit.totalScanned}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-600">
                      {audit.matchedCount}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`font-semibold ${audit.missingCount > 0 ? 'text-rose-600' : 'text-slate-500'}`}>
                        {audit.missingCount} missing
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={audit.status === 'COMPLETED' ? 'success' : 'warning'}>
                        {audit.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {audit.status === 'IN_PROGRESS' ? (
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Barcode className="w-3.5 h-3.5" />}
                          onClick={() => setActiveAudit(audit)}
                        >
                          Continue Scanning
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Completed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Start Audit Modal */}
      <Modal
        isOpen={isNewAuditOpen}
        onClose={() => setIsNewAuditOpen(false)}
        title="Initiate Stock Verification Session"
        maxWidth="md"
      >
        <form onSubmit={handleStartSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Select Branch Location *
            </label>
            <select
              required
              value={branchId}
              onChange={(e) => setBranchId(e.target.value ? parseInt(e.target.value) : '')}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            >
              <option value="">Select Branch...</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Audit Notes / Purpose
            </label>
            <input
              type="text"
              value={auditNotes}
              onChange={(e) => setAuditNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsNewAuditOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={startAuditMutation.isPending}>
              Start Audit Session
            </Button>
          </div>
        </form>
      </Modal>

      {/* Live Scan Session Modal */}
      {activeAudit && (
        <Modal
          isOpen={!!activeAudit}
          onClose={() => setActiveAudit(null)}
          title={`Active Stock Audit Scanner - ${activeAudit.auditCode}`}
          maxWidth="lg"
        >
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Scanned</span>
                <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{activeAudit.totalScanned}</p>
              </div>
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 p-3">
                <span className="text-[10px] uppercase font-bold text-emerald-600">Matched on Shelf</span>
                <p className="text-xl font-bold text-emerald-600">{activeAudit.matchedCount}</p>
              </div>
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 p-3">
                <span className="text-[10px] uppercase font-bold text-rose-600">Missing Discrepancies</span>
                <p className="text-xl font-bold text-rose-600">{activeAudit.missingCount}</p>
              </div>
            </div>

            {/* Live Scan Input Box */}
            <form onSubmit={handleBarcodeScanSubmit} className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Scan Barcode / Type Accession Number
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Barcode className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    ref={scanInputRef}
                    autoFocus
                    type="text"
                    required
                    value={scannedBarcode}
                    onChange={(e) => setScannedBarcode(e.target.value)}
                    placeholder="Scan barcode (e.g. BC1001, ACC-2026-1001)..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <Button type="submit" variant="primary" isLoading={recordScanMutation.isPending}>
                  Record Scan
                </Button>
              </div>
            </form>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button variant="outline" onClick={() => setActiveAudit(null)}>
                Pause & Close
              </Button>
              <Button
                variant="success"
                leftIcon={<Check className="w-4 h-4" />}
                onClick={() => completeAuditMutation.mutate(activeAudit.id)}
                isLoading={completeAuditMutation.isPending}
              >
                Finalize & Complete Audit
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
