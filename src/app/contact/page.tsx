import { InquiryForm } from '@/components/inquiry-form';
import { PageIntro } from '@/components/sections';
import { Button } from '@/components/button';
import { inquiryMode } from '@/lib/inquiry-config';
import { featuredRoom, listedRooms, roomHref } from '@/lib/rooms';
import { pageMetadata } from '@/lib/site';
export const metadata = pageMetadata(
  'Demander les disponibilités du cabinet',
  'Présentez votre projet de location ou demandez une visite du cabinet d’échographie OPÉRA à Lyon. Réponse et confirmation directement avec le centre.',
  '/contact',
);
export const dynamic = 'force-dynamic';
export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ cabinet?: string; objet?: string }>;
}) {
  const query = await searchParams;
  const room = listedRooms.find((room) => room.slug === query.cabinet) || featuredRoom;
  const visit = query.objet === 'visite';
  return (
    <>
      <PageIntro
        eyebrow={visit ? 'DEMANDER UNE VISITE' : 'PARLONS DE VOTRE PROJET'}
        title={
          <>
            Votre pratique.
            <br />
            <em>{visit ? 'Rencontrons-nous au cabinet.' : 'Vos prochaines journées à Lyon.'}</em>
          </>
        }
        text={
          visit
            ? 'Vous souhaitez découvrir les lieux ? Indiquez vos préférences pour convenir d’une visite avec le centre.'
            : 'Présentez votre activité et les jours qui vous intéressent. Alexandra Soldea étudiera votre demande et reviendra vers vous pour préciser les possibilités.'
        }
      />
      <div className="container contact-layout">
        <InquiryForm roomId={room.id} visit={visit} mode={inquiryMode()} />
        <aside className="contact-aside">
          <span className="eyebrow">VOTRE DEMANDE CONCERNE</span>
          <h2>{room.title}</h2>
          <p>
            {room.surfaceM2} m² · Samsung V8 (2026)
            <br />
            Ménage et consommables inclus
          </p>
          <p className="aside-price">
            {room.pricePerDayExTax} € <span>HT / jour</span>
          </p>
          <address>
            Centre d’Échographie de la Femme OPÉRA
            <br />
            {room.location.street}
            <br />
            {room.location.postalCode} {room.location.city}, {room.location.country}
          </address>
          <Button href={roomHref(room)} variant="text">
            Revoir le cabinet
          </Button>
          <p className="aside-note">
            Disponibilités sur demande.
            <br />
            L’envoi du formulaire ne constitue pas une réservation et ne confirme pas l’éligibilité
            à la location.
          </p>
        </aside>
      </div>
    </>
  );
}
