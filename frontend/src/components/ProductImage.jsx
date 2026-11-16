import { useEffect, useState } from 'react';
import { PLACEHOLDER, resolveImage } from '../lib/images';

/** Muestra la foto del producto o, si falta o no se carga, la imagen de hoja de sustitución. */
export default function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <img
      src={failed ? PLACEHOLDER : resolveImage(src)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
