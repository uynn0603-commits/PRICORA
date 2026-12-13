export interface DriveAlbumTheme {
  id: string;
  pageBg: string;
  ink: string;
  muted: string;
  border: string;
  accent: string;
  headerBg: string;
  chipBg: string;
  coverBg: string;
  fontClass: string;
  titleClass: string;
  lightbox: "light" | "dark" | "ivory";
  region: "vietnam" | "china" | "europe";
}

export const DRIVE_ALBUM_THEMES: DriveAlbumTheme[] = [
  {
    id: "viet-lotus",
    pageBg: "#F7F6F0",
    ink: "#1F2D24",
    muted: "#5C6B62",
    border: "#D9E0D6",
    accent: "#2F7D4E",
    headerBg: "rgba(247,246,240,0.96)",
    chipBg: "#EEF3EB",
    coverBg: "#E8EDE5",
    fontClass: "font-jakarta",
    titleClass: "font-semibold tracking-tight",
    lightbox: "light",
    region: "vietnam",
  },
  {
    id: "viet-ao-dai",
    pageBg: "#FFFBF7",
    ink: "#3A1818",
    muted: "#7A5550",
    border: "#EDD5C8",
    accent: "#B83228",
    headerBg: "rgba(255,251,247,0.96)",
    chipBg: "#FCEEE6",
    coverBg: "#F5E8DE",
    fontClass: "font-jakarta",
    titleClass: "font-semibold",
    lightbox: "ivory",
    region: "vietnam",
  },
  {
    id: "viet-tea",
    pageBg: "#F4F0E6",
    ink: "#2C2419",
    muted: "#6B5F4F",
    border: "#DDD3C0",
    accent: "#5C7A3A",
    headerBg: "rgba(244,240,230,0.96)",
    chipBg: "#EAE4D6",
    coverBg: "#E5DDD0",
    fontClass: "font-jakarta",
    titleClass: "font-semibold",
    lightbox: "light",
    region: "vietnam",
  },
  {
    id: "cn-cinnabar",
    pageBg: "#FAF6F4",
    ink: "#2B1512",
    muted: "#735A54",
    border: "#E8D4CE",
    accent: "#9E2B25",
    headerBg: "rgba(250,246,244,0.96)",
    chipBg: "#F8ECE8",
    coverBg: "#F0E2DC",
    fontClass: "font-jakarta",
    titleClass: "font-semibold tracking-wide",
    lightbox: "ivory",
    region: "china",
  },
  {
    id: "cn-ink",
    pageBg: "#F5F5F3",
    ink: "#1C1C1A",
    muted: "#5C5C58",
    border: "#DCDCD6",
    accent: "#8C1F1C",
    headerBg: "rgba(245,245,243,0.96)",
    chipBg: "#EBEBE6",
    coverBg: "#E4E4DE",
    fontClass: "font-jakarta",
    titleClass: "font-semibold",
    lightbox: "light",
    region: "china",
  },
  {
    id: "eu-nordic",
    pageBg: "#F6F8FA",
    ink: "#1A2230",
    muted: "#5C6675",
    border: "#DCE3EA",
    accent: "#3D6B9A",
    headerBg: "rgba(246,248,250,0.96)",
    chipBg: "#E8EEF4",
    coverBg: "#E2E8EF",
    fontClass: "font-jakarta",
    titleClass: "font-semibold tracking-tight",
    lightbox: "light",
    region: "europe",
  },
  {
    id: "eu-classic",
    pageBg: "#FAF8F5",
    ink: "#26221E",
    muted: "#6B645C",
    border: "#E6E0D8",
    accent: "#6B5344",
    headerBg: "rgba(250,248,245,0.96)",
    chipBg: "#F0EBE4",
    coverBg: "#EAE4DC",
    fontClass: "font-inter",
    titleClass: "font-playfair text-[32px] font-medium md:text-[38px]",
    lightbox: "ivory",
    region: "europe",
  },
  {
    id: "eu-olive",
    pageBg: "#F7F7F2",
    ink: "#222820",
    muted: "#5C6258",
    border: "#DDE0D4",
    accent: "#4F6B3C",
    headerBg: "rgba(247,247,242,0.96)",
    chipBg: "#ECEEE4",
    coverBg: "#E4E6DC",
    fontClass: "font-inter",
    titleClass: "font-semibold",
    lightbox: "light",
    region: "europe",
  },
];

export const DRIVE_ALBUM_THEME_BY_ID = Object.fromEntries(DRIVE_ALBUM_THEMES.map((theme) => [theme.id, theme])) as Record<
  string,
  DriveAlbumTheme
>;