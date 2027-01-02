import React from 'react';

// Pozele stau în folderul public/. Stilurile de mai jos așază poza și formularul la aceeași dimensiune.
const CSS = `
  :has(> .auth-photo) { display: grid; grid-template-columns: minmax(0, 28rem); justify-content: center; align-content: center; align-items: stretch; gap: 16px; }
  .auth-photo { position: relative; width: 100%; height: 220px; overflow: hidden; border-radius: 16px; box-shadow: 0 20px 25px -5px rgba(0,0,0,.1); }
  .auth-photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  @media (min-width: 768px) {
    :has(> .auth-photo) { grid-template-columns: repeat(2, minmax(0, 28rem)); }
    .auth-photo { height: auto; min-height: 600px; clip-path: polygon(0 0, 100% 0, calc(100% - 40px) 100%, 0 100%); }
    .auth-photo + div { display: flex; flex-direction: column; justify-content: center; }
  }
`;

export default function AuthPhoto({ mode }) {
  const file = mode === 'signup' ? 'signup' : mode === 'reset' ? 'reset' : 'login';
  return (
    <div className="auth-photo">
      <style>{CSS}</style>
      <img key={file} src={`/auth-${file}.jpg`} alt="" />
    </div>
  );
}
