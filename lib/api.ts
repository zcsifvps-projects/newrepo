import type { ApiErrorBody, ProvisionTenantPayload, TenantBranding } from './types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function assertBaseUrl() {
  if (!BASE_URL) {
    throw new Error('NEXT_PUBLIC_API_URL is not configured. Please define it in your environment.');
  }
}

function normalizeErrorMessage(fallback: string, body: ApiErrorBody | null) {
  if (!body) return fallback;

  if (Array.isArray(body.errors) && body.errors.length > 0) {
    return body.errors.join(', ');
  }

  if (body.errors && typeof body.errors === 'object') {
    return Object.entries(body.errors)
      .map(([field, value]) => {
        const valueText = Array.isArray(value) ? value.join(', ') : value;
        return `${field}: ${valueText}`;
      })
      .join(' | ');
  }

  return body.detail ?? body.message ?? body.error ?? fallback;
}

async function parseError(response: Response, fallback: string): Promise<never> {
  let body: ApiErrorBody | null = null;

  try {
    body = (await response.json()) as ApiErrorBody;
  } catch {
    // ignore JSON parse errors to preserve fallback message
  }

  const message = normalizeErrorMessage(fallback, body);
  throw new ApiError(response.status, message);
}

export async function createTenant(payload: ProvisionTenantPayload): Promise<TenantBranding> {
  assertBaseUrl();

  const response = await fetch(`${BASE_URL}/tenants`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload),
    cache: 'no-store'
  });

  if (!response.ok) {
    return parseError(response, 'Unable to provision institution.');
  }

  return (await response.json()) as TenantBranding;
}

export async function getTenantBranding(slug: string): Promise<TenantBranding> {
  assertBaseUrl();

  const response = await fetch(`${BASE_URL}/tenants/branding/${slug}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json'
    },
    cache: 'no-store'
  });

  if (!response.ok) {
    return parseError(response, `Unable to fetch tenant branding for "${slug}".`);
  }

  return (await response.json()) as TenantBranding;
}
