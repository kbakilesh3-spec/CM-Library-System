import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { entityApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { ShelfLocation } from '../../types';
import { Layers, Plus, Trash2, MapPin, Building2 } from 'lucide-react';

export const ShelvesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [branchId, setBranchId] = useState<number | ''>('');
  const [floor, setFloor] = useState('2nd Floor');
  const [section, setSection] = useState('Computer Science');
  const [rack, setRack] = useState('R-01');
  const [shelf, setShelf] = useState('S-01');
  const [capacity, setCapacity] = useState(50);
  const [description, setDescription] = useState('');

  const { data: branches = [] } = useQuery({
    queryKey: ['branches'],
    queryFn: () => entityApi.getBranches(),
  });

  const { data: shelves = [], isLoading } = useQuery({
    queryKey: ['shelves'],
    queryFn: () => entityApi.getShelves(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => entityApi.createShelf(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shelves'] });
      showToast('Shelf location added successfully!');
      setIsModalOpen(false);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Failed to add shelf location', 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => entityApi.deleteShelf(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shelves'] });
      showToast('Shelf location removed');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      branchId: branchId || undefined,
      floor,
      section,
      rack,
      shelf,
      capacity,
      description: description || undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Library Shelf & Rack Hierarchy Map
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Physical layout mapping across library floors, subject sections, book stacks, and shelf capacities
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => {
            if (branches.length > 0) setBranchId(branches[0].id);
            setIsModalOpen(true);
          }}
        >
          Add Shelf Location
        </Button>
      </div>

      {/* Shelves Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="h-36 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))
        ) : shelves.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400">
            No shelf locations configured yet.
          </div>
        ) : (
          shelves.map((shelfItem) => (
            <div
              key={shelfItem.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-mono">
                    {shelfItem.section} • Floor {shelfItem.floor}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {shelfItem.rack} / {shelfItem.shelf}
                  </h4>
                </div>
                <button
                  onClick={() => deleteMutation.mutate(shelfItem.id)}
                  className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-500 line-clamp-2">
                {shelfItem.description || 'General collection storage'}
              </p>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center">
                  <Building2 className="w-3.5 h-3.5 mr-1 text-slate-400" /> {shelfItem.branchName || 'Central'}
                </span>
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Cap: {shelfItem.capacity || 50}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Shelf Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Shelf Location"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Branch *
            </label>
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value ? parseInt(e.target.value) : '')}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Floor
              </label>
              <input
                type="text"
                required
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                placeholder="2nd Floor"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Section Code
              </label>
              <input
                type="text"
                required
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="CS / MATH"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Rack ID
              </label>
              <input
                type="text"
                required
                value={rack}
                onChange={(e) => setRack(e.target.value)}
                placeholder="R-01"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Shelf ID
              </label>
              <input
                type="text"
                required
                value={shelf}
                onChange={(e) => setShelf(e.target.value)}
                placeholder="S-01"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Description / Discipline
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Distributed Systems & Cloud Computing"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={createMutation.isPending}>
              Add Shelf Location
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
