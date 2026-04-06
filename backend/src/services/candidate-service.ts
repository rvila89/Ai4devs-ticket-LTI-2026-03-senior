import path from 'path';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import type { CreateCandidateInput } from '../types/candidate.types';

export const EMAIL_ALREADY_EXISTS = 'EMAIL_ALREADY_EXISTS';

const parseJsonField = (raw: string | null | undefined): unknown => {
  if (raw === undefined || raw === null || raw === '') {
    return undefined;
  }
  return JSON.parse(raw) as unknown;
};

export const createCandidate = async (
  data: CreateCandidateInput,
  file?: Express.Multer.File,
): Promise<
  Omit<
    Awaited<ReturnType<typeof prisma.candidate.create>>,
    'cvFilePath'
  >
> => {
  const education = parseJsonField(data.education ?? undefined);
  const workExperience = parseJsonField(data.workExperience ?? undefined);

  const cvFilePath = file ? path.join('uploads', file.filename) : undefined;
  const cvFileName = file ? path.basename(file.originalname) : undefined;

  try {
    return await prisma.candidate.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone ?? undefined,
        address: data.address ?? undefined,
        education:
          education !== undefined
            ? (education as Prisma.InputJsonValue)
            : undefined,
        workExperience:
          workExperience !== undefined
            ? (workExperience as Prisma.InputJsonValue)
            : undefined,
        cvFilePath,
        cvFileName,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        address: true,
        education: true,
        workExperience: true,
        cvFileName: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002'
    ) {
      throw new Error(EMAIL_ALREADY_EXISTS);
    }
    throw e;
  }
};
