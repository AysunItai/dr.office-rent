'use client';
import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { Icon } from './icon';
import {
  professions,
  inquirySchema,
  validationErrors,
  type FieldErrors,
} from '@/lib/inquiry-schema';
import { trackEvent } from '@/lib/analytics';
import type { InquiryMode } from '@/lib/inquiry-config';
export function InquiryForm({
  roomId,
  visit,
  mode,
}: {
  roomId: string;
  visit: boolean;
  mode: InquiryMode;
}) {
  const [profession, setProfession] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; kind: 'error' | 'development' } | null>(
    null,
  );
  const [sent, setSent] = useState(false);
  const startedAt = useRef<number | null>(null);
  const submissionId = useRef<string | null>(null);
  const submitting = useRef(false);
  const alert = useRef<HTMLDivElement>(null);
  const success = useRef<HTMLDivElement>(null);
  function begin() {
    if (startedAt.current) return;
    startedAt.current = Date.now();
    submissionId.current = crypto.randomUUID();
    trackEvent('rental_inquiry_start');
  }
  function focusNotice() {
    requestAnimationFrame(() => alert.current?.focus());
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || mode === 'disabled') return;
    const form = event.currentTarget;
    const fd = new FormData(form);
    begin();
    const candidate = {
      fullName: fd.get('fullName'),
      email: fd.get('email'),
      phone: fd.get('phone') || '',
      profession: fd.get('profession'),
      otherProfession: fd.get('otherProfession') || '',
      desiredDays: fd.get('desiredDays'),
      message: fd.get('message') || '',
      consent: fd.get('consent') === 'on',
      roomId,
      intent: visit ? 'visit' : 'availability',
      website: fd.get('website') || '',
      startedAt: startedAt.current,
      submissionId: submissionId.current,
    };
    const validation = inquirySchema.safeParse(candidate);
    setNotice(null);
    if (!validation.success) {
      const fields = validationErrors(validation.error);
      setErrors(fields);
      const first = form.elements.namedItem(Object.keys(fields)[0]);
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    setErrors({});
    submitting.current = true;
    setPending(true);
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data),
        signal: AbortSignal.timeout(20_000),
      });
      const result = (await response.json()) as {
        status?: string;
        message?: string;
        errors?: FieldErrors;
      };
      if (response.ok && result.status === 'sent') {
        setSent(true);
        trackEvent('rental_inquiry_submit_success');
        requestAnimationFrame(() => success.current?.focus());
      } else {
        setErrors(result.errors || {});
        setNotice({
          text: result.message || 'L’envoi n’a pas pu être confirmé. Veuillez réessayer.',
          kind: result.status === 'development' ? 'development' : 'error',
        });
        focusNotice();
      }
    } catch {
      setNotice({
        text: 'L’envoi n’a pas pu être confirmé. Vérifiez votre connexion puis réessayez. Vos champs sont conservés sur cette page.',
        kind: 'error',
      });
      focusNotice();
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }
  const error = (name: keyof FieldErrors) =>
    errors[name] ? (
      <span className="field-error" id={`${name}-error`}>
        {errors[name]}
      </span>
    ) : null;
  const errorProps = (name: keyof FieldErrors) => ({
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });
  if (sent)
    return (
      <div ref={success} tabIndex={-1} className="form-success" role="status">
        <Icon name="check" />
        <h2>
          Merci pour
          <br />
          <em>votre demande.</em>
        </h2>
        <p>
          Votre demande a été transmise au centre. Alexandra Soldea reviendra vers vous pour
          échanger sur votre projet et les disponibilités.
        </p>
        <p>La location reste à confirmer directement avec le centre.</p>
      </div>
    );
  return (
    <form
      className="contact-form"
      noValidate
      onSubmit={submit}
      onFocus={begin}
      aria-label={visit ? 'Demande de visite' : 'Demande de disponibilités'}
    >
      <p className="form-intro">Les champs marqués d’un astérisque (*) sont obligatoires.</p>
      {mode !== 'live' && (
        <div className="form-alert" role="status">
          {mode === 'development'
            ? 'Mode développement : vous pouvez tester le formulaire. Aucun e-mail ne sera envoyé.'
            : 'Le formulaire n’est pas encore ouvert à l’envoi. Aucune demande ne peut être transmise pour le moment.'}
        </div>
      )}
      {notice && (
        <div
          ref={alert}
          tabIndex={-1}
          className={`form-alert ${notice.kind}`}
          role={notice.kind === 'error' ? 'alert' : 'status'}
        >
          {notice.text}
        </div>
      )}
      <fieldset disabled={pending || mode === 'disabled'} className="m-0 min-w-0 border-0 p-0">
        <legend className="sr-only">Votre demande professionnelle</legend>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="fullName">Nom complet *</label>
            <input
              id="fullName"
              name="fullName"
              autoComplete="name"
              maxLength={100}
              required
              {...errorProps('fullName')}
            />
            {error('fullName')}
          </div>
          <div className="field">
            <label htmlFor="email">E-mail professionnel *</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              {...errorProps('email')}
            />
            {error('email')}
          </div>
          <div className="field">
            <label htmlFor="phone">
              Téléphone <span>(facultatif)</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={30}
              {...errorProps('phone')}
            />
            {error('phone')}
          </div>
          <div className="field">
            <label htmlFor="profession">Profession *</label>
            <select
              id="profession"
              name="profession"
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              required
              {...errorProps('profession')}
            >
              <option value="">Sélectionnez votre profession</option>
              {professions.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            {error('profession')}
          </div>
          {profession === 'Autre (à préciser)' && (
            <div className="field field-wide">
              <label htmlFor="otherProfession">Précisez votre profession *</label>
              <input
                id="otherProfession"
                name="otherProfession"
                maxLength={120}
                required
                {...errorProps('otherProfession')}
              />
              {error('otherProfession')}
              <span className="field-help">
                L’adéquation du cabinet à votre activité sera étudiée lors de l’échange.
              </span>
            </div>
          )}
          <div className="field field-wide">
            <label htmlFor="desiredDays">
              {visit
                ? 'Dates ou jours souhaités pour la visite'
                : 'Dates ou jours de location souhaités'}{' '}
              *
            </label>
            <input
              id="desiredDays"
              name="desiredDays"
              placeholder="Par exemple : les mardis, à partir de septembre"
              maxLength={250}
              required
              {...errorProps('desiredDays')}
            />
            {error('desiredDays')}
          </div>
          <div className="field field-wide">
            <label htmlFor="message">
              Votre projet <span>(facultatif)</span>
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              placeholder="Précisez votre pratique, vos besoins ou vos questions…"
              maxLength={3000}
              {...errorProps('message')}
              aria-describedby={`message-help${errors.message ? ' message-error' : ''}`}
            />
            <span id="message-help" className="field-help">
              Ne communiquez aucune donnée de santé ni information concernant vos patients. 3 000
              caractères maximum.
            </span>
            {error('message')}
          </div>
        </div>
        <div className="honeypot" aria-hidden="true">
          <label htmlFor="website">Laisser ce champ vide</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <label className="consent">
          <input type="checkbox" name="consent" required {...errorProps('consent')} />
          <span>
            J’accepte que mes coordonnées soient utilisées pour traiter ma demande. J’ai pris
            connaissance de la{' '}
            <Link href="/politique-de-confidentialite" target="_blank">
              politique de confidentialité<span className="sr-only"> (nouvel onglet)</span>
            </Link>
            . *
          </span>
        </label>
        {error('consent')}
        <button
          className="button button-primary form-submit"
          type="submit"
          disabled={pending || mode === 'disabled'}
        >
          {pending
            ? 'Envoi en cours…'
            : visit
              ? 'Envoyer ma demande de visite'
              : 'Envoyer ma demande'}
          <Icon name="arrow" />
        </button>
      </fieldset>
      <p className="form-privacy">
        <Icon name="shield" />
        <span>Votre demande reste confidentielle. Aucune réservation automatique.</span>
      </p>
      <noscript>
        <div className="notice">
          JavaScript est nécessaire pour envoyer ce formulaire. Activez-le dans votre navigateur
          pour poursuivre.
        </div>
      </noscript>
    </form>
  );
}
