import { Link } from 'react-router-dom';
import { dataClient } from '../../data/dataClient';
import { useAsync } from '../../lib/useAsync';
import { Drop, Phone, Alert, Close, Heart, Lock } from '../../components/icons';
import { ageFromBirth, formatAbha, formatDate } from '../../lib/format';

const SEV_RANK = { severe: 0, moderate: 1, mild: 2 } as const;

const panel: React.CSSProperties = {
  background: 'color-mix(in srgb, var(--emergency-paper) 6%, transparent)',
  border: '1px solid var(--emergency-line)',
  borderRadius: 16,
};

export function EmergencyMode() {
  const { data: card, loading } = useAsync(() => dataClient.getCriticalCard());

  return (
    <div className="emergency-scope min-h-screen">
      <div className="mx-auto max-w-5xl px-5 py-6 sm:px-8">
        {/* header */}
        <div className="reveal-fade flex items-center gap-3">
          <span
            className="grid h-10 w-10 place-items-center rounded-full"
            style={{ background: 'var(--emergency-accent)', color: 'var(--emergency-bg)', animation: 'pulse-ring 1.8s ease-out infinite' }}
          >
            <Alert size={20} />
          </span>
          <div>
            <div className="font-display text-lg font-semibold leading-none" style={{ color: 'var(--emergency-accent)' }}>
              Emergency Access
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[0.72rem]" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 65%, transparent)' }}>
              <Lock size={12} /> Read-only · this access is logged &amp; disclosed to the patient
            </div>
          </div>
          <Link
            to="/"
            className="btn ml-auto flex items-center gap-2 rounded-full px-4 py-2 text-[0.82rem] font-semibold"
            style={{ border: '1px solid var(--emergency-line)', color: 'var(--emergency-paper)' }}
          >
            <Close size={15} /> Exit
          </Link>
        </div>

        {loading || !card ? (
          <div className="mt-8 h-64 animate-pulse rounded-2xl" style={{ background: 'color-mix(in srgb, var(--emergency-paper) 8%, transparent)' }} />
        ) : (
          <>
            {/* identity */}
            <div className="reveal mt-7 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="eyebrow" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 55%, transparent)' }}>
                  Patient
                </div>
                <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl" style={{ color: 'var(--emergency-paper)' }}>
                  {card.patient.name}
                </h1>
                <div className="mt-1 text-[0.95rem]" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 70%, transparent)' }}>
                  {ageFromBirth(card.patient.birthDate)} yrs · {card.patient.gender} ·{' '}
                  <span className="font-mono">{formatAbha(card.patient.abhaNumber)}</span>
                </div>
              </div>
              {card.organDonor && (
                <span className="flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.8rem] font-semibold" style={{ border: '1px solid var(--emergency-line)', color: 'var(--emergency-accent)' }}>
                  <Heart size={14} /> Organ donor
                </span>
              )}
            </div>

            {/* the two most life-critical fields, oversized */}
            <div className="reveal mt-5 grid gap-4 md:grid-cols-2" style={{ animationDelay: '60ms' }}>
              <div className="flex items-center gap-5 p-6" style={panel}>
                <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full" style={{ background: 'var(--emergency-accent)', color: 'var(--emergency-bg)' }}>
                  <Drop size={40} />
                </span>
                <div>
                  <div className="eyebrow" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 60%, transparent)' }}>
                    Blood group
                  </div>
                  <div className="font-display text-6xl font-semibold leading-none" style={{ color: 'var(--emergency-paper)' }}>
                    {card.patient.bloodGroup}
                  </div>
                </div>
              </div>

              <div className="p-6" style={panel}>
                <div className="mb-3 flex items-center gap-2">
                  <Alert size={16} style={{ color: 'var(--emergency-accent)' }} />
                  <span className="eyebrow" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 60%, transparent)' }}>
                    Allergies
                  </span>
                </div>
                <div className="space-y-2">
                  {[...card.allergies].sort((a, b) => SEV_RANK[a.severity] - SEV_RANK[b.severity]).map((a) => (
                    <div key={a.substance} className="flex items-center justify-between gap-3">
                      <span className="font-display text-2xl font-semibold" style={{ color: a.severity === 'severe' ? 'var(--emergency-accent)' : 'var(--emergency-paper)' }}>
                        {a.substance}
                      </span>
                      <span
                        className="chip rounded-full px-2.5 py-1 text-[0.6rem]"
                        style={{
                          color: a.severity === 'severe' ? 'var(--emergency-bg)' : 'var(--emergency-paper)',
                          background: a.severity === 'severe' ? 'var(--emergency-accent)' : 'color-mix(in srgb, var(--emergency-paper) 14%, transparent)',
                        }}
                      >
                        {a.reaction} · {a.severity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* conditions / meds / contacts */}
            <div className="reveal mt-4 grid gap-4 md:grid-cols-3" style={{ animationDelay: '120ms' }}>
              <div className="p-5" style={panel}>
                <div className="eyebrow mb-3" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 60%, transparent)' }}>
                  Conditions
                </div>
                <ul className="space-y-2">
                  {card.conditions.map((c) => (
                    <li key={c} className="text-[1.05rem] font-medium" style={{ color: 'var(--emergency-paper)' }}>
                      {c}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5" style={panel}>
                <div className="eyebrow mb-3" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 60%, transparent)' }}>
                  Current medications
                </div>
                <ul className="space-y-2">
                  {card.medications.map((m) => (
                    <li key={m.name} style={{ color: 'var(--emergency-paper)' }}>
                      <span className="text-[1.02rem] font-medium">{m.name}</span>
                      <span className="ml-1 text-[0.8rem]" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 65%, transparent)' }}>
                        {[m.dose, m.frequency].filter(Boolean).join(' · ')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5" style={panel}>
                <div className="eyebrow mb-3" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 60%, transparent)' }}>
                  Emergency contacts
                </div>
                <ul className="space-y-2.5">
                  {card.contacts.map((ct) => (
                    <li key={ct.name} className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[0.98rem] font-medium" style={{ color: 'var(--emergency-paper)' }}>
                          {ct.name}
                        </div>
                        <div className="text-[0.74rem]" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 60%, transparent)' }}>
                          {ct.relation} · <span className="font-mono">{ct.phone}</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => e.preventDefault()}
                        className="btn grid h-10 w-10 place-items-center rounded-full"
                        style={{ background: 'var(--emergency-accent)', color: 'var(--emergency-bg)' }}
                        aria-label={`Call ${ct.name}`}
                      >
                        <Phone size={17} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-6 text-center font-mono text-[0.72rem]" style={{ color: 'color-mix(in srgb, var(--emergency-paper) 50%, transparent)' }}>
              Critical dataset as of {formatDate(card.asOf)} · Break-glass access · DigiHealth · full record remains sealed
            </p>
          </>
        )}
      </div>
    </div>
  );
}
