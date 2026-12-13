import { PageIntro, RoomCard, InquiryCTA } from '@/components/sections';
import { listedRooms } from '@/lib/rooms';
import { pageMetadata } from '@/lib/site';
export const metadata = pageMetadata(
  'Le cabinet à louer',
  'Découvrez notre cabinet d’échographie de 20 m² à Lyon 1er, équipé d’un Samsung V8 (2026). Location à la journée, disponibilités sur demande.',
  '/cabinets',
);
export default function RoomsPage() {
  return (
    <>
      <PageIntro
        eyebrow="LE CABINET"
        title={
          <>
            Un lieu pour exercer.
            <br />
            <em>À votre rythme.</em>
          </>
        }
        text="Découvrez le cabinet proposé à la location à la journée au Centre OPÉRA. Un espace dédié à la pratique de l’échographie, au cœur de Lyon."
      />
      <section className="container room-list" aria-label="Cabinet proposé à la location">
        <div className="listing-heading">
          <span>
            {listedRooms.length} cabinet{listedRooms.length > 1 ? 's' : ''} proposé
            {listedRooms.length > 1 ? 's' : ''}
          </span>
          <span>Disponibilités sur demande</span>
        </div>
        {listedRooms.map((room) => (
          <RoomCard room={room} key={room.id} />
        ))}
      </section>
      <InquiryCTA />
    </>
  );
}
