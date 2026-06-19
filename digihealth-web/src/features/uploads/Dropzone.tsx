import { useRef, useState } from 'react';
import type { UploadedDocument } from '../../types';
import { dataClient } from '../../data/dataClient';
import { Upload } from '../../components/icons';
import { ExtractionPipeline } from './ExtractionPipeline';

export function Dropzone({ onIngested }: { onIngested: (doc: UploadedDocument) => void }) {
  const [stage, setStage] = useState<number | null>(null);
  const [fileName, setFileName] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);

  function process(file: File) {
    setFileName(file.name);
    setStage(0);
    timers.current.forEach(clearTimeout);
    timers.current = [];
    timers.current.push(window.setTimeout(() => setStage(1), 700));
    timers.current.push(window.setTimeout(() => setStage(2), 1600));
    timers.current.push(window.setTimeout(() => setStage(3), 2500));
    timers.current.push(
      window.setTimeout(async () => {
        const doc = await dataClient.ingestUpload({ name: file.name, type: file.type, size: file.size });
        onIngested(doc);
        setStage(null);
        setFileName('');
      }, 3100),
    );
  }

  function onPick(files: FileList | null) {
    const f = files?.[0];
    if (f) process(f);
  }

  if (stage !== null) {
    return (
      <div className="surface p-6">
        <div className="mb-4 flex items-center gap-2 text-[0.82rem] text-ink-soft">
          <span className="font-mono text-ink">{fileName}</span>
          <span>· processing…</span>
        </div>
        <ExtractionPipeline stage={stage} />
        <p className="mt-4 text-center text-[0.72rem] text-ink-soft">
          Simulated pipeline — in production this runs malware scan → OCR → AI extraction → terminology mapping.
        </p>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        onPick(e.dataTransfer.files);
      }}
      className={[
        'surface flex flex-col items-center justify-center gap-3 border-2 border-dashed p-8 text-center transition-colors',
        dragging ? 'border-evergreen bg-evergreen-soft' : 'border-line',
      ].join(' ')}
      style={{ borderStyle: 'dashed' }}
    >
      <span className="grid h-14 w-14 place-items-center rounded-full bg-evergreen-soft text-evergreen">
        <Upload size={26} />
      </span>
      <div>
        <div className="font-display text-lg font-semibold text-ink">Add a medical document</div>
        <p className="mt-1 text-[0.84rem] text-ink-soft">
          Drag &amp; drop, or browse. PDF, image, or scan — lab reports, prescriptions, discharge
          summaries, vaccination cards, and more.
        </p>
      </div>
      <button
        onClick={() => inputRef.current?.click()}
        className="btn rounded-full bg-evergreen px-5 py-2.5 text-[0.86rem] font-semibold text-paper-2 hover:bg-evergreen-deep"
      >
        Browse files
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.tiff,.webp,image/*,application/pdf"
        className="hidden"
        onChange={(e) => onPick(e.target.files)}
      />
      <p className="text-[0.7rem] text-ink-soft">Nothing is added to your record until you review &amp; verify it.</p>
    </div>
  );
}
