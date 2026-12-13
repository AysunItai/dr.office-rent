import { PageIntro } from '@/components/sections';
import { pageMetadata } from '@/lib/site';
import { legalDetails } from '@/lib/legal';
export const metadata = pageMetadata(
  'Mentions légales',
  'Informations relatives à l’éditeur et à l’hébergement du site professionnel OPÉRA Cabinets.',
  '/mentions-legales',
);
export default function LegalPage() {
  const legal = legalDetails();
  return (
    <>
      <PageIntro
        eyebrow="INFORMATIONS LÉGALES"
        title={
          <>
            Mentions
            <br />
            <em>légales.</em>
          </>
        }
        text="Informations relatives au site de location de cabinet d’échographie OPÉRA à Lyon."
      />
      <article className="container legal-content">
        {!legal.ready && (
          <div className="notice">
            Version préparatoire. Les informations juridiques de l’exploitant et de l’hébergeur
            doivent être validées avant l’ouverture du site et du formulaire.
          </div>
        )}
        <h2>Objet du site</h2>
        <p>
          Ce site présente une offre de location à la journée d’un cabinet d’échographie, proposée
          par le Dr Alexandra Soldea au Centre d’Échographie de la Femme OPÉRA, 9 rue du Président
          Édouard Herriot, 69001 Lyon, France. Il s’adresse aux professionnels concernés par cette
          offre.
        </p>
        <p>
          Il est distinct du site de consultations destiné aux patients et ne permet pas de prendre
          rendez-vous pour un examen médical.
        </p>
        <h2>Éditeur</h2>
        <p>
          {legal.entity || 'Identité juridique de l’exploitant : à confirmer.'}
          <br />
          {legal.registration ||
            'Statut, immatriculation et mentions professionnelles applicables : à confirmer.'}
          <br />
          {legal.address || 'Adresse de l’éditeur : à confirmer.'}
        </p>
        <p>
          {legal.email ? (
            <>
              Contact : <a href={`mailto:${legal.email}`}>{legal.email}</a>
            </>
          ) : (
            'Adresse e-mail de contact : à confirmer.'
          )}
          <br />
          {legal.phone || 'Téléphone de l’éditeur : à confirmer.'}
        </p>
        <h2>Direction de la publication</h2>
        <p>{legal.director || 'Responsable de la publication : à confirmer.'}</p>
        <h2>Hébergement</h2>
        <p>
          {legal.host ||
            'Le prestataire d’hébergement et ses coordonnées seront précisés avant la mise en ligne publique. Aucun hébergement de production n’est présumé configuré.'}
        </p>
        <h2>Présentation de l’offre</h2>
        <p>
          Les demandes de disponibilité sont examinées manuellement. Elles ne constituent ni une
          réservation ni un engagement contractuel. Les conditions détaillées et les disponibilités
          sont communiquées directement par le centre.
        </p>
        <p>
          Le tarif affiché est exprimé hors taxes applicables. Le traitement fiscal et les modalités
          de facturation sont à confirmer avec l’exploitant.
        </p>
        <h2>Contenus et photographies</h2>
        <p>
          Les textes et éléments graphiques de ce site présentent exclusivement l’offre de location.
          Les photographies ne seront publiées qu’après validation de leur authenticité et des
          droits d’utilisation. Samsung et V8 désignent le fabricant et le modèle de l’équipement ;
          leur mention n’implique aucun partenariat.
        </p>
      </article>
    </>
  );
}
