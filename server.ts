import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB per file
const MAX_FILES_PER_BATCH = 20;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: MAX_FILES_PER_BATCH,
  },
});

interface ParsedResumeResponse {
  fileName: string;
  fileType: 'pdf' | 'docx' | 'unknown';
  sizeBytes: number;
  status: 'ok' | 'error';
  rawText: string;
  pageCount?: number;
  error?: string;
}

function hasPdfSignature(buffer: Buffer): boolean {
  return buffer.length >= 4 && buffer.subarray(0, 4).toString('ascii') === '%PDF';
}

function hasZipSignature(buffer: Buffer): boolean {
  return (
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07)
  );
}

async function extractPdfText(buffer: Buffer): Promise<{ text: string; pageCount: number }> {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    const cleaned = (result.text ?? '').replace(/\r\n/g, '\n').trim();
    const pageCount = typeof result.total === 'number' ? result.total : result.pages?.length ?? 1;
    return { text: cleaned, pageCount };
  } finally {
    await parser.destroy();
  }
}

async function extractDocxText(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return (result.value ?? '').replace(/\r\n/g, '\n').trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'TalentMatch AI' });
  });

  app.post(
    '/api/parse-resumes',
    (req: Request, res: Response, next: NextFunction) => {
      upload.array('files', MAX_FILES_PER_BATCH)(req, res, (err: unknown) => {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            res.status(400).json({
              error: 'One or more files exceed the 10 MB size limit.',
            });
            return;
          }
          if (err.code === 'LIMIT_FILE_COUNT') {
            res.status(400).json({
              error: `You can upload at most ${MAX_FILES_PER_BATCH} files in one batch.`,
            });
            return;
          }
          res.status(400).json({ error: err.message });
          return;
        }
        if (err) {
          res.status(500).json({ error: 'Unexpected upload error occurred.' });
          return;
        }
        next();
      });
    },
    async (req: Request, res: Response) => {
      const files = (req.files as Express.Multer.File[] | undefined) ?? [];

      if (files.length === 0) {
        res.status(400).json({ error: 'No resume files were received.' });
        return;
      }

      const results: ParsedResumeResponse[] = [];

      for (const file of files) {
        const originalName = file.originalname || 'unknown_file';
        const ext = path.extname(originalName).toLowerCase();

        if (!file.buffer || file.buffer.length === 0) {
          results.push({
            fileName: originalName,
            fileType: ext === '.pdf' ? 'pdf' : ext === '.docx' ? 'docx' : 'unknown',
            sizeBytes: file.size || 0,
            status: 'error',
            rawText: '',
            error: 'File is empty (0 bytes) and cannot be analysed.',
          });
          continue;
        }

        if (ext === '.pdf') {
          if (!hasPdfSignature(file.buffer)) {
            results.push({
              fileName: originalName,
              fileType: 'pdf',
              sizeBytes: file.size,
              status: 'error',
              rawText: '',
              error: 'Invalid or corrupted PDF header. Please upload a valid PDF document.',
            });
            continue;
          }

          try {
            const { text, pageCount } = await extractPdfText(file.buffer);
            if (!text || text.length < 20) {
              results.push({
                fileName: originalName,
                fileType: 'pdf',
                sizeBytes: file.size,
                status: 'error',
                rawText: text,
                pageCount,
                error:
                  'No selectable text found in PDF (it may be a scanned image or blank document).',
              });
              continue;
            }
            results.push({
              fileName: originalName,
              fileType: 'pdf',
              sizeBytes: file.size,
              status: 'ok',
              rawText: text,
              pageCount,
            });
          } catch {
            results.push({
              fileName: originalName,
              fileType: 'pdf',
              sizeBytes: file.size,
              status: 'error',
              rawText: '',
              error:
                'Failed to read PDF contents. The file may be encrypted, password-protected, or corrupted.',
            });
          }
        } else if (ext === '.docx') {
          if (!hasZipSignature(file.buffer)) {
            results.push({
              fileName: originalName,
              fileType: 'docx',
              sizeBytes: file.size,
              status: 'error',
              rawText: '',
              error: 'Invalid or corrupted DOCX archive. Please upload a valid .docx document.',
            });
            continue;
          }

          try {
            const text = await extractDocxText(file.buffer);
            if (!text || text.length < 20) {
              results.push({
                fileName: originalName,
                fileType: 'docx',
                sizeBytes: file.size,
                status: 'error',
                rawText: text,
                error: 'DOCX document appears empty or contains no extractable text.',
              });
              continue;
            }
            results.push({
              fileName: originalName,
              fileType: 'docx',
              sizeBytes: file.size,
              status: 'ok',
              rawText: text,
            });
          } catch {
            results.push({
              fileName: originalName,
              fileType: 'docx',
              sizeBytes: file.size,
              status: 'error',
              rawText: '',
              error: 'Failed to parse DOCX document. Please verify the file is not corrupted.',
            });
          }
        } else {
          results.push({
            fileName: originalName,
            fileType: 'unknown',
            sizeBytes: file.size,
            status: 'error',
            rawText: '',
            error: `Unsupported file format "${ext || 'unknown'}". Only PDF and DOCX resumes are accepted.`,
          });
        }
      }

      res.json({ results });
    }
  );

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`TalentMatch AI server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TalentMatch AI server:', err);
  process.exit(1);
});
