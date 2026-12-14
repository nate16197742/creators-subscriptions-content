import { useState } from 'react';

interface Props {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

// Image with a shimmering skeleton until loaded
export default function SmartImage({ src, alt, className = '', imgClassName = '' }: Props) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded && <div className="skeleton absolute inset-0" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
    </div>
  );
}
