import { Request, Response, NextFunction } from 'express';
import { matchedData } from 'express-validator';
import { createCandidate, EMAIL_ALREADY_EXISTS } from '../services/candidate-service';
import type { CreateCandidateInput } from '../types/candidate.types';

export const createCandidateHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const bodyData = matchedData<CreateCandidateInput>(req, {
      locations: ['body'],
    });

    const payload: CreateCandidateInput = {
      firstName: bodyData.firstName,
      lastName: bodyData.lastName,
      email: bodyData.email,
      phone: bodyData.phone,
      address: bodyData.address,
      education: bodyData.education,
      workExperience: bodyData.workExperience,
    };

    const candidate = await createCandidate(payload, req.file);
    res.status(201).json({ success: true, data: candidate });
  } catch (err) {
    if (err instanceof Error && err.message === EMAIL_ALREADY_EXISTS) {
      res.status(409).json({
        success: false,
        error: {
          message:
            'Ya existe un candidato con este correo electrónico.',
        },
      });
      return;
    }
    next(err);
  }
};
