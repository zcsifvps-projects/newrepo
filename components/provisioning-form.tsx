'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ApiError, createTenant } from '@/lib/api';
import type { ProvisionTenantPayload, TenantBranding } from '@/lib/types';

const defaultValues: ProvisionTenantPayload = {
  name: '',
  slug: '',
  schema_name: '',
  primary_color: '#2563eb',
  secondary_color: '#475569',
  logo_url: ''
};

export function ProvisioningForm() {
  const [formData, setFormData] = useState<ProvisionTenantPayload>(defaultValues);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdTenant, setCreatedTenant] = useState<TenantBranding | null>(null);

  const previewStyle = useMemo(
    () => ({
      '--brand-primary': formData.primary_color || defaultValues.primary_color,
      '--brand-secondary': formData.secondary_color || defaultValues.secondary_color
    }) as React.CSSProperties,
    [formData.primary_color, formData.secondary_color]
  );

  const onChange = (field: keyof ProvisionTenantPayload, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setCreatedTenant(null);

    try {
      const tenant = await createTenant({
        ...formData,
        logo_url: formData.logo_url?.trim() || undefined
      });
      setCreatedTenant(tenant);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unexpected error while provisioning institution.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <section className="panel p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Institution Provisioning</h1>
        <p className="mt-2 text-sm text-slate-600">
          Configure a new ICMS tenant and preview branding in real time.
        </p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <Field label="Institution Name" required>
            <input
              value={formData.name}
              onChange={(event) => onChange('name', event.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-primary/20 focus:ring"
              placeholder="Ministry of Health"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Slug" required>
              <input
                value={formData.slug}
                onChange={(event) => onChange('slug', event.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-primary/20 focus:ring"
                placeholder="ministry-health"
              />
            </Field>
            <Field label="Schema Name" required>
              <input
                value={formData.schema_name}
                onChange={(event) => onChange('schema_name', event.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-primary/20 focus:ring"
                placeholder="tenant_moh"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Primary Color" required>
              <input
                type="color"
                value={formData.primary_color}
                onChange={(event) => onChange('primary_color', event.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white p-1"
              />
            </Field>
            <Field label="Secondary Color" required>
              <input
                type="color"
                value={formData.secondary_color}
                onChange={(event) => onChange('secondary_color', event.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white p-1"
              />
            </Field>
          </div>

          <Field label="Logo URL (optional)">
            <input
              type="url"
              value={formData.logo_url}
              onChange={(event) => onChange('logo_url', event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-primary/20 focus:ring"
              placeholder="https://example.com/logo.png"
            />
          </Field>

          {errorMessage ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{errorMessage}</div>
          ) : null}

          {createdTenant ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <p className="font-semibold">Institution provisioned successfully.</p>
              <p className="mt-1">
                Tenant: <span className="font-medium">{createdTenant.name}</span> ({createdTenant.slug})
              </p>
              <Link href={`/tenant/${createdTenant.slug}`} className="btn-primary mt-3">
                Open Tenant Dashboard
              </Link>
            </div>
          ) : null}

          <button type="submit" disabled={loading} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70">
            {loading ? 'Provisioning...' : 'Provision Institution'}
          </button>
        </form>
      </section>

      <section style={previewStyle} className="panel overflow-hidden">
        <header className="bg-brand-primary p-8 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-white/75">Live Preview</p>
          <h2 className="mt-4 text-3xl font-bold">{formData.name || 'Your Institution'}</h2>
          <p className="mt-1 text-sm text-white/80">/{formData.slug || 'institution-slug'}</p>
        </header>
        <div className="space-y-4 p-6">
          <button className="w-full rounded-lg bg-brand-secondary px-4 py-2.5 text-sm font-semibold text-white">
            Primary Action
          </button>
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-medium text-slate-900">Branding summary</p>
            <p className="mt-1 text-xs text-slate-500">Primary: {formData.primary_color}</p>
            <p className="text-xs text-slate-500">Secondary: {formData.secondary_color}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function Field({
  label,
  children,
  required
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="ml-1 text-rose-600">*</span> : null}
      </span>
      {children}
    </label>
  );
}
