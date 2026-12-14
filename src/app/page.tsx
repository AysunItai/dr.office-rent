import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { RoomVisual } from '@/components/room-visual';
import {
  EquipmentList,
  Facts,
  FAQ,
  Gallery,
  InquiryCTA,
  LocationPanel,
  Pricing,
  Eligibility,
  SectionHeading,
} from '@/components/sections';
import { featuredRoom, roomHref } from '@/lib/rooms';
import { getSiteUrl, pageMetadata } from '@/lib/site';
export const metadata = pageMetadata(
  'Location de cabinet d’échographie à Lyon',
  'Louez un cabinet d’échographie de 20 m² à Lyon 1er. Samsung V8 (2026), mobilier, ordinateur et imprimante. 150 € HT / jour. Disponibilités sur demande.',
  '/',
);
export default function Home() {
  const base = getSiteUrl();
  const schema = base
    ? {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'OPÉRA · Cabinets',
        url: base.href,
        inLanguage: 'fr-FR',
        description: 'Location à la journée d’un cabinet d’échographie équipé à Lyon.',
      }
    : null;
  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
      )}
      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="small-rule" />
            CABINET ÉQUIPÉ · LYON 1<sup>ER</sup>
          </div>
          <h1>
            Louez un cabinet
            <br className="desktop-break" /> d’échographie
            <br />
            <em>équipé à Lyon.</em>
          </h1>
          <p className="hero-description">
            Un espace de consultation de 20 m², équipé d’un échographe Samsung V8, à louer à la
            journée pour les professionnels de santé concernés.
          </p>
          <div className="hero-offer" aria-label="Surface, équipement et tarif de location">
            <p className="hero-specs">20 m² · Samsung V8 (2026)</p>
            <p className="hero-rate">
              <strong>150 €</strong>
              <span>HT / jour</span>
            </p>
          </div>
          <div className="hero-actions">
            <Button href="/contact" event="contact_click">
              Demander une disponibilité
            </Button>
            <Button href={roomHref(featuredRoom)} variant="text">
              Découvrir le cabinet
            </Button>
          </div>
          <div className="hero-footnote">
            <span className="status-dot" />
            {featuredRoom.availabilityDescription}
          </div>
        </div>
        <div className="hero-visual">
          <RoomVisual photo={featuredRoom.images[0]} priority />
          <div className="hero-location">
            <Icon name="pin" />
            <span>Centre OPÉRA · 9 rue du Président Édouard Herriot</span>
            <span>
              Lyon 1<sup>er</sup>
            </span>
          </div>
        </div>
      </section>
      <div className="container">
        <Facts />
      </div>
      <section className="section container introduction">
        <SectionHeading
          eyebrow="LE LIEU, AU SERVICE DE VOTRE PRATIQUE"
          title={
            <>
              Un cabinet équipé.
              <br />
              Une adresse lyonnaise.
              <br />
              <em>Votre activité.</em>
            </>
          }
        />
        <div className="intro-copy">
          <p className="lead">
            Exercez votre activité d’échographie dans un espace dédié, au sein du Centre
            d’Échographie de la Femme OPÉRA.
          </p>
          <p>
            Proposé par le Dr Alexandra Soldea, ce cabinet de 20 m² réunit un échographe Samsung V8,
            du mobilier, un ordinateur et une imprimante d’échographie.
          </p>
          <p>
            Vous êtes médecin pratiquant l’échographie ou sage-femme formée à l’échographie ?
            Échangeons sur votre projet et les journées souhaitées.
          </p>
          <Button href={roomHref(featuredRoom)} variant="text">
            Explorer le cabinet
          </Button>
        </div>
      </section>
      <section className="equipment-section">
        <div className="container">
          <div className="section-head-row">
            <SectionHeading
              eyebrow="L’ESSENTIEL EST SUR PLACE"
              title={
                <>
                  Un équipement pour
                  <br />
                  <em>votre pratique d’échographie.</em>
                </>
              }
            />
            <Button href="/equipements" variant="text">
              Voir l’équipement
            </Button>
          </div>
          <EquipmentList />
          <p className="equipment-note">
            Sondes, options et logiciels : la configuration installée est à confirmer avec le
            centre.
          </p>
        </div>
      </section>
      <Gallery />
      <Pricing />
      <Eligibility />
      <LocationPanel />
      <FAQ />
      <InquiryCTA />
    </>
  );
}
