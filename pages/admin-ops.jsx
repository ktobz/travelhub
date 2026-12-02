import Head from 'next/head';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  BanknotesIcon,
  ChartBarIcon,
  CircleStackIcon,
  LifebuoyIcon,
  TicketIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import ProtectedRoute from '../features/auth/ProtectedRoute';
import { Button, Card, Skeleton } from '../components/ui';
import api from '../lib/api';
import { apiErrorMessage } from '../lib/apiClient';
import { useCurrency } from '../lib/currency';
import { formatLocalDateTime } from '../lib/dates';

const NAV = [
  { label: 'Overview', href: '#overview', icon: ChartBarIcon },
  { label: 'Bookings', href: '#bookings', icon: TicketIcon },
  { label: 'Providers', href: '#providers', icon: CircleStackIcon },
  { label: 'Support', href: '#support', icon: LifebuoyIcon },
];

const PROVIDER_STYLES = {
  active: 'bg-emerald-100 text-emerald-700',
  delayed: 'bg-amber-100 text-amber-700',
  offline: 'bg-red-100 text-red-700',
};

function exportCsv(bookings) {
  const header = ['id', 'type', 'status', 'totalPrice', 'created_at'];
  const lines = [header.join(',')].concat(
    bookings.map((booking) =>
      [booking.id, booking.type, booking.status, booking.totalPrice, booking.created_at]
        .map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`)
        .join(',')
    )
  );
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `travelhub-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function Kpi({ icon: Icon, label, value, hint }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
          <Icon className="h-5 w-5" />
        </span>
        {hint ? <span className="text-[11px] font-semibold text-gray-400">{hint}</span> : null}
      </div>
      <p className="mt-3 font-mono text-2xl font-extrabold tabular-nums text-ink">{value}</p>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
    </Card>
  );
}

function RevenueChart({ series }) {
  const { format } = useCurrency();
  const max = Math.max(1, ...series.map((point) => point.revenue));
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-ink">Revenue · last 14 days</h2>
          <p className="text-xs text-gray-500">Confirmed and completed bookings</p>
        </div>
        <span className="font-mono text-sm font-bold tabular-nums text-primary-700">
          {format(series.reduce((total, point) => total + point.revenue, 0))}
        </span>
      </div>
      <div className="mt-6 flex h-40 items-end gap-1.5">
        {series.map((point) => (
          <div key={point.date} className="group flex flex-1 flex-col items-center gap-1">
            <div className="relative flex w-full flex-1 items-end">
              <div
                className="w-full rounded-t bg-gradient-to-t from-primary-700 to-primary-500 transition group-hover:from-primary-800"
                style={{ height: `${Math.max(3, (point.revenue / max) * 100)}%` }}
                title={`${point.date}: ${format(point.revenue)} · ${point.bookings} bookings`}
              />
            </div>
            <span className="text-[9px] text-gray-400">{point.date.slice(5)}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Dashboard() {
  const { format } = useCurrency();
  const overview = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: async () => {
      const { data } = await api.get('/api/v1/admin/overview/');
      return data;
    },
    staleTime: 30_000,
  });

  const data = overview.data;

  return (
    <div className="min-h-screen bg-surface lg:flex">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-gradient-to-b from-primary-800 to-primary-900 p-5 text-white lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 font-display text-lg font-bold">
            T
          </span>
          <span className="font-display text-lg font-bold">TravelHub</span>
        </Link>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-wider text-primary-200">Operations</p>
        <nav className="mt-2 space-y-1">
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-primary-50 transition hover:bg-white/10"
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </a>
          ))}
        </nav>
        <div className="mt-auto pt-6">
          <Link href="/" className="text-xs font-semibold text-primary-200 hover:text-white">
            ← Back to site
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-navy-100/60 bg-white/90 backdrop-blur">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div>
              <h1 className="text-lg font-extrabold text-ink">Operations dashboard</h1>
              <p className="text-xs text-gray-500">
                {data ? `Updated ${formatLocalDateTime(data.generatedAt)}` : 'Loading live metrics…'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => overview.refetch()}
                disabled={overview.isFetching}
              >
                <ArrowPathIcon className={`h-4 w-4 ${overview.isFetching ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button size="sm" onClick={() => exportCsv(data?.bookings || [])} disabled={!data?.bookings?.length}>
                <ArrowDownTrayIcon className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
            {NAV.map((item) => (
              <a key={item.label} href={item.href} className="whitespace-nowrap rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        <main className="space-y-5 p-4 sm:p-6">
          {overview.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-28 w-full rounded-2xl" />
              ))}
            </div>
          ) : overview.isError ? (
            <Card className="p-10 text-center">
              <h2 className="text-lg font-bold text-ink">Dashboard unavailable</h2>
              <p className="mt-1 text-sm text-gray-500">{apiErrorMessage(overview.error)}</p>
              <p className="mt-1 text-xs text-gray-400">Operations metrics require an admin account.</p>
              <div className="mt-4">
                <Button onClick={() => overview.refetch()}>Retry</Button>
              </div>
            </Card>
          ) : (
            <>
              <section id="overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi icon={TicketIcon} label="Bookings" value={data.kpis.bookings} hint={`${data.kpis.confirmed} confirmed`} />
                <Kpi icon={BanknotesIcon} label="Revenue" value={format(data.kpis.revenue)} hint="Confirmed + completed" />
                <Kpi icon={UsersIcon} label="Active holds" value={data.kpis.activeHolds} hint="10-min windows" />
                <Kpi icon={LifebuoyIcon} label="Open tickets" value={data.kpis.openTickets} hint="Support queue" />
              </section>

              <section className="grid gap-5 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <RevenueChart series={data.revenue} />
                </div>
                <Card id="providers" className="p-5">
                  <h2 className="text-sm font-bold text-ink">Provider health</h2>
                  <p className="text-xs text-gray-500">Live status of external integrations</p>
                  <ul className="mt-4 space-y-2">
                    {data.providers.map((provider) => (
                      <li key={provider.provider} className="flex items-center justify-between gap-2 rounded-xl border border-navy-100/60 px-3 py-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-gray-800">{provider.label}</p>
                          <p className="font-mono text-[10px] tabular-nums text-gray-400">
                            {provider.latencyMs != null ? `${provider.latencyMs} ms` : '—'}
                          </p>
                        </div>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${PROVIDER_STYLES[provider.status] || PROVIDER_STYLES.offline}`}>
                          {provider.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </section>

              <section id="bookings">
                <Card className="overflow-hidden">
                  <div className="flex items-center justify-between border-b border-navy-100/60 px-5 py-4">
                    <div>
                      <h2 className="text-sm font-bold text-ink">Recent bookings</h2>
                      <p className="text-xs text-gray-500">Latest 20 creations</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead className="bg-surface text-[11px] uppercase tracking-wide text-gray-500">
                        <tr>
                          <th className="px-5 py-3">Reference</th>
                          <th className="px-5 py-3">Type</th>
                          <th className="px-5 py-3">Status</th>
                          <th className="px-5 py-3">Total</th>
                          <th className="px-5 py-3">Created</th>
                          <th className="px-5 py-3" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-navy-100/50">
                        {data.bookings.map((booking) => (
                          <tr key={booking.id} className="hover:bg-surface/60">
                            <td className="px-5 py-3 font-mono text-xs font-semibold tabular-nums text-gray-800">#{booking.id}</td>
                            <td className="px-5 py-3 capitalize text-gray-600">{booking.type}</td>
                            <td className="px-5 py-3">
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                booking.status === 'confirmed'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : booking.status === 'cancelled'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}>
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-5 py-3 font-mono text-xs font-semibold tabular-nums text-gray-800">
                              {format(booking.totalPrice)}
                            </td>
                            <td className="px-5 py-3 text-xs text-gray-500">{formatLocalDateTime(booking.created_at)}</td>
                            <td className="px-5 py-3 text-right">
                              <Link href={`/trips/${booking.id}`} className="text-xs font-semibold text-primary-700 hover:text-primary-800">
                                View
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function AdminOpsPage() {
  return (
    <>
      <Head>
        <title>Operations dashboard — TravelHub</title>
        <meta name="robots" content="noindex" />
      </Head>
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    </>
  );
}
