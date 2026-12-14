import { notFound } from 'next/navigation';
import { Button } from '@/components/button';
import { RoomVisual } from '@/components/room-visual';
import {
  EquipmentList,
  Facts,
  Gallery,
  Eligibility,
  Pricing,
  LocationPanel,
  PageIntro,
  SectionHeading,
} from '@/components/sections';
import { listedRooms, inquiryHref, roomHref } from '@/lib/rooms';
import { getSiteUrl, pageMetadata } from '@/lib/site';
export const dynamicParams = false;
export function generateStaticParams() {
  return listedRooms.map((room) => ({ slug: room.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const room = listedRooms.find((room) => room.slug === slug);
  if (!room) return {};
  return pageMetadata(
    `${room.title} équipé à louer à Lyon`,
    `${room.surfaceM2} m² à Lyon 1er, Samsung V8 (2026). Location à ${room.pricePerDayExTax} € HT par jour. Ménage et consommables inclus. Disponibilités sur demande.`,
    roomHref(room),
  );
}
export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const room = listedRooms.find((room) => room.slug === slug);
  if (!room) notFound();
  const base = getSiteUrl();
  const schema = base
    ? {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: `Location du ${room.title.toLowerCase()} à Lyon`,
        description: room.description,
        image: room.images.map((photo) => new URL(photo.src, base).href),
        serviceType: 'Location de cabinet d’échographie à la journée',
        areaServed: { '@type': 'City', name: room.location.city },
        url: new URL(roomHref(room), base).href,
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
      <PageIntro
        eyebrow="LE CABINET · LYON 1ER"
        title={
          <>
            Cabinet d’échographie équipé
            <br />
            <em>à louer à Lyon.</em>
          </>
        }
        text={room.description}
      />
      <div className="container room-detail-hero">
        <RoomVisual photo={room.images[0]} priority />
        <aside className="detail-summary">
          <span className="eyebrow">CENTRE OPÉRA</span>
          <h2>
            Votre espace
            <br />
            <em>de consultation.</em>
          </h2>
          <p className="detail-price">
            {room.pricePerDayExTax} € <span>HT / jour</span>
          </p>
          <p>
            {room.availabilityDescription}.<br />
            Location clé en main · Ménage et consommables inclus.
          </p>
          <Button href={inquiryHref(room)} event="contact_click">
            Demander les disponibilités
          </Button>
          <Button href={inquiryHref(room, true)} variant="text" event="request_visit_click">
            Demander une visite
          </Button>
          <span className="small-note">Confirmation après échange avec le centre.</span>
        </aside>
      </div>
      <div className="container">
        <Facts room={room} />
      </div>
      <section className="section container">
        <SectionHeading
          eyebrow="À VOTRE DISPOSITION"
          title={
            <>
              L’équipement
              <br />
              <em>du cabinet.</em>
            </>
          }
        />
        <EquipmentList room={room} />
        <p className="equipment-note">
          Le ménage et les consommables sont inclus. Nous échangeons avec vous sur l’adéquation de
          la configuration à votre pratique.
        </p>
      </section>
      <Gallery room={room} />
      <Pricing room={room} />
      <Eligibility room={room} />
      <LocationPanel />
    </>
  );
}
