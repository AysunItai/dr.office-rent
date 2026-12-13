import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { EquipmentList, InquiryCTA, PageIntro, SectionHeading } from '@/components/sections';
import { pageMetadata } from '@/lib/site';
export const metadata = pageMetadata(
  'Équipement du cabinet · Samsung V8',
  'Le cabinet de Lyon dispose d’un échographe Samsung V8 modèle 2026, de mobilier, d’un ordinateur et d’une imprimante d’échographie.',
  '/equipements',
);
export default function EquipmentPage() {
  return (
    <>
      <PageIntro
        eyebrow="L’ÉQUIPEMENT"
        title={
          <>
            L’essentiel, sur place.
            <br />
            <em>Votre expertise, en plus.</em>
          </>
        }
        text="Un cabinet équipé pour accueillir votre pratique d’échographie. Voici le matériel confirmé dans la salle proposée à la location."
      />
      <section className="container equipment-feature">
        <div
          className="machine-type"
          role="img"
          aria-label="Samsung V8, modèle 2026. Photographie à venir."
        >
          <span className="eyebrow">L’ÉCHOGRAPHE DU CABINET</span>
          <span className="machine-brand">SAMSUNG</span>
          <span className="machine-model">
            V8<span>2026</span>
          </span>
          <div>
            <Icon name="ultrasound" />
            <span>Photographie de l’équipement à venir</span>
          </div>
        </div>
        <div className="equipment-feature-copy">
          <SectionHeading
            eyebrow="SAMSUNG V8 · MODÈLE 2026"
            title={
              <>
                Au cœur
                <br />
                <em>de l’équipement.</em>
              </>
            }
          />
          <p className="lead">Le cabinet comprend un échographe Samsung V8, modèle 2026.</p>
          <p>
            Pour vérifier que la configuration installée correspond à votre activité, nous vous
            invitons à préciser vos besoins lors de votre demande.
          </p>
          <p>
            Les sondes, options avancées et licences logicielles feront l’objet d’une confirmation
            avec le centre.
          </p>
          <Button href="/contact" variant="text" event="contact_click">
            Parlons de vos besoins
          </Button>
        </div>
      </section>
      <section className="section container">
        <SectionHeading
          eyebrow="LE MATÉRIEL INCLUS"
          title={
            <>
              Un ensemble
              <br />
              <em>clairement défini.</em>
            </>
          }
        />
        <EquipmentList />
      </section>
      <InquiryCTA />
    </>
  );
}
