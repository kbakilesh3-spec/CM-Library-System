import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Library, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
      <div className="rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 p-4 text-emerald-600 dark:text-emerald-400">
        <Library className="w-12 h-12" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">404</h1>
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Page Not Found</h2>
      <p className="text-sm text-slate-500 max-w-md">
        The catalog archive or terminal destination you requested could not be located on the library server.
      </p>
      <Button
        variant="primary"
        leftIcon={<ArrowLeft className="w-4 h-4" />}
        onClick={() => navigate('/')}
      >
        Return to Home
      </Button>
    </div>
  );
};
