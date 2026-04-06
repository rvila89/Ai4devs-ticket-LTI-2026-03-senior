import { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (process.env.NODE_ENV === 'development') {
    console.error(err instanceof Error ? err.stack : err);
  } else {
    console.error(err instanceof Error ? err.message : 'Error desconocido');
  }

  if (err instanceof MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({
        success: false,
        error: {
          message:
            'El archivo supera el tamaño máximo permitido (5 MB).',
        },
      });
      return;
    }
    res.status(400).json({
      success: false,
      error: {
        message:
          'No se ha podido procesar el archivo. Comprueba el tipo y el tamaño.',
      },
    });
    return;
  }

  if (err instanceof Error) {
    const isInvalidFile =
      err.message.includes('Tipo de archivo no permitido') ||
      err.message.includes('Extensión no permitida');
    if (isInvalidFile) {
      res.status(400).json({
        success: false,
        error: { message: err.message },
      });
      return;
    }
  }

  const isProduction = process.env.NODE_ENV === 'production';
  if (isProduction) {
    res.status(500).json({
      success: false,
      error: { message: 'Ha ocurrido un error inesperado' },
    });
    return;
  }

  res.status(500).json({
    success: false,
    error: {
      message:
        err instanceof Error ? err.message : 'Ha ocurrido un error inesperado',
    },
  });
};
