import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { buildCandidateFromRawText } from '../engine/resumeParser';
import type {
  CandidateRecord,
  PageId,
  QueuedResumeFile,
  UploadBatchResultItem,
} from '../types';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

interface ResumeUploadPageProps {
  existingUploaded: CandidateRecord[];
  onAddAnalyzedCandidates: (newCandidates: CandidateRecord[]) => void;
  onClearUploaded: () => void;
  onNavigate: (page: PageId) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResumeUploadPage({
  existingUploaded,
  onAddAnalyzedCandidates,
  onClearUploaded,
  onNavigate,
}: ResumeUploadPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [queue, setQueue] = useState<QueuedResumeFile[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [batchResults, setBatchResults] = useState<UploadBatchResultItem[]>([]);

  const enqueueFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setGlobalError(null);

    const existingNames = new Set([
      ...queue.map((q) => q.name.toLowerCase()),
      ...existingUploaded.map((c) => c.fileName.toLowerCase()),
    ]);

    const additions: QueuedResumeFile[] = [];
    const duplicateNotices: string[] = [];

    Array.from(fileList).forEach((file) => {
      const lowerName = file.name.toLowerCase();
      if (existingNames.has(lowerName)) {
        duplicateNotices.push(file.name);
        return;
      }
      existingNames.add(lowerName);

      const isPdf = lowerName.endsWith('.pdf');
      const isDocx = lowerName.endsWith('.docx');
      const ext: QueuedResumeFile['extension'] = isPdf
        ? 'pdf'
        : isDocx
        ? 'docx'
        : 'invalid';

      let validationError: string | undefined;
      if (ext === 'invalid') {
        validationError = 'Unsupported format (only .pdf and .docx allowed)';
      } else if (file.size === 0) {
        validationError = 'File is empty (0 bytes)';
      } else if (file.size > MAX_FILE_BYTES) {
        validationError = 'Exceeds 10 MB maximum file size';
      }

      additions.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        name: file.name,
        sizeBytes: file.size,
        extension: ext,
        validationError,
      });
    });

    if (duplicateNotices.length > 0) {
      setGlobalError(
        `Skipped duplicate file(s) already queued or analysed: ${duplicateNotices.join(', ')}`
      );
    }

