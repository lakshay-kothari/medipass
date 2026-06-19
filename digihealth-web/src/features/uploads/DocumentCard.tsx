import type { UploadedDocument } from '../../types';
import { TypeIcon, ChevronRight, Check, Alert, Clock } from '../../components/icons';
import { formatDate, relativeFromNow } from '../../lib/format';
import { KIND_LABEL, STATUS_LABEL, formatBytes } from './lib';

function StatusBadge({ doc }: { doc: UploadedDocument }) {
  const pending = doc.items.filter((i) => i.status === 'pending').length;
  if (doc.status === 'completed') {
    return (
      <span className="chip inline-flex items-center gap-1 rounded-full bg-signal-normal/12 px-2.5 py-1 text-[0.56rem] text-signal-normal">
        <Check size={11} /> {STATUS_LABEL.completed}
      </span>
    );
  }
  if (doc.status === 'failed') {
    return (
      <span className="chip inline-flex items-center gap-1 rounded-full bg-signal-high/12 px-2.5 py-1 text-[0.56rem] text-signal-high">
        <Alert size={11} /> {STATUS_LABEL.failed}
      </span>
    );
  }
  return (
    <span className="chip inline-flex items-center gap-1 rounded-full bg-signal-low/12 px-2.5 py-1 text-[0.56rem] text-signal-low">
      <Clock size={11} /> {pending} to review
    </span>
  );
}

export function DocumentCard({
  doc,
  selected,
  onSelect,
}: {
  doc: UploadedDocument;
  selected: boolean;
  onSelect: (doc: UploadedDocument) => void;
}) {
  const disabled = doc.status === 'failed';
  return (
    <button
      onClick={() => !disabled && onSelect(doc)}
      className={[
        'group flex w-full items-center gap-3 rounded-[12px] border p-3.5 text-left transition-all',
        selected ? 'border-evergreen bg-evergreen-soft shadow-card' : 'hairline bg-paper-2 hover:border-evergreen/40',
        disabled ? 'cursor-not-allowed opacity-70' : '',
      ].join(' ')}
    >
      <span className={`dot-${doc.derivedEvent.type} grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper`} style={{ color: 'var(--accent)' }}>
        <TypeIcon type={doc.derivedEvent.type} size={19} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-mono text-[0.82rem] text-ink">{doc.fileName}</span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.7rem] text-ink-soft">
          <span>{KIND_LABEL[doc.kind]}</span>
          <span>· {formatBytes(doc.sizeBytes)}</span>
          <span>· uploaded {relativeFromNow(doc.uploadedAt)}</span>
          {doc.derivedEvent.date && doc.status !== 'failed' && <span>· dated {formatDate(doc.derivedEvent.date)}</span>}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <StatusBadge doc={doc} />
        {!disabled && <ChevronRight size={15} className="text-ink-soft transition-transform group-hover:translate-x-0.5" />}
      </div>
    </button>
  );
}
