import { Link } from 'react-router-dom';
import { dataClient } from '../../data/dataClient';
import { useAsync } from '../../lib/useAsync';
import { PassportHeader } from './PassportHeader';
import { HealthSummaryCard } from '../summary/HealthSummaryCard';
import { Timeline } from '../timeline/Timeline';
import { Upload, ChevronRight } from '../../components/icons';

function ContributedCallout() {
  const { data: uploads } = useAsync(() => dataClient.getUploads());
  if (!uploads) return null;
  const pending = uploads.reduce((n, d) => n + d.items.filter((i) => i.status === 'pending').length, 0);

  return (
    <Link
      to="/uploads"
      className="reveal surface group flex items-center gap-4 p-4 transition-all hover:-translate-y-0.5 hover:shadow-lift sm:p-5"
      style={{ animationDelay: '40ms' }}
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-evergreen-soft text-evergreen">
        <Upload size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-display text-[1.05rem] font-semibold text-ink">Add your historical records</div>
        <p className="text-[0.82rem] text-ink-soft">
          {pending > 0
            ? `${pending} extracted item${pending === 1 ? '' : 's'} from your uploads are waiting for review.`
            : 'Upload old PDFs, scans, and photos — we extract and structure them for your review.'}
        </p>
      </div>
      {pending > 0 && (
        <span className="chip shrink-0 rounded-full bg-signal-low/12 px-2.5 py-1 text-[0.58rem] text-signal-low">{pending} to review</span>
      )}
      <ChevronRight size={18} className="shrink-0 text-ink-soft transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

export function PatientHome() {
  const { data: patient } = useAsync(() => dataClient.getPatient());

  return (
    <div className="space-y-7">
      {patient ? (
        <PassportHeader patient={patient} />
      ) : (
        <div className="h-56 animate-pulse rounded-[14px] bg-line/40" />
      )}

      <ContributedCallout />

      <HealthSummaryCard />

      <Timeline />
    </div>
  );
}
