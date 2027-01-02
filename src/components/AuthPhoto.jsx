import React from 'react';

// Pozele stau în folderul public/. Panoul apare doar pe ecrane late; formularul rămâne neschimbat.
export default function AuthPhoto({ mode }) {
  const file = mode === 'signup' ? 'signup' : mode === 'reset' ? 'reset' : 'login';
  return (
    <div className="hidden md:block w-72 self-center h-[540px] shrink-0 rounded-l-[36px] overflow-hidden shadow-xl mr-2"
      style={{ clipPath: 'polygon(0 0, 100% 0, 86% 100%, 0 100%)' }}>
      <img key={file} src={`/auth-${file}.jpg`} alt="" className="w-full h-full object-cover" />
    </div>
  );
}
