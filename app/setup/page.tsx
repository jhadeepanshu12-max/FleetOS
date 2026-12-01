'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Truck, ShieldCheck } from 'lucide-react';

export default function SetupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    setupSecret: '', name: '', email: '', password: '',
    companyName: 'Om Sai Transport', city: 'Bhiwandi', state: 'Maharashtra',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(key: string, value: string) {
    setForm(old => ({ ...old, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const response = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Setup failed');

      router.replace('/');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Setup failed');
    } finally {
      setBusy(false);
    }
  }

  const fields = [
    ['setupSecret', 'One-time setup key', 'password'],
    ['name', 'Owner full name', 'text'],
    ['email', 'Owner email', 'email'],
    ['password', 'Create password (minimum 10 characters)', 'password'],
    ['companyName', 'Transport company name', 'text'],
    ['city', 'City', 'text'],
    ['state', 'State', 'text'],
  ] as const;

  return (
    <main className="min-h-screen bg-[#101426] flex items-center justify-center p-5">
      <section className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-2xl bg-[#ff6b35] p-3 text-white"><Truck size={26}/></div>
          <div><h1 className="text-2xl font-black text-[#171b32]">FleetOS</h1><p className="text-xs tracking-widest text-gray-500">OWNER INITIALIZATION</p></div>
        </div>
        <div className="mb-6 flex items-start gap-3 rounded-xl bg-orange-50 p-4 text-sm text-orange-800">
          <ShieldCheck size={20} className="shrink-0"/>
          <p>This creates the first Owner account and company workspace. Setup is automatically locked after the first account is created.</p>
        </div>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          {fields.map(([key, label, type]) => (
            <label key={key} className={`text-sm font-semibold text-gray-700 ${key === 'setupSecret' || key === 'password' || key === 'companyName' ? 'sm:col-span-2' : ''}`}>
              {label}
              <input
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                type={type}
                required
                minLength={key === 'password' ? 10 : undefined}
                value={form[key]}
                onChange={e => update(key, e.target.value)}
              />
            </label>
          ))}
          {error && <p className="sm:col-span-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}
          <button disabled={busy} className="sm:col-span-2 rounded-xl bg-[#ff6b35] py-4 font-bold text-white disabled:opacity-60">
            {busy ? 'Creating secure workspace...' : 'Create Owner account'}
          </button>
        </form>
      </section>
    </main>
  );
}
