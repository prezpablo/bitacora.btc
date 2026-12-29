import type { AppLang } from "@/lib/locale";

export function exampleSealSrc(lang: AppLang = "es"): string {
  if (lang === "pt") return "/aprender/sellos/sello-datos-ejemplo-pt.svg";
  if (lang === "en") return "/aprender/sellos/sello-datos-ejemplo-en.svg";
  return "/aprender/sellos/sello-datos-ejemplo.svg";
}

export function SealImg({
  name,
  alt,
  size = 40,
  lang = "es",
}: {
  name: "sello-verificado" | "sello-hallazgo" | "sello-pista" | "sello-carta-21" | "sello-datos-ejemplo";
  alt: string;
  size?: number;
  lang?: AppLang;
}) {
  const wide = name === "sello-datos-ejemplo";
  const src = wide ? exampleSealSrc(lang) : `/aprender/sellos/${name}.svg`;
  return (
    <img
      src={src}
      alt={alt}
      width={wide ? 220 : size}
      height={wide ? 40 : size}
      className="inline-block shrink-0"
    />
  );
}
