import type { Patient } from '../../types';
import { Guilloche } from '../../components/Guilloche';
import { Drop, ShieldPlus } from '../../components/icons';
import { ageFromBirth, formatAbha, formatDate } from '../../lib/format';

function Field({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div>
      <div className="eyebrow text-paper/55">{label}</div>
      <div className={`mt-0.5 text-[0.95rem] text-paper-2 ${mono ? 'font-mono tracking-tight' : 'font-medium'}`}>{value}</div>
    </div>
  );
}

export function PassportHeader({ patient }: { patient: Patient }) {
  const surname = patient.name.split(' ').slice(-1)[0].toUpperCase();
  const given = patient.name.split(' ').slice(0, -1).join(' ').toUpperCase();
  const mrz = `PD<IND<${surname}<<${given}`.padEnd(38, '<').slice(0, 38);
  const mrz2 = `${patient.abhaNumber.replace(/\D/g, '')}<<<IND<${patient.bloodGroup.replace('+', 'P').replace('-', 'N')}`.padEnd(38, '<').slice(0, 38);

  return (
    <section className="reveal surface relative overflow-hidden p-0" style={{ background: 'linear-gradient(135deg, var(--evergreen-deep), #0c4a3d 55%, #0e5847)' }}>
      <div className="text-paper-2/70">
        <Guilloche />
      </div>
      {/* gold edge */}
      <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: 'linear-gradient(90deg, transparent, var(--gold), transparent)' }} />

      <div className="relative z-[1] flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-stretch">
        {/* photo monogram */}
        <div className="flex shrink-0 flex-col items-center gap-3">
          <div className="grid h-28 w-24 place-items-center rounded-md border-2 border-gold/60 bg-evergreen-deep/60 shadow-inner sm:h-32 sm:w-28">
            <span className="font-display text-4xl font-semibold text-paper-2">{patient.initials}</span>
          </div>
          <span className="chip flex items-center gap-1 rounded-full border border-gold/40 px-2 py-1 text-[0.58rem] text-gold">
            <ShieldPlus size={11} /> ABHA Verified
          </span>
        </div>

        {/* identity */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-paper/60">
            <span className="eyebrow text-paper/60">DigiHealth · Lifelong Health Passport</span>
          </div>
          <h1 className="mt-1 font-display text-3xl font-semibold leading-tight text-paper-2 sm:text-[2.5rem]">
            {patient.name}
          </h1>

          <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            <Field label="ABHA Number" value={formatAbha(patient.abhaNumber)} mono />
            <Field label="ABHA Address" value={patient.abhaAddress} mono />
            <Field
              label="Blood Group"
              value={
                <span className="inline-flex items-center gap-1.5 text-gold">
                  <Drop size={15} />
                  <span className="font-mono text-base font-semibold">{patient.bloodGroup}</span>
                </span>
              }
            />
            <Field label="Date of Birth" value={`${formatDate(patient.birthDate)} · ${ageFromBirth(patient.birthDate)} yrs`} />
            <Field label="Sex" value={patient.gender} />
            <Field label="Issued" value="Govt. of India · ABDM" />
          </div>
        </div>
      </div>

      {/* machine-readable zone */}
      <div className="relative z-[1] border-t border-paper/10 bg-evergreen-deep/40 px-6 py-2.5 sm:px-8">
        <pre className="overflow-hidden whitespace-pre font-mono text-[0.62rem] leading-relaxed text-paper/45">{mrz}
{mrz2}</pre>
      </div>
    </section>
  );
}
