import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ExtractedItem, UploadedDocument } from '../../types';
import { dataClient } from '../../data/dataClient';
import { Dropzone } from './Dropzone';
import { DocumentCard } from './DocumentCard';
import { ReviewItem } from './ReviewItem';
import { ConfidenceMeter } from '../../components/ConfidenceMeter';
import { Check, External, ShieldPlus, Sparkle, Alert } from '../../components/icons';
import { KIND_LABEL } from './lib';
import { formatDate } from '../../lib/format';

export function UploadsPage() {
  const navigate = useNavigate();
  const [uploads, setUploads] = useState<UploadedDocument[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [items, setItems] = useState<ExtractedItem[]>([]);
  const [committed, setCommitted] = useState(false);

  async function load(preferredId?: string) {
    const docs = await dataClient.getUploads();
    setUploads(docs);
    const sel =
      preferredId ??
      docs.find((d) => d.status === 'ready_for_review')?.id ??
      docs.find((d) => d.status !== 'failed')?.id ??
      null;
    setSelectedId(sel);
    const doc = docs.find((d) => d.id === sel);
    setItems(doc ? doc.items.map((i) => ({ ...i })) : []);
    setCommitted(doc?.status === 'completed');
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedDoc = uploads?.find((d) => d.id === selectedId) ?? null;
  const verifiedCount = items.filter((i) => i.status === 'verified' || i.status === 'edited').length;
  const pendingTotal = (uploads ?? []).reduce((n, d) => n + d.items.filter((i) => i.status === 'pending').length, 0);

  function select(doc: UploadedDocument) {
    setSelectedId(doc.id);
    setItems(doc.items.map((i) => ({ ...i })));
    setCommitted(doc.status === 'completed');
  }

  function updateItem(next: ExtractedItem) {
    setItems((arr) => arr.map((i) => (i.id === next.id ? next : i)));
  }

  function verifyAllHighConfidence() {
    setItems((arr) => arr.map((i) => (i.status === 'pending' && i.confidence >= 0.85 ? { ...i, status: 'verified' } : i)));
  }

  async function commit() {
    if (!selectedId) return;
    await dataClient.saveReview(selectedId, items, true);
    await load(selectedId);
    setCommitted(true);
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <ShieldPlus size={18} className="text-evergreen" />
          <span className="eyebrow">Patient-Contributed Records · a secondary source</span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Add your records</h1>
        <p className="mt-1 max-w-2xl text-[0.92rem] text-ink-soft">
          Upload historical documents — PDFs, scans, photos. We extract the medical information
          with OCR + AI, then <strong>you review and verify</strong> it before anything is added to
          your record. {pendingTotal > 0 && <span className="text-ink">· {pendingTotal} items waiting for review.</span>}
        </p>
      </div>

      <Dropzone onIngested={(doc) => load(doc.id)} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_1fr]">
        {/* document list */}
        <div className="space-y-2.5">
          <div className="eyebrow">Your uploads</div>
          {!uploads ? (
            <div className="h-20 animate-pulse rounded-[12px] bg-line/40" />
          ) : (
            uploads.map((d) => <DocumentCard key={d.id} doc={d} selected={d.id === selectedId} onSelect={select} />)
          )}
        </div>

        {/* review panel */}
        <div>
          {!selectedDoc ? (
            <div className="surface grid h-full place-items-center p-10 text-center text-ink-soft">
              Select a document to review its extracted information.
            </div>
          ) : (
            <div className="surface p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b hairline pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkle size={16} className="text-evergreen" />
                    <h2 className="font-display text-xl font-semibold text-ink">Review extracted information</h2>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[0.78rem] text-ink-soft">
                    <span className="font-mono">{selectedDoc.fileName}</span>
                    <span>· {KIND_LABEL[selectedDoc.kind]}</span>
                    {selectedDoc.derivedEvent.date && <span>· {formatDate(selectedDoc.derivedEvent.date)}</span>}
                  </div>
                </div>
                {selectedDoc.ocrConfidence !== undefined && (
                  <div className="text-right">
                    <div className="eyebrow mb-1">OCR quality</div>
                    <ConfidenceMeter value={selectedDoc.ocrConfidence} />
                  </div>
                )}
              </div>

              {committed ? (
                <div className="py-8 text-center">
                  <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-signal-normal/12 text-signal-normal">
                    <Check size={26} />
                  </span>
                  <h3 className="font-display text-lg font-semibold text-ink">Added to your record</h3>
                  <p className="mx-auto mt-1 max-w-sm text-[0.86rem] text-ink-soft">
                    The verified information now appears on your Unified Timeline, tagged as
                    patient-contributed and linked back to <span className="font-mono">{selectedDoc.fileName}</span>.
                  </p>
                  <button
                    onClick={() => navigate('/')}
                    className="btn mt-4 inline-flex items-center gap-2 rounded-full border border-evergreen/30 bg-evergreen-soft px-4 py-2 text-[0.84rem] font-semibold text-evergreen-deep hover:bg-evergreen hover:text-paper-2"
                  >
                    View on timeline <External size={15} />
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="flex items-center gap-2 py-8 text-ink-soft">
                  <Alert size={16} className="text-signal-high" /> No information could be extracted — try re-uploading a clearer copy or enter it manually.
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2 py-3">
                    <span className="text-[0.78rem] text-ink-soft">
                      {verifiedCount} of {items.length} kept
                    </span>
                    <button onClick={verifyAllHighConfidence} className="text-[0.78rem] font-medium text-evergreen hover:underline">
                      Verify all high-confidence
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {items.map((it) => (
                      <ReviewItem key={it.id} item={it} onChange={updateItem} />
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t hairline pt-4">
                    <p className="max-w-xs text-[0.72rem] text-ink-soft">
                      Verified &amp; edited items are committed. Rejected items are discarded (kept in the audit trail).
                    </p>
                    <button
                      onClick={commit}
                      disabled={verifiedCount === 0}
                      className="btn inline-flex items-center gap-2 rounded-full bg-evergreen px-5 py-2.5 text-[0.86rem] font-semibold text-paper-2 enabled:hover:bg-evergreen-deep disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Check size={16} /> Add {verifiedCount || ''} to my record
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