    if (additions.length > 0) {
      setQueue((prev) => [...prev, ...additions]);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    enqueueFiles(e.dataTransfer.files);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    enqueueFiles(e.target.files);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeQueuedFile = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const validFiles = queue.filter((q) => !q.validationError);

  const handleStartAnalysis = async () => {
    if (validFiles.length === 0) {
      setGlobalError('Add at least one valid PDF or DOCX resume before starting analysis.');
      return;
    }

    setIsAnalyzing(true);
    setGlobalError(null);
    setBatchResults([]);

    try {
      const formData = new FormData();
      validFiles.forEach((item) => {
        formData.append('files', item.file);
      });

      const response = await fetch('/api/parse-resumes', {
        method: 'POST',
        body: formData,
      });

      const payload = (await response.json()) as {
        error?: string;
        results?: Array<{
          fileName: string;
          fileType: 'pdf' | 'docx' | 'unknown';
          sizeBytes: number;
          status: 'ok' | 'error';
          rawText: string;
          error?: string;
        }>;
      };

      if (!response.ok || !payload.results) {
        throw new Error(payload.error || 'Resume extraction request failed.');
      }

      const newlyAnalyzed: CandidateRecord[] = [];
      const resultsLog: UploadBatchResultItem[] = [];
      let nextSeq = existingUploaded.length + 1;

      for (const item of payload.results) {
        if (item.status === 'ok' && item.rawText.trim().length > 0) {
          const candidateId = `UPL-${String(nextSeq).padStart(3, '0')}`;
          nextSeq += 1;
          const record = buildCandidateFromRawText({
            id: candidateId,
            rawText: item.rawText,
            fileName: item.fileName,
            fileType: item.fileType === 'pdf' ? 'pdf' : 'docx',
            sourceType: 'uploaded-resume',
          });
          newlyAnalyzed.push(record);
          resultsLog.push({
            fileName: item.fileName,
            fileType: item.fileType,
            sizeBytes: item.sizeBytes,
            status: 'ok',
            candidateId: record.id,
            candidateName: record.name,
          });
        } else {
          resultsLog.push({
            fileName: item.fileName,
            fileType: item.fileType,
            sizeBytes: item.sizeBytes,
            status: 'error',
            error: item.error || 'Could not extract readable text from file.',
          });
        }
      }

      if (newlyAnalyzed.length > 0) {
        onAddAnalyzedCandidates(newlyAnalyzed);
      }

      // Remove successfully processed files from queue; keep failed/invalid ones visible if any
      const succeededNames = new Set(
        resultsLog.filter((r) => r.status === 'ok').map((r) => r.fileName.toLowerCase())
      );
      setQueue((prev) =>
        prev.filter((q) => !succeededNames.has(q.name.toLowerCase()))
      );
      setBatchResults(resultsLog);
    } catch (err) {
      setGlobalError(
        err instanceof Error ? err.message : 'Unable to process uploaded files.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-[#FFF1F2]">
            Upload Candidate Resumes
          </h2>
          <p className="text-sm text-[#D6BFC5]">
            Upload multiple PDF or DOCX resumes (max 10 MB per file). Uploaded resumes are stored only in your current browser session.
          </p>
        </div>
        {existingUploaded.length > 0 && (
          <button
            type="button"
            onClick={onClearUploaded}
            className="inline-flex items-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-3.5 py-2 text-xs font-medium text-[#D6BFC5] transition-colors hover:border-[#E63946] hover:text-[#FFF1F2] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5 text-[#FF6B6B]" />
            Clear Analysed Resumes ({existingUploaded.length})
          </button>
        )}
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
          isDragging
            ? 'border-[#E63946] bg-[#650D1B]/30'
            : 'border-[#57303D] bg-[#321923] hover:border-[#FF6B6B]/60'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx"
          onChange={handleInputChange}
          className="hidden"
          aria-label="Select PDF or DOCX resume files"
        />
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-[#57303D] bg-[#25121A] text-[#FF6B6B]">
          <UploadCloud className="h-7 w-7" />
        </div>
        <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
          Drag and drop PDF or DOCX resumes here
        </h3>
        <p className="mt-1.5 text-xs text-[#D6BFC5]">
          Supports batch selection · Duplicate filenames automatically skipped · Max 10 MB each
        </p>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-5 py-2.5 text-xs font-semibold text-[#FFF1F2] transition-colors hover:bg-[#B91C32] whitespace-nowrap cursor-pointer"
        >
          Browse Resume Files
        </button>
      </div>

      {globalError && (
        <div className="flex items-start gap-3 rounded-xl border border-[#E63946]/60 bg-[#650D1B]/35 px-4 py-3 text-xs text-[#FFF1F2]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]" />
          <span>{globalError}</span>
        </div>
      )}

      {/* File Queue */}
      {queue.length > 0 && (
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
                Queued Files ({queue.length})
              </h3>
              <p className="text-xs text-[#D6BFC5]">
                {validFiles.length} valid file(s) ready for text extraction and NLP analysis
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setQueue([])}
                disabled={isAnalyzing}
                className="rounded-lg border border-[#57303D] bg-[#25121A] px-3.5 py-2 text-xs font-medium text-[#D6BFC5] transition-colors hover:text-[#FFF1F2] disabled:opacity-50 cursor-pointer"
              >
                Clear Queue
              </button>
              <button
                type="button"
                onClick={handleStartAnalysis}
                disabled={isAnalyzing || validFiles.length === 0}
                className="inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-4 py-2 text-xs font-semibold text-[#FFF1F2] transition-colors hover:bg-[#B91C32] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Extracting & Analysing...
                  </>
                ) : (
                  <>Start Resume Analysis ({validFiles.length})</>
                )}
              </button>
            </div>
          </div>

          <div className="divide-y divide-[#57303D] rounded-lg border border-[#57303D] bg-[#25121A]">
            {queue.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText
                    className={`h-4 w-4 shrink-0 ${
                      item.validationError ? 'text-[#FF6B6B]' : 'text-[#34D399]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="font-medium text-[#FFF1F2] truncate">{item.name}</div>
                    <div className="text-[11px] text-[#D6BFC5]">
                      <span className="font-mono tabular-nums">
                        {formatFileSize(item.sizeBytes)}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.extension.toUpperCase()}</span>
                      {item.validationError ? (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-[#FF6B6B]">{item.validationError}</span>
                        </>
                      ) : (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-[#34D399]">Ready to analyse</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeQueuedFile(item.id)}
                  className="rounded-md p-1.5 text-[#D6BFC5] transition-colors hover:bg-[#321923] hover:text-[#FF6B6B] cursor-pointer"
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Extraction Batch Results */}
      {batchResults.length > 0 && (
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
                Extraction & Processing Summary
              </h3>
              <p className="text-xs text-[#D6BFC5]">
                {batchResults.filter((r) => r.status === 'ok').length} succeeded ·{' '}
                {batchResults.filter((r) => r.status === 'error').length} failed
              </p>
            </div>
            {existingUploaded.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('analysis')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-4 py-2 text-xs font-semibold text-[#FFF1F2] transition-colors hover:bg-[#B91C32] whitespace-nowrap cursor-pointer"
              >
                Open Resume Analysis
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="divide-y divide-[#57303D] rounded-lg border border-[#57303D] bg-[#25121A]">
            {batchResults.map((res, i) => (
              <div key={`${res.fileName}-${i}`} className="flex items-start gap-3 px-4 py-3 text-xs">
                {res.status === 'ok' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-[#FFF1F2]">{res.fileName}</div>
                  {res.status === 'ok' ? (
                    <div className="mt-0.5 text-[#34D399]">
                      Extracted & analysed as {res.candidateName} ({res.candidateId})
                    </div>
                  ) : (
                    <div className="mt-0.5 text-[#FF6B6B]">{res.error}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Already Analysed Uploaded Resumes List */}
      {existingUploaded.length > 0 && (
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
              Analysed Session Resumes ({existingUploaded.length})
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('analysis')}
              className="text-xs font-medium text-[#FF6B6B] hover:text-[#FFF1F2] cursor-pointer"
            >
              Inspect Profiles →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {existingUploaded.map((c) => (
              <div
                key={c.id}
                className="rounded-lg border border-[#57303D] bg-[#25121A] px-3.5 py-3 text-xs"
              >
                <div className="font-medium text-[#FFF1F2] truncate">{c.name}</div>
                <div className="mt-0.5 text-[#D6BFC5] truncate">
                  {c.fileName} · {c.allSkills.length} skills
                </div>
                <div className="mt-1 text-[11px] text-[#FF6B6B] truncate">
                  {c.domainClassification.predictedDomain}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
