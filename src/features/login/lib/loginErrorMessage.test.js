import { describe, it, expect } from 'vitest';
import { ApiError } from '@/shared/api';
import { loginErrorMessage } from './loginErrorMessage';

const tooMany = (retryAfter) => new ApiError(
  'Demasiados intentos fallidos. Espere unos minutos y vuelva a intentar.',
  429,
  { error: 'TOO_MANY_LOGIN_ATTEMPTS', retryAfter },
);

describe('loginErrorMessage', () => {
  it('says the username or password is wrong on a 401', () => {
    const err = new ApiError('No autorizado', 401, { error: 'Invalid username or password' });

    expect(loginErrorMessage(err)).toBe('Usuario o contraseña incorrectos.');
  });

  it('says how many minutes to wait after too many failures', () => {
    expect(loginErrorMessage(tooMany(840))).toBe('Demasiados intentos fallidos. Vuelva a intentar en 14 minutos.');
    expect(loginErrorMessage(tooMany(30))).toBe('Demasiados intentos fallidos. Vuelva a intentar en 1 minuto.');
  });

  it('keeps the general message when the wait is missing', () => {
    expect(loginErrorMessage(tooMany(undefined))).toBe(
      'Demasiados intentos fallidos. Espere unos minutos y vuelva a intentar.',
    );
  });

  it('keeps the message of a 429 of Nginx, which has no code', () => {
    const err = new ApiError('Demasiados pedidos seguidos. Espere unos segundos y vuelva a intentar.', 429, '<html>');

    expect(loginErrorMessage(err)).toBe('Demasiados pedidos seguidos. Espere unos segundos y vuelva a intentar.');
  });

  it('does not blame the password when the server could not be reached', () => {
    const err = new ApiError('No se pudo conectar con el servidor.', 0, { code: 'NETWORK_ERROR' });

    expect(loginErrorMessage(err)).toBe('No se pudo conectar con el servidor.');
  });
});
