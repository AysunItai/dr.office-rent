import Link from 'next/link';
import { Brand } from './header';
import { featuredRoom } from '@/lib/rooms';
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div>
            <Brand />
            <p>
              Un lieu pour votre pratique.
              <br />
              Au cœur de Lyon.
            </p>
          </div>
          <div>
            <span className="eyebrow">LE LIEU</span>
            <p>
              Centre d’Échographie de la Femme OPÉRA
              <br />
              {featuredRoom.location.street}
              <br />
              69001 Lyon, France
            </p>
          </div>
          <nav aria-label="Navigation de pied de page">
            <span className="eyebrow">VOTRE PROJET</span>
            <Link href="/cabinets">Découvrir le cabinet</Link>
            <Link href="/conditions">Tarifs & modalités</Link>
            <Link href="/contact">Nous contacter</Link>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} OPÉRA · Cabinets</span>
          <div>
            <Link href="/mentions-legales">Mentions légales</Link>
            <Link href="/politique-de-confidentialite">Confidentialité</Link>
          </div>
          <span>À l’attention des professionnels de santé</span>
        </div>
      </div>
    </footer>
  );
}
