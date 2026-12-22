import { useState, type FormEvent } from 'react';
import { ArrowLeft, AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AdminLoginProps {
  onNavigate: (path: '/' | '/login' | '/admin') => void;
}

export function AdminLogin({ onNavigate }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase is not configured. Please add your credentials in .env.local.');
      return;
    }

    setLoading(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message);
        return;
      }
      toast.success('Signed in to Portfolio CMS');
      onNavigate('/admin');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to sign in. Please check your credentials.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 text-zinc-950">
      <div className="absolute left-4 top-4 sm:left-8 sm:top-6">
        <Button variant="ghost" size="sm" onClick={() => onNavigate('/')}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Portfolio
        </Button>
      </div>

      <Card className="w-full max-w-[380px] border-zinc-200 bg-white shadow-xs">
        <CardHeader className="space-y-1.5">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-xs font-semibold text-zinc-50">
            LM
          </div>
          <CardTitle className="text-xl font-semibold tracking-tight text-zinc-950">
            Sign in to CMS
          </CardTitle>
          <CardDescription className="text-sm text-zinc-500">
            Enter your Supabase Auth admin credentials to manage portfolio projects.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!isSupabaseConfigured && (
            <div className="mb-4 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Supabase environment variables are not set in{' '}
                <code className="font-mono">.env.local</code>.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cms-email">Email</Label>
              <Input
                id="cms-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="leonardomanggala@gmail.com"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cms-password">Password</Label>
              <Input
                id="cms-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
              />
            </div>

            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
