import { useRef, useState, type FormEvent } from 'react';
import { isValidEmail, normalizeEmail, SubscribeError, subscribeToLaunch } from '../lib/subscribe';
import { BellIcon, FuelIcon } from './icons';

type Status = 'idle' | 'sending' | 'success' | 'error';

export function NotifyForm() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [emailSent, setEmailSent] = useState(false);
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
      const result = await subscribeToLaunch({ email: clean, consent, website });
      setEmailSent(result.emailSent);
      setStatus('success');
    } catch (cause) {
      fail(cause instanceof SubscribeError ? cause.message : 'Ocorreu um erro inesperado.');
    } finally {
      sending.current = false;
    }
  }

  return (
    <form className="notify" onSubmit={handleSubmit} noValidate aria-label="Aviso de lançamento">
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
          disabled={status === 'success'}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={invalid === 'email'}
          aria-describedby={error ? 'form-error' : undefined}
        />
        <button type="submit" className={`pump-button pump-button--${status}`}
          disabled={status === 'sending' || status === 'success'}>
          {/* combustível que enche o botão */}
          <span className="pump-button__fuel" aria-hidden="true" />
          <span className="pump-button__label">
            {status === 'sending' || status === 'success' ? <FuelIcon /> : <BellIcon />}
            {status === 'sending' ? 'A abastecer…' : status === 'success' ? 'Atestado!' : 'Avisa-me'}
          </span>
        </button>
      </div>

      {status !== 'success' && (
        <>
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
        {status === 'success' &&
          `Obrigado! A tua inscrição ficou guardada. ${
            emailSent
              ? 'Se for a primeira vez, vais receber um email da Nzila (vê também o spam).'
              : 'O email de confirmação não pôde ser enviado hoje.'
          }`}
      </p>
    </form>
  );
}
