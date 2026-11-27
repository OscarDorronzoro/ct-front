// Text for a failed login. A 401 is a wrong username or password; when there were too many
// failures, says how long to wait. Anything else (no connection, server down) keeps the message of
// the API client: telling the user that the password is wrong would be misleading.
export function loginErrorMessage(err) {
  if (err?.status === 401) {
    return 'Usuario o contraseña incorrectos.';
  }

  if (err?.code === 'TOO_MANY_LOGIN_ATTEMPTS') {
    const seconds = Number(err.data?.retryAfter);

    if (!Number.isFinite(seconds) || seconds <= 0) {
      return err.message;
    }

    const minutes = Math.ceil(seconds / 60);
    const wait = minutes === 1 ? '1 minuto' : `${minutes} minutos`;

    return `Demasiados intentos fallidos. Vuelva a intentar en ${wait}.`;
  }

  return err?.message || 'No se pudo iniciar sesión.';
}
