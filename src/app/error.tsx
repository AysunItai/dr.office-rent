'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="container empty-state">
      <span className="eyebrow">UNE INTERRUPTION INATTENDUE</span>
      <h1>
        Reprenons
        <br />
        <em>dans un instant.</em>
      </h1>
      <p>La page n’a pas pu être affichée. Vous pouvez réessayer.</p>
      <button className="button button-primary" onClick={reset}>
        Réessayer
      </button>
    </div>
  );
}
