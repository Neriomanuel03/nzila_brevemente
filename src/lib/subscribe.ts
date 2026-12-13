export const MAX_EMAIL = 254;

export interface SubscribeInput {
  email: string;
  consent: boolean;
  /** Honeypot: tem de chegar vazio. */
  website: string;
}

export class SubscribeError extends Error {}

export const normalizeEmail = (email: string) => email.replace(/\s+/g, '').toLowerCase();

export const isValidEmail = (email: string) =>
  email.length <= MAX_EMAIL && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);

const FAILED = 'Não foi possível confirmar a inscrição. Tenta novamente daqui a pouco.';

/**
 * Envia a inscrição para o Google Apps Script (ver google/Code.gs).
 * Só termina sem erro quando o servidor confirma a gravação.
 */
export async function subscribeToLaunch(input: SubscribeInput): Promise<{ emailSent: boolean }> {
  const url = import.meta.env.VITE_SUBSCRIBE_URL;
  if (!url) {
    throw new SubscribeError('As inscrições ainda não estão disponíveis. O teu email não foi guardado.');
  }

  let result: { ok?: unknown; emailSent?: unknown };
  try {
    const response = await fetch(url, {
      method: 'POST',
      // text/plain evita o pedido "preflight", que o Apps Script não suporta.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...input, email: normalizeEmail(input.email) }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error('resposta inválida');
    result = await response.json();
  } catch {
    throw new SubscribeError(FAILED);
  }
  if (result?.ok !== true) throw new SubscribeError(FAILED);
  return { emailSent: result.emailSent === true };
}
