import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';
import candidateRoutes from './routes/candidate-routes';
import { errorHandler } from './middlewares/error-handler';

dotenv.config();

export const app = express();

const port = 3010;

const frontendOrigin = process.env.FRONTEND_URL ?? 'http://localhost:3000';

app.use(helmet());
app.use(
  cors({
    origin: frontendOrigin,
  }),
);
app.use(express.json({ limit: '10mb' }));

app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

app.use('/api/candidates', candidateRoutes);

app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
