import Navbar from './Navbar';
import { useData } from '../../context/DataContext';

export default function Layout({ children }) {
  const { saveError } = useData();
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      {saveError && (
        <div role="alert" className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
          Changes couldn't be saved to this browser's storage. They'll be lost on refresh.
        </div>
      )}
      <main id="main" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}
