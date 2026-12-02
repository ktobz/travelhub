import clsx from 'clsx';

const STYLES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  completed: 'bg-gray-100 text-gray-700 border-gray-200',
};

export default function StatusBadge({ status }) {
  const key = (status || 'pending').toLowerCase();
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide',
        STYLES[key] || STYLES.pending
      )}
    >
      {key}
    </span>
  );
}
