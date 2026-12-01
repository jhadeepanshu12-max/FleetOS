'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Truck, LockKeyhole, Mail, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || 'Login failed');

      router.replace('/');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#101426] flex items-center justify-center p-5">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-2xl bg-[#ff6b35] p-3 text-white"><Truck size={27}/></div>
          <div><h1 className="text-2xl font-black text-[#171b32]">FleetOS</h1><p className="text-xs tracking-[.2em] text-gray-500">TRANSPORT COMMAND</p></div>
        </div>

        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-[#ff6b35]">Welcome back</p>
        <h2 className="mb-2 text-3xl font-black text-[#171b32]">Sign in to your workspace</h2>
        <p className="mb-8 text-sm text-gray-500">Manage your fleet, trips and business operations.</p>

        <form onSubmit={submit} className="space-y-5">
          <label className="block text-sm font-semibold text-gray-700">
            Email address
            <span className="mt-2 flex items-center gap-3 rounded-xl border border-gray-200 px-4">
              <Mail size={18} className="text-gray-400"/>
              <input className="w-full py-3.5 outline-none" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com"/>
            </span>
          </label>

          <label className="block text-sm font-semibold text-gray-700">
            Password
            <span className="mt-2 flex items-center gap-3 rounded-xl border border-gray-200 px-4">
              <LockKeyhole size={18} className="text-gray-400"/>
              <input className="w-full py-3.5 outline-none" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/>
            </span>
          </label>

          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}

          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b35] py-4 font-bold text-white transition hover:bg-[#ed5928] disabled:opacity-60">
            {busy ? 'Signing in...' : 'Sign in'} <ArrowRight size={18}/>
          </button>
        </form>
        <p className="mt-7 text-center text-xs text-gray-400">Secure access · FleetOS Workspace</p>
        <p className="mt-3 text-center text-xs text-gray-400"><Link href="/setup" className="underline">First-time owner setup</Link></p>
      </section>
    </main>
  );
}
