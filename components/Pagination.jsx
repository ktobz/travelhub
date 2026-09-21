import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

export default function Pagination({ page, pages, total, pageSize, onPageChange }) {
  if (!pages || pages <= 1) return null;

  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  const pageNumbers = Array.from({ length: pages }, (_, i) => i + 1);

  const btnBase =
    'h-10 min-w-[2.5rem] px-3 rounded-lg text-sm font-medium transition-all border flex items-center justify-center';
  const navBtn = `${btnBase} border-gray-300 text-gray-600 hover:border-primary-400 hover:text-primary-600 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-gray-300 disabled:hover:text-gray-600`;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-10 pt-6 border-t border-gray-200">
      <p className="text-sm text-gray-500">
        Showing{' '}
        <span className="font-medium text-gray-700">{start}</span>–
        <span className="font-medium text-gray-700">{end}</span> of{' '}
        <span className="font-medium text-gray-700">{total}</span> results
      </p>
      <div className="flex items-center gap-1.5">
        <button onClick={() => onPageChange(page - 1)} disabled={page <= 1} className={navBtn} aria-label="Previous page">
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
        {pageNumbers.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`${btnBase} ${
              p === page
                ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
                : 'border-gray-300 text-gray-600 hover:border-primary-400 hover:text-primary-600'
            }`}
          >
            {p}
          </button>
        ))}
        <button onClick={() => onPageChange(page + 1)} disabled={page >= pages} className={navBtn} aria-label="Next page">
          <ChevronRightIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
