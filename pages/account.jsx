import { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowDownTrayIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  TrashIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Button, Card, CardBody, CardHeader, Input, Modal, Select } from '../components/ui';
import ProtectedRoute from '../features/auth/ProtectedRoute';
import useAuth from '../features/auth/useAuth';
import { fetchMe } from '../features/auth/api';
import api from '../lib/api';
import { apiErrorMessage } from '../lib/apiClient';
import { clearAuth } from '../lib/auth';
import { formatLocalDate } from '../lib/dates';
import { useCurrency } from '../lib/currency';

const TRAVELLER_TYPES = [
  { value: 'adult', label: 'Adult' },
  { value: 'child', label: 'Child' },
  { value: 'infant', label: 'Infant' },
];

const EMPTY_PROFILE = { type: 'adult', firstName: '', lastName: '', dateOfBirth: '', passport: '' };

function AccountView() {
  const router = useRouter();
  const { user: sessionUser, logout } = useAuth();
  const { format } = useCurrency();
  const me = useQuery({ queryKey: ['me'], queryFn: fetchMe });
  const profile = me.data || sessionUser || {};
  const preferences = profile.preferences || {};

  const [profiles, setProfiles] = useState(preferences.travellers || []);
  const [draft, setDraft] = useState(EMPTY_PROFILE);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (Array.isArray(me.data?.preferences?.travellers)) {
      setProfiles(me.data.preferences.travellers);
    }
  }, [me.data]);

  const bookings = profile.bookings || [];
  const confirmed = bookings.filter((booking) => booking.status === 'confirmed');
  const loyaltyPoints = preferences.loyaltyPoints ?? confirmed.length * 100;

  const totalSpend = useMemo(
    () => confirmed.reduce((sum, booking) => sum + (Number(booking.totalPrice) || 0), 0),
    [confirmed]
  );

  const persistProfiles = async (next) => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await api.put(`/api/users/${profile.id}`, {
        preferences: { ...preferences, travellers: next },
      });
      setProfiles(next);
      setMessage('Traveller profiles saved.');
      me.refetch();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const addProfile = () => {
    if (!draft.firstName.trim() || !draft.lastName.trim()) {
      setError('First and last name are required.');
      return;
    }
    const next = [...profiles, { ...draft, id: `${Date.now()}` }];
    setDraft(EMPTY_PROFILE);
    persistProfiles(next);
  };

  const removeProfile = (id) => {
    persistProfiles(profiles.filter((item) => item.id !== id));
  };

  const exportData = () => {
    const payload = { exportedAt: new Date().toISOString(), user: profile, bookings };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `travelhub-account-${profile.id || 'export'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete(`/api/users/${profile.id}`);
      await logout();
      clearAuth();
      router.push('/');
    } catch (err) {
      setError(apiErrorMessage(err));
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600">
              <UserCircleIcon className="h-7 w-7" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold text-ink">{profile.name || 'Your account'}</h1>
              <p className="text-sm text-gray-500">{profile.email}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={exportData}>
              <ArrowDownTrayIcon className="h-4 w-4" />
              Export data
            </Button>
            <Link href="/trips">
              <Button size="sm">My trips</Button>
            </Link>
          </div>
        </div>

        {message ? <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{message}</p> : null}
        {error ? <p className="mb-4 rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p> : null}

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Loyalty points</p>
            <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-ink">{loyaltyPoints}</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Confirmed trips</p>
            <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-ink">{confirmed.length}</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Total spend</p>
            <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-ink">{format(totalSpend)}</p>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <h2 className="text-sm font-bold text-ink">Saved travellers</h2>
            <p className="text-xs text-gray-500">Profiles can be selected at checkout to speed up booking.</p>
          </CardHeader>
          <CardBody>
            {profiles.length ? (
              <ul className="mb-4 divide-y divide-navy-100/60">
                {profiles.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {item.firstName} {item.lastName}
                      </p>
                      <p className="text-xs capitalize text-gray-500">
                        {item.type}
                        {item.dateOfBirth ? ` · born ${formatLocalDate(item.dateOfBirth)}` : ''}
                        {item.passport ? ` · ID ${item.passport}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeProfile(item.id)}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                      aria-label="Remove traveller"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-4 text-sm text-gray-500">No saved travellers yet.</p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                label="Traveller type"
                value={draft.type}
                onChange={(event) => setDraft({ ...draft, type: event.target.value })}
                options={TRAVELLER_TYPES}
              />
              <Input
                label="Passport / ID"
                value={draft.passport}
                onChange={(event) => setDraft({ ...draft, passport: event.target.value })}
                placeholder="Optional"
              />
              <Input
                label="First name"
                value={draft.firstName}
                onChange={(event) => setDraft({ ...draft, firstName: event.target.value })}
              />
              <Input
                label="Last name"
                value={draft.lastName}
                onChange={(event) => setDraft({ ...draft, lastName: event.target.value })}
              />
              <Input
                label="Date of birth"
                type="date"
                value={draft.dateOfBirth}
                onChange={(event) => setDraft({ ...draft, dateOfBirth: event.target.value })}
              />
              <div className="flex items-end">
                <Button onClick={addProfile} loading={saving} className="w-full">
                  <PlusIcon className="h-4 w-4" />
                  Save traveller
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="mt-6 border-red-100">
          <CardHeader className="flex items-center gap-2">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
            <div>
              <h2 className="text-sm font-bold text-ink">Delete account</h2>
              <p className="text-xs text-gray-500">This permanently removes your profile, bookings and saved travellers.</p>
            </div>
          </CardHeader>
          <CardBody>
            <Button variant="danger" onClick={() => setDeleteOpen(true)}>
              Delete my account
            </Button>
          </CardBody>
        </Card>
      </main>
      <Footer />

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete your account?"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={deleteAccount}>
              Yes, delete
            </Button>
          </div>
        }
      >
        <p className="text-sm text-gray-600">
          This cannot be undone. Your bookings and saved traveller profiles will be removed.
        </p>
        <p className="mt-2 flex items-center gap-1 text-xs text-emerald-700">
          <CheckCircleIcon className="h-4 w-4" />
          You can export your data first using the button above.
        </p>
      </Modal>
    </div>
  );
}

export default function AccountPage() {
  return (
    <>
      <Head>
        <title>My account — TravelHub</title>
        <meta name="description" content="Manage your TravelHub profile, saved travellers and data." />
      </Head>
      <ProtectedRoute>
        <AccountView />
      </ProtectedRoute>
    </>
  );
}
