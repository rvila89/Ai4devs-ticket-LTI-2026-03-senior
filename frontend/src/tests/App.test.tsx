import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

test('muestra el botón Añadir Candidato en el panel', () => {
  render(<App />);
  expect(
    screen.getByRole('button', { name: /añadir candidato/i }),
  ).toBeInTheDocument();
});
