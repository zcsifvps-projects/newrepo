'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ApiError, getTenantBranding } from '@/lib/api';
import type { TenantBranding } from '@/lib/types';

type DashboardState =
  | { status: 'loading' }
  | { status: 'error'; message: string; notFound?: boolean }
  | { status: 'ready'; tenant: TenantBranding };

export function TenantDashboard({ slug }: { slug: string }) {
  const [state, setState] = useState<DashboardState>({ status: 'loading' });
  const [activeTab, setActiveTab] = useState<'overview' | 'settings'>('overview');

  useEffect(() => {
    let mounted = true;

    getTenantBranding(slug)
      .then((tenant) => {
        if (mounted) setState({ status: 'ready', tenant });
      })
      .catch((error: unknown) => {
        if (!mounted) return;

        if (error instanceof ApiError && error.status === 404) {
          setState({ status: 'error', message: 'Tenant not found', notFound: true });
          return;
        }

        if (error instanceof Error) {
          setState({ status: 'error', message: error.message });
          return;
        }

        setState({ status: 'error', message: 'Unexpected error while loading tenant.' });
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  if (state.status === 'loading') {
    return <div className="panel p-8 text-sm text-slate-600">Loading tenant dashboard...</div>;
  }

  if (state.status === 'error') {
    return (
      <div className="panel p-8">
        <h1 className="text-2xl font-bold text-slate-900">{state.notFound ? 'Tenant not found' : 'Unable to load tenant'}</h1>
        <p className="mt-2 text-sm text-slate-600">{state.message}</p>
        <Link className="btn-secondary mt-4" href="/">
          Back to Institution Provisioning
        </Link>
      </div>
    );
  }

  const { tenant } = state;
  const style = useMemo(
    () =>
      ({
        '--brand-primary': tenant.primary_color,
        '--brand-secondary': tenant.secondary_color
      }) as React.CSSProperties,
    [tenant.primary_color, tenant.secondary_color]
  );

  return (
    <div style={style} className="space-y-6">
      <header className="panel overflow-hidden">
        <div className="bg-brand-primary px-6 py-8 text-white sm:px-8">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-white/20">
              {tenant.logo_url ? (
                <Image src={tenant.logo_url} alt={`${tenant.name} logo`} width={56} height={56} className="h-full w-full object-cover" />
              ) : (
                <span className="text-lg font-semibold">{tenant.name.charAt(0)}</span>
              )}
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/75">Institution Dashboard</p>
              <h1 className="text-2xl font-bold">{tenant.name}</h1>
              <p className="text-sm text-white/80">/{tenant.slug}</p>
            </div>
          </div>
        </div>
        <nav className="border-t border-slate-200 bg-white px-6 py-3 sm:px-8">
          <div className="flex gap-3">
            <button
              onClick={() => setActiveTab('overview')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                activeTab === 'overview' ? 'bg-brand-secondary text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                activeTab === 'settings' ? 'bg-brand-secondary text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Settings
            </button>
          </div>
        </nav>
      </header>

      {activeTab === 'overview' ? (
        <section className="grid gap-4 md:grid-cols-3">
          <MetricCard title="Users" value="1,245" caption="Active accounts" />
          <MetricCard title="Reports" value="89" caption="Generated this month" />
          <MetricCard title="Storage" value="75%" caption="Capacity used" />
        </section>
      ) : (
        <section className="panel p-6">
          <h2 className="text-lg font-semibold text-slate-900">Branding Settings</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-700">
            <ColorRow label="Primary Color" value={tenant.primary_color} />
            <ColorRow label="Secondary Color" value={tenant.secondary_color} />
          </div>
        </section>
      )}
    </div>
  );
}

function MetricCard({ title, value, caption }: { title: string; value: string; caption: string }) {
  return (
    <article className="panel p-5">
      <h3 className="text-sm font-medium text-slate-500">{title}</h3>
      <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-600">{caption}</p>
    </article>
  );
}

function ColorRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-block h-6 w-6 rounded border border-slate-300" style={{ backgroundColor: value }} />
      <p>
        <span className="font-medium text-slate-900">{label}:</span> {value}
      </p>
    </div>
  );
}
