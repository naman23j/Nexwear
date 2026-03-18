/**
 * Simple reusable pagination controls
 */
export default function Pagination({ page = 1, pages = 1, onPageChange }) {
  if (pages <= 1) return null;

  const goPrev = () => page > 1 && onPageChange(page - 1);
  const goNext = () => page < pages && onPageChange(page + 1);

  return (
    <div className="flex items-center justify-between mt-5">
      <p className="text-sm theme-text-secondary">
        Page <span className="font-medium theme-text-primary">{page}</span> of{' '}
        <span className="font-medium theme-text-primary">{pages}</span>
      </p>
      <div className="flex gap-2">
        <button onClick={goPrev} disabled={page <= 1} className="btn-secondary text-sm px-3 py-1.5">
          Previous
        </button>
        <button onClick={goNext} disabled={page >= pages} className="btn-secondary text-sm px-3 py-1.5">
          Next
        </button>
      </div>
    </div>
  );
}
