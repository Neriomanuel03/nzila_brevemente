import { afterEach, describe, expect, it, vi } from 'vitest';
import { isValidEmail, normalizeEmail, subscribeToLaunch } from './subscribe';

const input = { email: ' Ana@Exemplo.AO ', consent: true, website: '' };

function configure(body: string, status = 200) {
  vi.stubEnv('VITE_SUBSCRIBE_URL', 'https://exemplo.invalid/exec');
  const fetchMock = vi.fn().mockResolvedValue(new Response(body, { status }));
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
    vi.stubEnv('VITE_SUBSCRIBE_URL', '');
    await expect(subscribeToLaunch(input)).rejects.toThrow('não foi guardado');
  });

  it('confirma com a resposta do servidor', async () => {
    const fetchMock = configure('{"ok":true,"emailSent":true}');
    await expect(subscribeToLaunch(input)).resolves.toEqual({ emailSent: true });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).email).toBe('ana@exemplo.ao');
  });

  it.each([
    ['{"ok":false}', 200],
    ['{}', 200],
    ['<html>', 200],
    ['erro', 500],
  ])('rejeita a resposta %s', async (body, status) => {
    configure(body, status);
    await expect(subscribeToLaunch(input)).rejects.toThrow('Não foi possível');
  });
});
