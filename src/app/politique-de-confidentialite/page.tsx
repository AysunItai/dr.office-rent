import { PageIntro } from '@/components/sections';
import { pageMetadata } from '@/lib/site';
import { legalDetails } from '@/lib/legal';
export const metadata = pageMetadata(
  'Politique de confidentialité',
  'Traitement des données des demandes de location, confidentialité, durée de conservation et exercice des droits sur le site OPÉRA Cabinets.',
  '/politique-de-confidentialite',
);
export default function PrivacyPage() {
  const legal = legalDetails();
  return (
    <>
      <PageIntro
        eyebrow="VOS DONNÉES"
        title={
          <>
            Politique de
            <br />
            <em>confidentialité.</em>
          </>
        }
        text="Le formulaire a une seule finalité : permettre un échange sur votre projet de location professionnelle."
      />
      <article className="container legal-content">
        {!legal.ready && (
          <div className="notice">
            Version préparatoire. L’identité du responsable, le contact dédié, la durée de
            conservation et les prestataires doivent être validés avant l’activation des envois.
          </div>
        )}
        <h2>Responsable du traitement</h2>
        <p>
          {legal.entity ||
            'L’identité juridique du responsable du traitement reste à confirmer par l’exploitant.'}
        </p>
        {legal.email && (
          <p>
            Contact : <a href={`mailto:${legal.email}`}>{legal.email}</a>.
          </p>
        )}
        <h2>Données et finalité</h2>
        <p>
          Le formulaire recueille votre nom, votre e-mail professionnel, votre profession et les
          jours souhaités. Le téléphone et le message sont facultatifs. Ces informations permettent
          d’étudier votre projet et de vous répondre ; sans les champs obligatoires, la demande ne
          peut pas être traitée.
        </p>
        <p>
          Ne transmettez aucune donnée de santé ni information concernant vos patients. Les
          informations ne sont pas utilisées pour une prospection commerciale automatique.
        </p>
        <h2>Base du traitement</h2>
        <p>
          Le traitement de votre demande vise à prendre, à votre initiative, les mesures nécessaires
          à l’étude d’une éventuelle location. La case du formulaire atteste votre accord pour être
          recontacté et votre prise de connaissance de cette information. Elle ne vous inscrit à
          aucune liste marketing.
        </p>
        <h2>Destinataires et conservation</h2>
        <p>
          Les demandes sont destinées à la personne chargée de la location. Une fois les envois
          activés, le prestataire d’envoi Resend traite le message pour sa transmission à la
          messagerie professionnelle configurée.
        </p>
        <p>
          Le site ne crée pas de base de données de demandes. Les messages reçus et les données
          techniques des prestataires restent soumis à leurs règles de conservation et aux mesures
          mises en place par l’exploitant.
        </p>
        <p>
          {legal.retention ||
            'La durée de conservation des demandes dans la messagerie et chez les prestataires doit être définie avant l’ouverture du formulaire.'}
        </p>
        <p>
          {legal.processors ||
            'La liste des prestataires retenus, leur localisation et les garanties applicables aux éventuels transferts hors de l’Espace économique européen seront précisées avant activation.'}
        </p>
        <h2>Protection du formulaire</h2>
        <p>
          Un mécanisme limite les tentatives d’envoi. En production, il conserve pendant 15 minutes
          un identifiant calculé à partir de l’adresse IP avec une clé secrète, ainsi qu’un
          compteur. Le contenu de votre demande n’est pas enregistré dans ce mécanisme.
        </p>
        <p>
          Les prestataires d’hébergement et de messagerie peuvent traiter des journaux techniques
          nécessaires au fonctionnement et à la sécurité de leurs services.
        </p>
        <h2>Vos droits</h2>
        <p>
          Vous pouvez demander l’accès à vos données, leur rectification ou leur effacement, ainsi
          que la limitation du traitement et, dans les cas applicables, leur portabilité. Pour
          exercer vos droits, contactez{' '}
          {legal.email ? (
            <a href={`mailto:${legal.email}`}>{legal.email}</a>
          ) : (
            'le responsable du traitement, dont les coordonnées seront précisées avant l’ouverture du formulaire'
          )}
          .
        </p>
        <p>
          Vous pouvez également adresser une réclamation à la{' '}
          <a
            href="https://www.cnil.fr/fr/adresser-une-plainte"
            target="_blank"
            rel="noopener noreferrer"
          >
            CNIL (nouvel onglet)
          </a>
          .
        </p>
        <h2>Cookies, audience et cartes</h2>
        <p>
          Aucun outil de mesure d’audience ni cookie publicitaire n’est activé par cette version du
          site. Aucun service tiers de cartographie n’est chargé automatiquement. Le lien
          d’itinéraire ouvre Google Maps à votre initiative ; sa politique de confidentialité
          s’applique alors.
        </p>
        <p>
          Tout ajout ultérieur d’un outil de mesure fera l’objet d’une information adaptée et,
          lorsque nécessaire, d’un choix préalable. Aucune donnée saisie dans le formulaire ne doit
          être transmise à un outil de mesure d’audience.
        </p>
      </article>
    </>
  );
}
