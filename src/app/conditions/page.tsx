import { Button } from '@/components/button';
import { PageIntro, Pricing, SectionHeading, FAQ } from '@/components/sections';
import { pageMetadata } from '@/lib/site';
export const metadata = pageMetadata(
  'Tarif et modalités de location',
  'Cabinet d’échographie à Lyon : 150 € HT par jour. Location clé en main, ménage et consommables inclus. Conditions détaillées sur demande.',
  '/conditions',
);
export default function ConditionsPage() {
  return (
    <>
      <PageIntro
        eyebrow="TARIFS & MODALITÉS"
        title={
          <>
            Un tarif clair.
            <br />
            <em>Un échange pour la suite.</em>
          </>
        }
        text="Location clé en main, sans frais cachés. Un cabinet équipé à la journée, avec ménage et consommables inclus. Conditions détaillées sur demande."
      />
      <Pricing />
      <section className="section container conditions-grid">
        <SectionHeading
          eyebrow="PRÉPARER VOTRE LOCATION"
          title={
            <>
              Les détails
              <br />
              <em>se précisent ensemble.</em>
            </>
          }
        />
        <div className="conditions-copy">
          <h3>Ce qui est confirmé</h3>
          <p>
            Un cabinet de 20 m² à Lyon 1er, proposé à la journée à 150 € HT, avec un Samsung V8
            (2026), une sonde endovaginale et une sonde volumique, du mobilier, un ordinateur et une
            imprimante d’échographie. Imonecho, une connexion à Medifile et un lecteur de carte
            Vitale sont mis à disposition. Le ménage et les consommables sont inclus.
          </p>
          <h3>Les modalités à convenir</h3>
          <p>
            Les jours disponibles et les horaires, les règles d’utilisation du matériel, l’assurance
            et les qualifications requises sont précisés lors de nos échanges.
          </p>
          <p>
            Les responsabilités d’entretien, le dépôt de garantie éventuel, l’annulation, le contrat
            et le règlement doivent également être confirmés avant la location.
          </p>
          <div className="notice">Conditions détaillées communiquées sur demande.</div>
          <h3>Comment se déroule votre demande ?</h3>
          <ol className="steps">
            <li>
              <strong>Présentez votre projet</strong>
              <span>Votre pratique, les jours souhaités et vos besoins particuliers.</span>
            </li>
            <li>
              <strong>Échangeons sur les possibilités</strong>
              <span>Le centre vérifie les disponibilités et l’adéquation du cabinet.</span>
            </li>
            <li>
              <strong>Convenons des modalités</strong>
              <span>La location est confirmée directement avec le centre après cet échange.</span>
            </li>
          </ol>
          <Button href="/contact" event="contact_click">
            Présenter mon projet
          </Button>
        </div>
      </section>
      <FAQ />
    </>
  );
}
