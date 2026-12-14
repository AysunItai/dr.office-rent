import type { Equipment } from './rooms';

export type TourHotspot = {
  id: string;
  label: string;
  equipmentId: Equipment['id'];
  // Percentages of the original, uncropped photograph, measured from its top-left corner.
  x: number;
  y: number;
};
export type TourScene = {
  src: string;
  title: string;
  description: string;
  hotspots: TourHotspot[];
};

// Only this room has an inspected photographic tour. Future rooms require their own annotations.
export const tourRoomId = 'opera-echo-01';
export const tourScenes: TourScene[] = [
  {
    src: '/images/img1.jpeg',
    title: 'La salle d’échographie',
    description:
      'L’appareil Samsung, le lit d’examen et les rideaux dorés : une première vue de la salle.',
    hotspots: [
      { id: 'samsung', label: 'Samsung V8 · 2026', equipmentId: 'ultrasound', x: 17, y: 59 },
    ],
  },
  {
    src: '/images/img2.jpeg',
    title: 'La salle, sous un autre angle',
    description: 'Le mobilier en bois et les rangements de la salle d’examen.',
    hotspots: [
      { id: 'storage', label: 'Mobilier de la salle', equipmentId: 'furniture', x: 52, y: 61 },
    ],
  },
  {
    src: '/images/img3.jpeg',
    title: 'Le poste de consultation',
    description: 'Un bureau avec ordinateur, à la lumière de la fenêtre et des façades lyonnaises.',
    hotspots: [
      { id: 'computer', label: 'Poste informatique', equipmentId: 'computer', x: 54, y: 57 },
    ],
  },
  {
    src: '/images/img4.jpeg',
    title: 'Votre espace de travail',
    description: 'Une vue plus large du bureau et des sièges de consultation.',
    hotspots: [
      { id: 'chairs', label: 'Mobilier de consultation', equipmentId: 'furniture', x: 58, y: 75 },
    ],
  },
];
