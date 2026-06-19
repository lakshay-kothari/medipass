import { Check, FileScan, Sparkle, Upload } from '../../components/icons';

const STAGES = [
  { key: 'upload', label: 'Uploaded', Icon: Upload },
  { key: 'scan', label: 'Scan & OCR', Icon: FileScan },
  { key: 'extract', label: 'AI extraction', Icon: Sparkle },
  { key: 'ready', label: 'Ready to review', Icon: Check },
] as const;

/** Staged pipeline visual. `stage` = index of the currently-active step (0..3). */
export function ExtractionPipeline({ stage }: { stage: number }) {
  return (
    <div className="flex items-center justify-between gap-1">
      {STAGES.map((s, i) => {
        const done = i < stage;
        const active = i === stage;
        const color = done ? 'var(--signal-normal)' : active ? 'var(--evergreen)' : 'var(--line)';
        const textColor = done || active ? 'var(--ink)' : 'var(--ink-soft)';
        return (
          <div key={s.key} className="flex flex-1 items-center gap-2">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className="grid h-9 w-9 place-items-center rounded-full border-2 bg-paper-2 transition-colors"
                style={{ borderColor: color, color }}
              >
                {done ? <Check size={16} /> : <s.Icon size={16} className={active ? 'animate-pulse' : ''} />}
              </span>
              <span className="text-center text-[0.64rem] font-medium leading-tight" style={{ color: textColor }}>
                {s.label}
              </span>
            </div>
            {i < STAGES.length - 1 && (
              <div className="mb-5 h-0.5 flex-1 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: done ? '100%' : '0%', background: 'var(--signal-normal)' }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
