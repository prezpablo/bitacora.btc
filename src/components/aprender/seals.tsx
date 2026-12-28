export function SealImg({
  name,
  alt,
  size = 40,
}: {
  name: "sello-verificado" | "sello-hallazgo" | "sello-pista" | "sello-carta-21" | "sello-datos-ejemplo";
  alt: string;
  size?: number;
}) {
  const wide = name === "sello-datos-ejemplo";
  return (
    <img
      src={`/aprender/sellos/${name}.svg`}
      alt={alt}
      width={wide ? 220 : size}
      height={wide ? 40 : size}
      className="inline-block shrink-0"
    />
  );
}
