import { useState } from 'react';
export default function Img({ src, alt, className = '' }) {
  const [bad, setBad] = useState(false);
  return bad
    ? <div className={`img-fb ${className}`} role="img" aria-label={alt}>🛕</div>
    : <img className={className} src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />;
}
