import { useRef, useState, type FormEvent } from 'react';
import { isValidEmail, normalizeEmail, SubscribeError, subscribeToLaunch } from '../lib/subscribe';
import { BellIcon } from './icons';

type Status = 'idle' | 'sending' | 'success' | 'error';

export function NotifyForm() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState<'email' | 'consent' | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const sending = useRef(false);

  function fail(message: string, field: 'email' | 'consent' | null = null) {
    setStatus('error');
    setError(message);
    setInvalid(field);
    if (field === 'email') emailRef.current?.focus();
    if (field === 'consent') consentRef.current?.focus();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending.current) return;
    const clean = normalizeEmail(email);
    if (!isValidEmail(clean)) return fail('Escreve um email válido, por exemplo nome@dominio.ao.', 'email');
    if (!consent) return fail('Para te avisarmos, precisamos da tua autorização.', 'consent');

    sending.current = true;
    setStatus('sending');
    setError('');
    setInvalid(null);
    try {
      await subscribeToLaunch({ email: clean, consent, website });
      setStatus('success');
    } catch (cause) {
      fail(cause instanceof SubscribeError ? cause.message : 'Ocorreu um erro inesperado.');
    } finally {
      sending.current = false;
    }
  }

  return (
    <form className="notify" onSubmit={handleSubmit} noValidate aria-label="Aviso de lançamento">
      {status !== 'success' && (
        <>
          <div className="notify__row">
            <label className="sr-only" htmlFor="email">Email</label>
            <input
              ref={emailRef}
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="O teu email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={invalid === 'email'}
              aria-describedby={error ? 'form-error' : undefined}
            />
            <button type="submit" disabled={status === 'sending'}>
              <BellIcon />
              {status === 'sending' ? 'A enviar…' : 'Avisa-me'}
            </button>
          </div>

          <label className="notify__consent">
            <input
              ref={consentRef}
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              aria-invalid={invalid === 'consent'}
              aria-describedby={error ? 'form-error' : undefined}
            />
            <span>Autorizo a Nzila a guardar o meu email para o aviso de lançamento.</span>
          </label>

          <div className="notify__trap" aria-hidden="true">
            <label htmlFor="website">Não preencher</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off"
              value={website} onChange={(e) => setWebsite(e.target.value)} />
          </div>
        </>
      )}

      <p id="form-error" className="notify__message notify__message--error" role="alert">
        {status === 'error' ? error : ''}
      </p>
      <p className="notify__message notify__message--success" role="status">
        {status === 'success' ? 'Obrigado! A tua inscrição ficou guardada.' : ''}
      </p>
    </form>
  );
}
