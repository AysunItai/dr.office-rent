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
  id: 'ultrasound' | 'furniture' | 'computer' | 'printer' | 'imonecho' | 'medifile' | 'vitale';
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
  includedServices: string[];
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
      'Un cabinet d’échographie de 20 m² au cœur de Lyon, avec Samsung V8 (2026), mobilier et poste informatique. Location à la journée, ménage et consommables inclus.',
    surfaceM2: 20,
    pricePerDayExTax: 150,
    currency: 'EUR',
    equipment: [
      {
        id: 'ultrasound',
        title: 'Échographe Samsung V8',
        description:
          'Modèle 2026, avec une sonde endovaginale (endocavitaire) et une sonde volumique.',
      },
      {
        id: 'furniture',
        title: 'Mobilier',
        description: 'Le mobilier de la salle est compris dans la mise à disposition.',
      },
      {
        id: 'computer',
        title: 'Ordinateur',
        description: 'Poste informatique à disposition.',
      },
      {
        id: 'printer',
        title: 'Imprimante d’échographie',
        description: 'Imprimante d’échographie incluse.',
      },
      { id: 'imonecho', title: 'Imonecho', description: 'Logiciel Imonecho mis à disposition.' },
      { id: 'medifile', title: 'Medifile', description: 'Connexion à la plateforme Medifile.' },
      { id: 'vitale', title: 'Carte Vitale', description: 'Lecteur de carte Vitale disponible.' },
    ],
    includedServices: ['Ménage inclus', 'Consommables inclus'],
    // Authentic client-supplied photographs; original filenames and extensions retained.
    images: [
      {
        src: '/images/img1.jpeg',
        alt: 'Salle d’échographie avec appareil Samsung, lit d’examen, rideaux dorés et mobilier en bois.',
        caption: 'Salle d’échographie équipée',
        width: 1200,
        height: 1600,
        objectPosition: '50% 60%',
      },
      {
        src: '/images/img2.jpeg',
        alt: 'Autre angle de la salle d’examen : meuble de rangement en bois, miroirs et rideaux dorés.',
        caption: 'Un environnement professionnel et soigné',
        width: 1600,
        height: 1200,
      },
      {
        src: '/images/img3.jpeg',
        alt: 'Bureau de consultation avec ordinateur et chaises bleues, devant une fenêtre donnant sur les façades lyonnaises.',
        caption: 'La lumière et les façades de Lyon',
        width: 1600,
        height: 1200,
      },
      {
        src: '/images/img4.jpeg',
        alt: 'Vue d’ensemble de l’espace de consultation, avec bureau en bois, ordinateur et deux chaises bleues.',
        caption: 'L’espace de consultation',
        width: 1600,
        height: 1200,
      },
    ],
    location: {
      street: '9 rue du Président Édouard Herriot',
      postalCode: '69001',
      city: 'Lyon',
      country: 'France',
    },
    eligibleProfessions: ['Médecins échographistes', 'Sages-femmes échographistes'],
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
