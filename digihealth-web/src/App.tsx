import { Outlet } from 'react-router-dom';
import { TopBar } from './components/TopBar';

export default function App() {
  return (
    <div className="flex min-h-full flex-col">
      <TopBar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 pt-7 sm:px-8">
        <Outlet />
      </main>
      <footer className="border-t hairline">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-5 text-[0.72rem] text-ink-soft sm:px-8">
          <span>
            DigiHealth — v1 prototype · <span className="font-mono">Unified Timeline · Emergency Mode · Doctor Dashboard</span>
          </span>
          <span className="font-mono">Synthetic data · no real PHI · ABDM / FHIR R4 aligned</span>
        </div>
      </footer>
    </div>
  );
}
