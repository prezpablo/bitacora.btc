/**
 * Piezas instaladas.
 * La foto entra sin el lugar: se quita el fondo y se pone naranja #F7931A,
 * cuadrada, como Budapest y El Zonte. Esa es la regla de cada monumento.
 * Sin una foto con licencia libre no hay esa miniatura: el pin queda naranja, con el ₿.
 */
export type StatueId =
  | "budapest"
  | "lugano"
  | "el-zonte"
  | "tokyo"
  | "hanoi"
  | "new-york"
  | "vienna"
  | "buenos-aires";

export type StatuePin = {
  id: StatueId;
  lat: number;
  lon: number;
  year: number;
  /** Vacío cuando no hay una foto con licencia libre. */
  img?: string;
  nameKey:
    | "statueBudapestName"
    | "statueLuganoName"
    | "statueZonteName"
    | "statueTokyoName"
    | "statueHanoiName"
    | "statueNyName"
    | "statueViennaName"
    | "statueBairesName";
  whereKey:
    | "statueBudapestWhere"
    | "statueLuganoWhere"
    | "statueZonteWhere"
    | "statueTokyoWhere"
    | "statueHanoiWhere"
    | "statueNyWhere"
    | "statueViennaWhere"
    | "statueBairesWhere";
  aboutKey:
    | "statueBudapestAbout"
    | "statueLuganoAbout"
    | "statueZonteAbout"
    | "statueTokyoAbout"
    | "statueHanoiAbout"
    | "statueNyAbout"
    | "statueViennaAbout"
    | "statueBairesAbout";
  creditKey?:
    | "statueBudapestCredit"
    | "statueLuganoCredit"
    | "statueZonteCredit"
    | "statueTokyoCredit"
    | "statueHanoiCredit"
    | "statueNyCredit"
    | "statueViennaCredit"
    | "statueBairesCredit";
};

/** Halo dorado. El anillo naranja de comercios y comunidades no lo usa. */
export function statueGlow(px: number) {
  const blur = Math.max(6, Math.round(px * 0.5));
  const reach = Math.max(3, Math.round(px * 0.35));
  return {
    pad: blur + reach,
    shadow: `0 0 0 2px #ffe08a, 0 0 ${blur}px ${reach}px rgba(255,188,40,0.92)`,
  };
}

export const STATUES: StatuePin[] = [
  {
    id: "budapest",
    lat: 47.560722,
    lon: 19.054375,
    year: 2021,
    img: "/statues/budapest.jpg",
    nameKey: "statueBudapestName",
    whereKey: "statueBudapestWhere",
    aboutKey: "statueBudapestAbout",
    creditKey: "statueBudapestCredit",
  },
  {
    id: "lugano",
    lat: 46.0044337,
    lon: 8.9565966,
    year: 2024,
    img: "/statues/lugano.jpg",
    nameKey: "statueLuganoName",
    whereKey: "statueLuganoWhere",
    aboutKey: "statueLuganoAbout",
    creditKey: "statueLuganoCredit",
  },
  {
    id: "el-zonte",
    lat: 13.4954011,
    lon: -89.4424197,
    year: 2025,
    img: "/statues/el-zonte.jpg",
    nameKey: "statueZonteName",
    whereKey: "statueZonteWhere",
    aboutKey: "statueZonteAbout",
    creditKey: "statueZonteCredit",
  },
  {
    id: "tokyo",
    lat: 35.6889169,
    lon: 139.7285756,
    year: 2025,
    img: "/statues/lugano.jpg",
    nameKey: "statueTokyoName",
    whereKey: "statueTokyoWhere",
    aboutKey: "statueTokyoAbout",
    creditKey: "statueTokyoCredit",
  },
  {
    id: "hanoi",
    lat: 20.9973156,
    lon: 105.8683697,
    year: 2025,
    img: "/statues/lugano.jpg",
    nameKey: "statueHanoiName",
    whereKey: "statueHanoiWhere",
    aboutKey: "statueHanoiAbout",
    creditKey: "statueHanoiCredit",
  },
  {
    id: "new-york",
    lat: 40.706877,
    lon: -74.0112654,
    year: 2025,
    img: "/statues/lugano.jpg",
    nameKey: "statueNyName",
    whereKey: "statueNyWhere",
    aboutKey: "statueNyAbout",
    creditKey: "statueNyCredit",
  },
  {
    id: "vienna",
    lat: 48.21344,
    lon: 16.41383,
    year: 2026,
    img: "/statues/vienna.jpg",
    nameKey: "statueViennaName",
    whereKey: "statueViennaWhere",
    aboutKey: "statueViennaAbout",
    creditKey: "statueViennaCredit",
  },
  {
    id: "buenos-aires",
    lat: -34.54663,
    lon: -58.48981,
    year: 2026,
    img: "/statues/buenos-aires.jpg",
    nameKey: "statueBairesName",
    whereKey: "statueBairesWhere",
    aboutKey: "statueBairesAbout",
    creditKey: "statueBairesCredit",
  },
];
