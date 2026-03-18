/**
 * LoadingSpinner — centered spinner with optional full-screen mode
 */
export default function LoadingSpinner({ fullScreen = false, message = 'Loading...' }) {
  if (fullScreen) {
    return (
      <div className="theme-shell fixed inset-0 flex items-center justify-center z-50">
        <div className="text-center">
          <div className="theme-spinner w-12 h-12 border-4 rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-sm theme-text-secondary">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="theme-spinner w-10 h-10 border-4 rounded-full animate-spin" />
      <p className="mt-3 text-sm theme-text-secondary">{message}</p>
    </div>
  );
}
