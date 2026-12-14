import { EquipmentShowcase, InquiryCTA, PageIntro } from '@/components/sections';
import { pageMetadata } from '@/lib/site';
export const metadata = pageMetadata(
  'Équipement du cabinet · Samsung V8',
  'Samsung V8 (2026), sondes endovaginale et volumique, Imonecho, connexion Medifile, lecteur de carte Vitale, ordinateur et imprimante d’échographie à Lyon.',
  '/equipements',
);
export default function EquipmentPage() {
  return (
    <>
      <PageIntro
        eyebrow="L’ÉQUIPEMENT"
        title={
          <>
            Un cabinet équipé.
            <br />
            <em>Votre expertise, sur place.</em>
          </>
        }
        text="De l’examen à la consultation, retrouvez le matériel et les logiciels mis à disposition dans le cabinet."
      />
      <EquipmentShowcase />
      <InquiryCTA />
    </>
  );
}
