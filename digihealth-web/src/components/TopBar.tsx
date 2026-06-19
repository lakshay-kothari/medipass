import { NavLink } from 'react-router-dom';
import { Alert, Heart } from './icons';

function Tab({ to, label, end }: { to: string; label: string; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        [
          'btn px-4 py-2 text-[0.82rem] tracking-wide',
          isActive ? 'bg-evergreen text-paper-2 shadow-card' : 'text-ink-soft hover:text-ink',
        ].join(' ')
      }
    >
      {label}
    </NavLink>
  );
}

export function TopBar() {
  return (
    <header className="sticky top-0 z-30 border-b hairline bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3.5 sm:px-8">
        <NavLink to="/" className="group flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-evergreen text-paper-2 shadow-card transition-transform group-hover:-translate-y-0.5">
            <Heart size={18} />
          </span>
          <span className="leading-none">
            <span className="block font-display text-[1.18rem] font-semibold tracking-tight text-ink">DigiHealth</span>
            <span className="eyebrow block pt-0.5">Health Passport</span>
          </span>
        </NavLink>

        <nav className="ml-auto flex items-center gap-1 rounded-full border hairline bg-paper-2/70 p-1">
          <Tab to="/" label="Passport" end />
          <Tab to="/uploads" label="Add records" />
          <Tab to="/doctor" label="Doctor view" />
        </nav>

        <NavLink
          to="/emergency"
          className="btn flex items-center gap-2 rounded-full border border-signal-high/40 bg-signal-high/8 px-3.5 py-2 text-[0.82rem] font-semibold text-signal-high hover:bg-signal-high hover:text-paper-2"
        >
          <Alert size={15} />
          <span className="hidden sm:inline">Emergency</span>
        </NavLink>
      </div>
    </header>
  );
}
