export type RoomImage = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  objectPosition?: string;
  note?: string;
};
export type Equipment = {
  id: 'ultrasound' | 'furniture' | 'computer' | 'printer';
  title: string;
  description: string;
};
export type Room = {
  id: string;
  slug: string;
  title: string;
  description: string;
  surfaceM2: number;
  pricePerDayExTax: number;
  currency: 'EUR';
  equipment: Equipment[];
  images: RoomImage[];
  location: { street: string; postalCode: string; city: string; country: string };
  eligibleProfessions: string[];
  rentalFrequency: 'day';
  availabilityDescription: string;
  status: 'on-request' | 'available' | 'unavailable';
};
export const rooms: Room[] = [
  {
    id: 'opera-echo-01',
    slug: 'salle-echographie-lyon',
    title: 'Cabinet d’échographie',
    description:
      'Un espace de consultation de 20 m² au Centre d’Échographie de la Femme OPÉRA, équipé pour la pratique de l’échographie et proposé à la location à la journée.',
    surfaceM2: 20,
    pricePerDayExTax: 150,
    currency: 'EUR',
    equipment: [
      {
        id: 'ultrasound',
        title: 'Échographe Samsung V8',
        description: 'Modèle 2026. Configuration détaillée à confirmer selon votre pratique.',
      },
      {
        id: 'furniture',
        title: 'Mobilier',
        description: 'Le mobilier de la salle est compris dans la mise à disposition.',
      },
      {
        id: 'computer',
        title: 'Ordinateur',
        description: 'Un ordinateur est présent dans le cabinet.',
      },
      {
        id: 'printer',
        title: 'Imprimante d’échographie',
        description: 'Une imprimante d’échographie complète l’équipement de la salle.',
      },
    ],
    // User-supplied clinic photos. Never describe the pictured Voluson as a Samsung V8.
    // hero1.webp is intentionally omitted: the distinct consultation room is not a rental listing.
    images: [
      {
        src: '/images/clinic2.jpeg',
        alt: 'Salle avec un échographe Voluson, un fauteuil d’examen, un paravent en bois et un bureau près de fenêtres aux rideaux ocre.',
        caption: 'Vue de la salle d’échographie',
        note: 'L’échographe photographié est un Voluson. L’offre de location prévoit un Samsung V8 (2026).',
        width: 1086,
        height: 1448,
        objectPosition: '50% 58%',
      },
      {
        src: '/images/clinic1.jpeg',
        alt: 'Espace d’accueil avec des sièges en rotin, des miroirs, des portes numérotées et l’inscription « Bienvenue au centre Via Sana ».',
        caption: 'Espace d’accueil du centre',
        width: 1170,
        height: 754,
        objectPosition: '50% 50%',
      },
      {
        src: '/images/hero2.webp',
        alt: 'Autre vue de l’espace d’accueil, avec des sièges en rotin de part et d’autre du passage et une étagère murale arrondie.',
        caption: 'Autre vue de l’espace d’accueil',
        width: 680,
        height: 453,
        objectPosition: '50% 50%',
      },
    ],
    location: {
      street: '9 rue du Président Édouard Herriot',
      postalCode: '69001',
      city: 'Lyon',
      country: 'France',
    },
    eligibleProfessions: [
      'Médecins pratiquant l’échographie',
      'Sages-femmes formées à l’échographie',
    ],
    rentalFrequency: 'day',
    availabilityDescription: 'Disponibilités sur demande',
    status: 'on-request',
  },
];
export const featuredRoom = rooms[0];
export const listedRooms = rooms.filter((room) => room.status !== 'unavailable');
export function formatPrice(amount: number) {
  return `${new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)} HT / jour`;
}
export const roomHref = (room: Room) => `/cabinets/${room.slug}`;
export const inquiryHref = (room: Room, visit = false) =>
  `/contact?cabinet=${room.slug}${visit ? '&objet=visite' : ''}`;
