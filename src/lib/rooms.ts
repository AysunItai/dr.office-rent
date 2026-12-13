export type RoomImage = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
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
    // Add only client-approved photographs of this specific room. See docs/ASSETS.md.
    images: [],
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
