import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-surface">
        <header className="border-b border-slate-200 bg-navy-900 text-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-teal-400" aria-hidden="true" />
              <span className="font-display text-base font-bold tracking-tight">
                Hashan Projects — Admin Portal
              </span>
            </div>
            <a
              href="https://www.hashanprojects.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              View Storefront
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </header>

        <main>
          <Routes>
            <Route path="/" element={<AdminPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
