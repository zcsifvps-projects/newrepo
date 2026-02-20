export type ProvisionTenantPayload = {
  name: string;
  slug: string;
  schema_name: string;
  primary_color: string;
  secondary_color: string;
  logo_url?: string;
};

export type TenantBranding = {
  slug: string;
  name: string;
  schema_name: string;
  primary_color: string;
  secondary_color: string;
  logo_url?: string | null;
};

export type ApiErrorBody = {
  message?: string;
  error?: string;
  detail?: string;
  errors?: string[] | Record<string, string | string[]>;
};
