import { afterEach, describe, expect, it, vi } from 'vitest';
import { isValidEmail, normalizeEmail, subscribeToLaunch } from './subscribe';

const input = { email: ' Ana@Exemplo.AO ', consent: true, website: '' };

function configure(response: Response) {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://exemplo.supabase.co');
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_teste');
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('email', () => {
  it('normaliza', () => expect(normalizeEmail(input.email)).toBe('ana@exemplo.ao'));
  it('valida formato e limite', () => {
    expect(isValidEmail('ana@exemplo.ao')).toBe(true);
    expect(isValidEmail('ana@exemplo')).toBe(false);
    expect(isValidEmail(`${'a'.repeat(250)}@x.ao`)).toBe(false);
  });
});

describe('subscribeToLaunch', () => {
  it('falha com honestidade sem serviço configurado', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    await expect(subscribeToLaunch(input)).rejects.toThrow('não foi guardado');
  });

  it('só confirma com resposta true do servidor', async () => {
    const fetchMock = configure(new Response('true'));
    await expect(subscribeToLaunch(input)).resolves.toBeUndefined();
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).p_email).toBe('ana@exemplo.ao');
  });

  it.each([
    new Response('false'),
    new Response('{}'),
    new Response('erro', { status: 500 }),
  ])('rejeita respostas sem confirmação', async (response) => {
    configure(response);
    await expect(subscribeToLaunch(input)).rejects.toThrow('Não foi possível');
  });
});
