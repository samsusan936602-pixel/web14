export interface MediaFrameProps {
  desktopSrc: string;
  mobileSrc?: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
}

export function MediaFrame({
  desktopSrc,
  mobileSrc,
  alt,
  className = '',
  imageClassName = '',
  sizes,
}: MediaFrameProps) {
  return (
    <picture className={`block overflow-hidden ${className}`}>
      {mobileSrc ? (
        <source media="(max-width: 639px)" srcSet={mobileSrc} />
      ) : null}
      <img
        src={desktopSrc}
        alt={alt}
        sizes={sizes}
        className={`h-full w-full object-cover ${imageClassName}`}
      />
    </picture>
  );
}
