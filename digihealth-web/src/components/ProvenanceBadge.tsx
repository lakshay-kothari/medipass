import type { EventSource } from '../types';
import { ShieldPlus } from './icons';

/** Where a record came from + the consent it travelled under. Trust as a feature. */
export function ProvenanceBadge({ source, compact = false }: { source: EventSource; compact?: boolean }) {
  const isSelf = source.consentArtefactId === 'self';
  return (
    <span
      className="inline-flex items-center gap-1.5 text-ink-soft"
      title={
        source.consentArtefactId && !isSelf
          ? `Source: ${source.system} · Consent ${source.consentArtefactId}`
          : `Source: ${source.system}`
      }
    >
      <ShieldPlus size={13} className={isSelf ? 'text-gold' : 'text-evergreen'} />
      <span className="text-[0.72rem] leading-none">{source.system}</span>
      {!compact && source.consentArtefactId && !isSelf && (
        <span className="chip text-[0.6rem] text-ink-soft/80 hidden sm:inline">· {source.consentArtefactId}</span>
      )}
    </span>
  );
}
