import { useState } from 'react';
import type { ExtractedItem } from '../../types';
import { ConfidenceMeter } from '../../components/ConfidenceMeter';
import { Check, Pencil, Trash } from '../../components/icons';

const STATUS_STYLE: Record<string, { ring: string; chip: string; label: string; color: string }> = {
  verified: { ring: 'border-signal-normal/40 bg-signal-normal/[0.06]', chip: 'bg-signal-normal/12 text-signal-normal', label: 'Verified', color: 'var(--signal-normal)' },
  edited: { ring: 'border-signal-low/40 bg-signal-low/[0.06]', chip: 'bg-signal-low/12 text-signal-low', label: 'Edited', color: 'var(--signal-low)' },
  rejected: { ring: 'border-line bg-paper opacity-60', chip: 'bg-line text-ink-soft', label: 'Rejected', color: 'var(--ink-soft)' },
  pending: { ring: 'hairline bg-paper-2', chip: '', label: '', color: 'var(--ink)' },
};

export function ReviewItem({ item, onChange }: { item: ExtractedItem; onChange: (next: ExtractedItem) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.value);
  const s = STATUS_STYLE[item.status];
  const settled = item.status === 'verified' || item.status === 'edited' || item.status === 'rejected';

  return (
    <div className={`rounded-[12px] border p-3.5 transition-colors ${s.ring}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="chip rounded-full bg-evergreen/8 px-2 py-0.5 text-[0.54rem] text-evergreen-deep">{item.targetType}</span>
            <span className="text-[0.78rem] text-ink-soft">{item.label}</span>
            {item.code && <span className="font-mono text-[0.64rem] text-ink-soft">· {item.code.system} {item.code.code}</span>}
          </div>

          {editing ? (
            <div className="mt-1.5 flex items-center gap-2">
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="w-full rounded-md border border-evergreen bg-paper-2 px-2.5 py-1.5 font-mono text-[0.9rem] text-ink focus:outline-none"
              />
              <button
                onClick={() => {
                  onChange({ ...item, value: draft, status: 'edited' });
                  setEditing(false);
                }}
                className="btn rounded-md bg-evergreen px-3 py-1.5 text-[0.74rem] font-semibold text-paper-2"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setDraft(item.value);
                  setEditing(false);
                }}
                className="btn rounded-md border border-line px-3 py-1.5 text-[0.74rem] text-ink-soft"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className={`mt-1 font-mono text-[1rem] font-medium ${item.status === 'rejected' ? 'text-ink-soft line-through' : 'text-ink'}`}>
              {item.value}
            </div>
          )}

          {item.sourceSnippet && (
            <div className="mt-1.5 text-[0.7rem] text-ink-soft">
              <span className="opacity-70">read from</span> <span className="font-mono">“{item.sourceSnippet}”</span>
              {item.page ? ` · p.${item.page}` : ''}
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <ConfidenceMeter value={item.confidence} showLabel={false} />
          {settled ? (
            <div className="flex items-center gap-1.5">
              <span className={`chip rounded-full px-2.5 py-1 text-[0.56rem] ${s.chip}`}>{s.label}</span>
              <button onClick={() => onChange({ ...item, status: 'pending' })} className="text-[0.68rem] text-ink-soft underline hover:text-ink">
                undo
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onChange({ ...item, status: 'verified' })}
                className="btn flex items-center gap-1 rounded-full bg-signal-normal px-2.5 py-1.5 text-[0.7rem] font-semibold text-paper-2"
                title="Verify"
              >
                <Check size={13} /> Verify
              </button>
              <button
                onClick={() => {
                  setDraft(item.value);
                  setEditing(true);
                }}
                className="btn grid h-7 w-7 place-items-center rounded-full border border-line text-ink-soft hover:text-ink"
                title="Edit"
              >
                <Pencil size={13} />
              </button>
              <button
                onClick={() => onChange({ ...item, status: 'rejected' })}
                className="btn grid h-7 w-7 place-items-center rounded-full border border-line text-ink-soft hover:border-signal-high/40 hover:text-signal-high"
                title="Reject"
              >
                <Trash size={13} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
