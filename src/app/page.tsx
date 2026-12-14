import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { RoomVisual } from '@/components/room-visual';
import {
  EquipmentShowcase,
  Facts,
  FAQ,
  Gallery,
  InquiryCTA,
  LocationPanel,
  Pricing,
  Eligibility,
} from '@/components/sections';
import { featuredRoom, roomHref } from '@/lib/rooms';
import { getSiteUrl, pageMetadata } from '@/lib/site';
export const metadata = pageMetadata(
  'Location de cabinet d’échographie à Lyon',
  'Louez un cabinet d’échographie de 20 m² à Lyon 1er. Samsung V8 (2026), ménage et consommables inclus. 150 € HT / jour. Disponibilités sur demande.',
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
            LOCATION DE CABINET D’ÉCHOGRAPHIE · LYON 1ER
          </div>
          <h1>
            Votre cabinet d’échographie équipé,
            <br />
            <em>au cœur de Lyon.</em>
          </h1>
          <p className="hero-description">
            Un espace de 20 m² entièrement équipé, avec échographe Samsung V8, à louer à la journée
            pour médecins et sages-femmes échographistes.
          </p>
          <div className="hero-offer" aria-label="Surface, équipement et tarif de location">
            <p className="hero-specs">
              <span>20 m²</span>
              <span>Samsung V8 · 2026</span>
            </p>
            <p className="hero-rate">
              <strong>150 €</strong>
              <span>HT / jour</span>
            </p>
          </div>
          <div className="hero-actions">
            <Button href="/contact" event="contact_click">
              Demander les disponibilités
            </Button>
            <Button href={roomHref(featuredRoom)} variant="text">
              Découvrir le cabinet
            </Button>
          </div>
          <div className="hero-footnote">
            <span className="status-dot" />
            Location clé en main · Ménage et consommables inclus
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
      <Gallery />
      <EquipmentShowcase />
      <Pricing />
      <Eligibility />
      <LocationPanel />
      <FAQ />
      <InquiryCTA />
    </>
  );
}
