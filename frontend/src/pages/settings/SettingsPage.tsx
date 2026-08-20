import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { LibrarySetting } from '../../types';
import { Settings, Save, Sliders, ShieldCheck } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [values, setValues] = useState<Record<string, string>>({});

  const { data: settings = [], isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const list = await settingApi.getAll();
      const map: Record<string, string> = {};
      list.forEach((s) => {
        map[s.settingKey] = s.settingValue;
      });
      setValues(map);
      return list;
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: { key: string; value: string }) =>
      settingApi.update(payload.key, payload.value),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      showToast(`Rule '${updated.settingKey}' updated to ${updated.settingValue}`);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Failed to update setting', 'error');
    },
  });

  const handleSave = (key: string) => {
    const val = values[key];
    if (val !== undefined) {
      updateMutation.mutate({ key, value: val });
    }
  };

  const handleInputChange = (key: string, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Institutional Fine Rules & Policy Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure dynamic overdue fine rates, borrowing durations, lost book multipliers, and reservation hold windows
          </p>
        </div>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="h-40 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))
        ) : (
          settings.map((setting) => (
            <div
              key={setting.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Category: {setting.category}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">{setting.settingKey}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {setting.settingKey.replace(/_/g, ' ')}
                </h4>
                <p className="text-xs text-slate-500 mt-1">{setting.description || 'Configurable system rule'}</p>
              </div>

              <div className="flex gap-2 items-center pt-2 border-t border-slate-100 dark:border-slate-800">
                <input
                  type="text"
                  value={values[setting.settingKey] ?? setting.settingValue}
                  onChange={(e) => handleInputChange(setting.settingKey, e.target.value)}
                  className="flex-1 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                />
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Save className="w-3.5 h-3.5" />}
                  onClick={() => handleSave(setting.settingKey)}
                  isLoading={updateMutation.isPending}
                >
                  Save
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
