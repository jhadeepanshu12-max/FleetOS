'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Truck, LayoutDashboard, Users, Building2, ClipboardList, Route,
  FileCheck, Receipt, Handshake, Wrench, ChartNoAxesCombined,
  Settings, Menu, X, Package, LogOut
} from 'lucide-react';
import { useState } from 'react';

const nav = [
  ['Overview','/',LayoutDashboard],['Vehicles','/vehicles',Truck],['Drivers','/drivers',Users],
  ['Parties','/parties',Building2],['Bookings & LR','/bookings',ClipboardList],['Trips','/trips',Route],
  ['Proof of Delivery','/pod',FileCheck],['Freight Bills','/freight-bills',Receipt],
  ['Market Hire','/market-hire',Handshake],['Maintenance','/maintenance',Wrench],
  ['Reports','/reports',ChartNoAxesCombined],['Settings','/settings',Settings]
] as const;

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (path === '/login' || path === '/setup') return <>{children}</>;

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><Truck size={21}/></div>
          <div><strong>FleetOS</strong><small>TRANSPORT COMMAND</small></div>
          <button aria-label="Close navigation" className="mobile-close" onClick={() => setOpen(false)}><X/></button>
        </div>
        <div className="workspace-chip"><span className="live-dot"/> OM SAI TRANSPORT <span className="workspace-city">BHIWANDI</span></div>
        <nav aria-label="Main navigation">
          {nav.map(([label, href, Icon]) => (
            <Link onClick={() => setOpen(false)} className={`nav-link ${path === href ? 'active' : ''}`} href={href} key={href}>
              <Icon size={18}/><span>{label}</span>{href === '/vehicles' && <i>FLEET</i>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="avatar">OS</div>
          <div><b>Workspace owner</b><small>Secure session</small></div>
          <button onClick={logout} title="Sign out" aria-label="Sign out" className="ml-auto rounded-lg p-2 hover:bg-white/10"><LogOut size={18}/></button>
        </div>
      </aside>

      {open && <button aria-label="Close navigation overlay" className="mobile-shade" onClick={() => setOpen(false)}/>}

      <main className="main-area">
        <header className="topbar">
          <button aria-label="Open navigation" className="mobile-menu" onClick={() => setOpen(true)}><Menu/></button>
          <div className="crumb">FLEETOS <span>/</span> OPERATIONS</div>
          <div className="top-right">
            <span className="status-pill"><span className="live-dot"/> SYSTEM ONLINE</span>
            <span className="top-date">INDIA · IST</span>
            <div className="top-avatar">OS</div>
            <button onClick={logout} title="Sign out" aria-label="Sign out" className="rounded-lg p-2 hover:bg-gray-100"><LogOut size={18}/></button>
          </div>
        </header>
        {children}
        <footer className="footer">FleetOS <span>•</span> Transport operations workspace <span className="footer-right">Built for the road ahead</span></footer>
      </main>
    </div>
  );
}
