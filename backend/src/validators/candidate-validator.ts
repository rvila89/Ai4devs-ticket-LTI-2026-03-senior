import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';

const PHONE_PATTERN = /^[+()\-\s\d]*$/;

const parseOptionalJsonArray = (value: unknown, field: string): true => {
  if (value === undefined || value === null || value === '') {
    return true;
  }
  if (typeof value !== 'string') {
    throw new Error(
      `El campo «${field}» debe enviarse como texto JSON (array).`,
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error(`El campo «${field}» debe ser un array JSON válido.`);
  }
  if (!Array.isArray(parsed)) {
    throw new Error(`El campo «${field}» debe ser un array JSON.`);
  }
  return true;
};

export const candidateValidators = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('El nombre es obligatorio')
    .escape(),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Los apellidos son obligatorios')
    .escape(),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('El correo electrónico es obligatorio')
    .normalizeEmail()
    .isEmail()
    .withMessage('El correo electrónico no es válido'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(PHONE_PATTERN)
    .withMessage(
      'El teléfono solo puede incluir dígitos, espacios, guiones, el signo + y paréntesis',
    ),
  body('address')
    .optional({ values: 'falsy' })
    .trim()
    .escape(),
  body('education')
    .optional({ values: 'falsy' })
    .custom((value, { path }) => parseOptionalJsonArray(value, path)),
  body('workExperience')
    .optional({ values: 'falsy' })
    .custom((value, { path }) => parseOptionalJsonArray(value, path)),
];

export const handleCandidateValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    res.status(400).json({
      success: false,
      error: {
        message: 'La validación ha fallado',
        details: result.array(),
      },
    });
    return;
  }
  next();
};
