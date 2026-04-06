import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { uploadCv } from '../middlewares/upload-middleware';
import {
  candidateValidators,
  handleCandidateValidationErrors,
} from '../validators/candidate-validator';
import { createCandidateHandler } from '../controllers/candidate-controller';

const router = Router();

const candidateCreateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res, _next, options) => {
    res.status(options.statusCode).json({
      success: false,
      error: {
        message:
          'Demasiadas solicitudes desde esta dirección. Inténtalo de nuevo en unos minutos.',
      },
    });
  },
});

router.post(
  '/',
  candidateCreateLimiter,
  uploadCv.single('cv'),
  ...candidateValidators,
  handleCandidateValidationErrors,
  createCandidateHandler,
);

export default router;
