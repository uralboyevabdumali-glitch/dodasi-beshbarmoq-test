import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, ShieldCheck, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function LoginPage() {
  const { session, isSuperAdmin, signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState(isSupabaseConfigured ? '' : 'admin@menuflow.uz');
  const [password, setPassword] = useState(isSupabaseConfigured ? '' : 'Admin12345!');
  const [submitting, setSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState(false);

  useEffect(() => {
    if (session) {
      navigate(isSuperAdmin ? '/super-admin' : '/admin', { replace: true });
    }
  }, [session, isSuperAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast('Please enter your email', 'error');
    setSubmitting(true);
    try {
      if (!isSupabaseConfigured) {
        await signIn(email.trim(), password, 'super_admin');
        toast('Signed in (UI Preview Mode)', 'success');
        return;
      }
      if (resetMode) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/login`,
        });
        if (error) throw error;
        toast('Password reset link sent to your email', 'success');
        setResetMode(false);
      } else {
        await signIn(email.trim(), password);
        toast('Welcome back to MenuFlow', 'success');
      }
    } catch (err) {
      toast(err.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (role) => {
    await signIn('admin@menuflow.uz', 'Admin12345!', role);
    toast(role === 'super_admin' ? 'Opened Super Admin Dashboard' : 'Opened Restaurant Admin Dashboard', 'success');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="h-8 w-8 rounded-xl bg-[#111827] text-white flex items-center justify-center font-bold text-sm">
            M
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-gray-900">
            MenuFlow
          </span>
        </Link>

        {!isSupabaseConfigured && (
          <div className="mb-4 rounded-2xl bg-white border border-gray-200/80 shadow-card p-4 space-y-2.5">
            <p className="text-xs font-semibold text-gray-900">
              UI Preview Mode (No Supabase required)
            </p>
            <p className="text-xs text-gray-500">
              Jump directly into either dashboard with one click:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" size="sm" onClick={() => handleQuickDemo('restaurant_admin')}>
                <Store className="h-3.5 w-3.5" />
                Restaurant
              </Button>
              <Button variant="primary" size="sm" onClick={() => handleQuickDemo('super_admin')}>
                <ShieldCheck className="h-3.5 w-3.5" />
                Super Admin
              </Button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-card p-6">
          <div className="mb-5">
            <h1 className="text-lg font-bold text-gray-900">
              {resetMode ? 'Reset Password' : 'Sign in to MenuFlow'}
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              {resetMode
                ? 'Enter your account email to receive a reset link.'
                : 'Access your restaurant dashboard or super admin console.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="admin@restaurant.uz"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {!resetMode && (
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            )}

            <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
              <Lock className="h-4 w-4" />
              {resetMode ? 'Send Reset Link' : 'Sign In'}
            </Button>
          </form>

          {isSupabaseConfigured && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setResetMode(!resetMode)}
                className="text-xs font-medium text-gray-500 hover:text-gray-900 transition-colors"
              >
                {resetMode ? 'Back to sign in' : 'Forgot your password?'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
