import Link from 'next/link';
import { Button } from './button';
import { Icon } from './icon';
import { RoomVisual } from './room-visual';
import { featuredRoom, formatPrice, inquiryHref, roomHref, type Room } from '@/lib/rooms';
import { mapHref } from '@/lib/site';
export function SectionHeading({
  eyebrow,
  title,
  text,
  light = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  text?: string;
  light?: boolean;
}) {
  return (
    <div className={`section-heading ${light ? 'light' : ''}`}>
      <span className="eyebrow">
        <span className="small-rule" />
        {eyebrow}
      </span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}
export function PageIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: React.ReactNode;
  text: string;
}) {
  return (
    <section className="page-intro container">
      <div className="breadcrumbs">
        <Link href="/">Accueil</Link>
        <span aria-hidden="true">/</span>
        <span>{eyebrow}</span>
      </div>
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{text}</p>
    </section>
  );
}
export function Facts({ room = featuredRoom }: { room?: Room }) {
  return (
    <div className="facts">
      <div>
        <Icon name="area" />
        <span>
          <strong>{room.surfaceM2} m²</strong>
          <small>Surface du cabinet</small>
        </span>
      </div>
      <div>
        <Icon name="ultrasound" />
        <span>
          <strong>
            Samsung V8 <sup>2026</sup>
          </strong>
          <small>Échographe inclus</small>
        </span>
      </div>
      <div>
        <Icon name="calendar" />
        <span>
          <strong>{formatPrice(room.pricePerDayExTax)}</strong>
          <small>Location à la journée</small>
        </span>
      </div>
      <div>
        <Icon name="pin" />
        <span>
          <strong>
            Lyon 1<sup>er</sup>
          </strong>
          <small>Au cœur de la ville</small>
        </span>
      </div>
    </div>
  );
}
export function EquipmentList({ room = featuredRoom }: { room?: Room }) {
  return (
    <div className="equipment-grid">
      {room.equipment.map((item, index) => (
        <article className="equipment-item" key={item.id}>
          <div className="equipment-top">
            <Icon name={item.id} />
            <span>0{index + 1}</span>
          </div>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </article>
      ))}
    </div>
  );
}
export function Gallery({ room = featuredRoom }: { room?: Room }) {
  return (
    <section className="section container" id="galerie">
      <div className="section-head-row">
        <SectionHeading
          eyebrow="LE LIEU"
          title={
            <>
              Un aperçu de votre
              <br />
              <em>prochain cabinet.</em>
            </>
          }
        />
        <p className="section-aside">
          Un espace de 20 m² au sein du Centre d’Échographie de la Femme OPÉRA.
        </p>
      </div>
      {room.images.length ? (
        <div className="photo-gallery">
          {room.images.map((photo) => (
            <RoomVisual photo={photo} key={photo.src} gallery />
          ))}
        </div>
      ) : (
        <div className="gallery-fallback">
          <div>
            <span className="eyebrow">LE CABINET EN IMAGES</span>
            <h3>
              Chaque lieu mérite
              <br />
              d’être découvert.
            </h3>
            <p>
              Les photographies du cabinet seront prochainement présentées ici. Vous souhaitez
              découvrir les lieux ? Échangeons pour organiser une visite.
            </p>
            <Button href={inquiryHref(room, true)} variant="text" event="request_visit_click">
              Demander une visite
            </Button>
          </div>
          <div className="gallery-type" aria-hidden="true">
            <span>OPÉRA</span>
            <small>
              9 · LYON 1<sup>ER</sup>
            </small>
          </div>
        </div>
      )}
      {room.images.length > 0 && (
        <div className="gallery-footer">
          <p>Découvrez les lieux et échangeons sur les besoins de votre pratique.</p>
          <Button href={inquiryHref(room, true)} variant="text" event="request_visit_click">
            Demander une visite
          </Button>
        </div>
      )}
    </section>
  );
}
export function Pricing({ room = featuredRoom }: { room?: Room }) {
  return (
    <section className="pricing-section">
      <div className="container pricing-grid">
        <SectionHeading
          eyebrow="UNE LOCATION À LA JOURNÉE"
          title={
            <>
              Votre pratique.
              <br />
              <em>Votre rythme.</em>
            </>
          }
          text="Un tarif lisible, pour envisager votre activité dans un cabinet équipé. Les jours et les modalités sont à convenir directement avec le centre."
        />
        <div className="price-panel">
          <div className="price-heading">
            <span className="eyebrow">LE CABINET ÉQUIPÉ</span>
            <span>20 m²</span>
          </div>
          <p className="price">
            <strong>{room.pricePerDayExTax} €</strong>
            <span>HT / jour</span>
          </p>
          <p className="price-note">Hors taxes applicables · Location à la journée</p>
          <ul className="check-list">
            {room.equipment.map((item) => (
              <li key={item.id}>
                <Icon name="check" />
                {item.title}
                {item.id === 'ultrasound' && ' (2026)'}
              </li>
            ))}
          </ul>
          <Button href={inquiryHref(room)} event="contact_click">
            Demander les disponibilités
          </Button>
          <p className="small-note">Conditions détaillées communiquées sur demande.</p>
        </div>
      </div>
    </section>
  );
}
export function Eligibility({ room = featuredRoom }: { room?: Room }) {
  return (
    <section className="section container eligibility">
      <SectionHeading
        eyebrow="POUR LES PROFESSIONNELS CONCERNÉS"
        title={
          <>
            Un lieu dédié
            <br />
            <em>à l’échographie.</em>
          </>
        }
      />
      <div>
        <p className="lead">
          Ce cabinet s’adresse aux professionnels dont la pratique et la formation correspondent à
          l’équipement proposé.
        </p>
        <div className="profession-list">
          {room.eligibleProfessions.map((profession, i) => (
            <div key={profession}>
              <span>0{i + 1}</span>
              <h3>{profession}</h3>
              <Icon name="northeast" />
            </div>
          ))}
        </div>
        <p className="muted">
          Chaque demande fait l’objet d’un échange pour vérifier l’adéquation du cabinet à votre
          activité. La demande ne vaut pas confirmation de location.
        </p>
      </div>
    </section>
  );
}
export function LocationPanel() {
  return (
    <section className="location-section" id="localisation">
      <div className="container location-grid">
        <div className="location-art" aria-hidden="true">
          <span className="location-coordinate">FRANCE · 69001</span>
          <div className="location-type">
            Lyon<span>01</span>
          </div>
          <div className="location-marker">
            <Icon name="pin" />
            <span>OPÉRA · CABINETS</span>
          </div>
          <span className="location-art-note">UNE ADRESSE AU CŒUR DE LYON</span>
        </div>
        <div className="location-copy">
          <SectionHeading
            eyebrow="UNE ADRESSE CENTRALE"
            title={
              <>
                Votre cabinet,
                <br />
                <em>
                  à Lyon 1<sup>er</sup>.
                </em>
              </>
            }
          />
          <p>
            Au sein du Centre d’Échographie de la Femme OPÉRA, une adresse lyonnaise pour accueillir
            votre activité d’échographie.
          </p>
          <address>
            <Icon name="pin" />
            <span>
              {featuredRoom.location.street}
              <br />
              69001 Lyon, France
            </span>
          </address>
          <a
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
            className="button button-text"
          >
            Calculer mon itinéraire<span className="sr-only"> (Google Maps, nouvel onglet)</span>
            <Icon name="northeast" />
          </a>
          <p className="small-note">L’itinéraire s’ouvre sur Google Maps.</p>
        </div>
      </div>
    </section>
  );
}
export const faqs = [
  {
    question: 'À qui s’adresse la location de ce cabinet ?',
    answer:
      'Le cabinet est destiné aux médecins pratiquant l’échographie et aux sages-femmes formées à l’échographie. L’adéquation de votre activité à la salle et à son équipement est vérifiée lors de nos échanges.',
  },
  {
    question: 'Quel est le tarif de location ?',
    answer:
      'Le tarif est de 150 € HT par jour, hors taxes applicables. La location est proposée à la journée. Les conditions détaillées sont communiquées sur demande.',
  },
  {
    question: 'Quels équipements sont mis à disposition ?',
    answer:
      'La salle de 20 m² comprend un échographe Samsung V8, modèle 2026, du mobilier, un ordinateur et une imprimante d’échographie. Les sondes, options et logiciels installés sont à confirmer selon vos besoins.',
  },
  {
    question: 'Comment connaître les jours disponibles ?',
    answer:
      'Indiquez les dates ou jours souhaités dans le formulaire de contact. Alexandra Soldea étudiera votre demande et reviendra vers vous. Aucune réservation n’est confirmée automatiquement.',
  },
  {
    question: 'Est-il possible de visiter le cabinet ?',
    answer:
      'Vous pouvez demander une visite depuis le formulaire. Ses modalités et sa date seront convenues directement avec le centre, selon les possibilités.',
  },
  {
    question: 'Le ménage et les consommables sont-ils inclus ?',
    answer:
      'Ces modalités restent à préciser lors de votre demande, tout comme les horaires, les règles d’utilisation du matériel, l’assurance et les conditions contractuelles.',
  },
];
export function FAQ() {
  return (
    <section className="section container faq-section">
      <SectionHeading
        eyebrow="VOS QUESTIONS"
        title={
          <>
            Avant de
            <br />
            <em>vous installer.</em>
          </>
        }
      />
      <div className="faq-list">
        {faqs.map((faq, i) => (
          <details key={faq.question} name="faq">
            <summary>
              <span className="faq-number">0{i + 1}</span>
              <span>{faq.question}</span>
              <Icon name="plus" />
            </summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
export function InquiryCTA() {
  return (
    <section className="inquiry-cta">
      <div className="container cta-grid">
        <div>
          <span className="eyebrow">FAISONS CONNAISSANCE</span>
          <h2>
            Votre prochain cabinet
            <br />
            <em>commence par un échange.</em>
          </h2>
          <p>Parlez-nous de votre pratique et des jours qui vous intéressent.</p>
        </div>
        <div>
          <Button href="/contact" variant="light" event="contact_click">
            Demander les disponibilités
          </Button>
          <span className="cta-note">Un échange direct. Une confirmation personnalisée.</span>
        </div>
      </div>
    </section>
  );
}
export function RoomCard({ room }: { room: Room }) {
  return (
    <article className="room-card">
      <Link
        href={roomHref(room)}
        className="room-card-visual"
        aria-label={`Découvrir le ${room.title.toLowerCase()} à Lyon`}
      >
        <RoomVisual photo={room.images[0]} compact />
      </Link>
      <div className="room-card-body">
        <span className="eyebrow">LYON 1ER · CENTRE OPÉRA</span>
        <h2>
          <Link href={roomHref(room)}>{room.title}</Link>
        </h2>
        <p>{room.description}</p>
        <div className="room-card-facts">
          <span>{room.surfaceM2} m²</span>
          <span>Samsung V8 · 2026</span>
          <span>À la journée</span>
        </div>
        <div className="room-card-bottom">
          <div>
            <strong>{formatPrice(room.pricePerDayExTax)}</strong>
            <small>{room.availabilityDescription}</small>
          </div>
          <Button href={roomHref(room)} variant="text">
            Découvrir
          </Button>
        </div>
      </div>
    </article>
  );
}
