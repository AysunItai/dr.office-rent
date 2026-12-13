import { Button } from '@/components/button';
export default function NotFound() {
  return (
    <div className="container empty-state">
      <span className="eyebrow">ERREUR 404</span>
      <h1>
        Cette page
        <br />
        <em>reste à trouver.</em>
      </h1>
      <p>Le lien suivi ne correspond pas à une page de notre site.</p>
      <Button href="/">Revenir à l’accueil</Button>
    </div>
  );
}
