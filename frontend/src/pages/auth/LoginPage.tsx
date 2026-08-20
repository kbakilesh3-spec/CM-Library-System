import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Library, ShieldCheck, Lock, Mail, ArrowRight, UserCheck, BookOpen } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await login(email.trim(), password);
      showToast('Logged in successfully!');
      // Redirection handled by App routes or AuthContext
      const stored = localStorage.getItem('lms_user');
      if (stored) {
        const u = JSON.parse(stored);
        if (u.role === 'MEMBER') {
          navigate('/member/dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid email or password. Please try again.';
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-4 sm:p-6 lg:p-8 selection:bg-emerald-500 selection:text-white">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Side: Brand & Quick Demo Logins */}
        <div className="lg:col-span-6 space-y-6 text-white">
          <div className="flex items-center space-x-3">
            <div className="rounded-2xl bg-emerald-500 p-3 text-slate-950 shadow-xl shadow-emerald-500/20">
              <Library className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">CM LIBRARY</h1>
              <p className="text-xs uppercase font-bold text-emerald-400 tracking-widest">Enterprise Library System</p>
            </div>
          </div>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            A production-grade, multi-branch Library Management & Circulation Automation System designed for universities, colleges, research institutions, and modern public libraries.
          </p>

          {/* Quick Demo Access Buttons */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 backdrop-blur-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Quick Demo Logins</span>
              <span className="text-[11px] text-slate-400">Click to autofill credentials</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@library.com', 'Admin@123')}
                className="flex flex-col items-start p-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-emerald-950/50 hover:border-emerald-500 text-left transition-all group"
              >
                <span className="text-xs font-bold text-slate-200 group-hover:text-emerald-400">Super Admin</span>
                <span className="text-[10px] text-slate-400">Full System Control</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('librarian@library.com', 'Librarian@123')}
                className="flex flex-col items-start p-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-emerald-950/50 hover:border-emerald-500 text-left transition-all group"
              >
                <span className="text-xs font-bold text-slate-200 group-hover:text-emerald-400">Librarian</span>
                <span className="text-[10px] text-slate-400">Circulation & Fines</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('student@library.com', 'Student@123')}
                className="flex flex-col items-start p-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-emerald-950/50 hover:border-emerald-500 text-left transition-all group"
              >
                <span className="text-xs font-bold text-slate-200 group-hover:text-emerald-400">Student</span>
                <span className="text-[10px] text-slate-400">Self-service Portal</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('faculty@library.com', 'Faculty@123')}
                className="flex flex-col items-start p-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-emerald-950/50 hover:border-emerald-500 text-left transition-all group"
              >
                <span className="text-xs font-bold text-slate-200 group-hover:text-emerald-400">Faculty</span>
                <span className="text-[10px] text-slate-400">High Quota Loans</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('assistant@library.com', 'Assistant@123')}
                className="flex flex-col items-start p-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-emerald-950/50 hover:border-emerald-500 text-left transition-all group"
              >
                <span className="text-xs font-bold text-slate-200 group-hover:text-emerald-400">Assistant</span>
                <span className="text-[10px] text-slate-400">Issue / Return Desk</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Sign-in Card */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-10 shadow-2xl">
            <div className="space-y-2 mb-8">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Sign in to your account</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Enter your official institutional credentials</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@library.com"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full mt-2"
                isLoading={isLoading}
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                Sign In
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center">
                <ShieldCheck className="w-4 h-4 text-emerald-500 mr-1.5" /> 256-bit Encrypted Session
              </span>
              <span>v1.0.0 Enterprise</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
