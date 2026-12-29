export function SealImg({
  name,
  alt,
  size = 40,
}: {
  name: "sello-verificado" | "sello-hallazgo" | "sello-pista" | "sello-carta-21";
  alt: string;
  size?: number;
}) {
  return (
    <img
      src={`/aprender/sellos/${name}.svg`}
      alt={alt}
      width={size}
      height={size}
      className="inline-block shrink-0"
    />
  );
}
