import { TenantDashboard } from '@/components/tenant-dashboard';

export default function TenantPage({ params }: { params: { slug: string } }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <TenantDashboard slug={params.slug} />
    </main>
  );
}
