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

const FAILED = 'Não foi possível guardar a inscrição. Tenta novamente daqui a pouco.';

/**
 * Único ponto de ligação ao serviço de gravação.
 * Só termina sem erro quando o servidor confirma (resposta `true`).
 */
export async function subscribeToLaunch(input: SubscribeInput): Promise<void> {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new SubscribeError(
      'As inscrições ainda não estão disponíveis. O teu email não foi guardado.',
    );
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json', apikey: key };
  // As chaves antigas "anon" são JWT e também vão no Authorization.
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;

  let confirmed: unknown;
  try {
    const response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/rpc/subscribe_to_launch`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        p_email: normalizeEmail(input.email),
        p_consent: input.consent,
        p_website: input.website,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new SubscribeError(FAILED);
    confirmed = await response.json();
  } catch {
    throw new SubscribeError(FAILED);
  }
  if (confirmed !== true) throw new SubscribeError(FAILED);
}
