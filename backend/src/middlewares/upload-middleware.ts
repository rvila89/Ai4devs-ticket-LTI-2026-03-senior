import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import multer, { FileFilterCallback } from 'multer';

const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const MAX_BYTES = 5 * 1024 * 1024;

const isAllowedMime = (mimetype: string): boolean =>
  ALLOWED_MIMES.has(mimetype);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomUUID()}${ext}`);
  },
});

const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
): void => {
  if (!isAllowedMime(file.mimetype)) {
    cb(
      new Error(
        'Tipo de archivo no permitido. Solo se admiten PDF y DOCX.',
      ),
    );
    return;
  }
  const ext = path.extname(file.originalname).toLowerCase();
  if (!['.pdf', '.docx'].includes(ext)) {
    cb(
      new Error(
        'Extensión no permitida. Solo se admiten archivos .pdf y .docx.',
      ),
    );
    return;
  }
  cb(null, true);
};

export const uploadCv = multer({
  storage,
  limits: { fileSize: MAX_BYTES },
  fileFilter,
});
