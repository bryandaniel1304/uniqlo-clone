import rawData from "./data.json";

export type BannerKind = "image" | "video";

export type BannerData = {
  slug: string;
  href: string;
  variant: "default" | "withPrice";
  title: string;
  description: string;
  priceText: string;
  priceTextColor: string;
  dualPriceText: string;
  priceLabel: string;
  kind: BannerKind;
  desktopImage: string;
  mobileImage: string;
  desktopVideo?: string;
  mobileVideo?: string;
  badge?: string;
  badgeAlt?: string;
};

export type HeroData = Omit<BannerData, "badge" | "badgeAlt">;

export type CategoryData = {
  slug: string;
  title: string;
  image: string;
  href: string;
};

export type AppData = {
  name: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  icon: string;
};

export type SlideData = {
  type: "main" | "sub";
  colorCode: string | null;
  colorDisplayCode: string | null;
  colorName: string | null;
  src: string;
  chip: string | null;
};

export type ColorChipData = {
  displayCode: string;
  name: string;
  chip: string;
  slideIndex: number;
};

export type ProductData = {
  id: string;
  name: string;
  href: string;
  image: string;
  price: number;
  originalPrice: number | null;
  limitedOfferLabel: string | null;
  isBestseller: boolean;
  slides: SlideData[];
  initialSlide: number;
  defaultColor: string;
  colors: ColorChipData[];
};

export type CarouselKey = "1" | "2" | "3" | "4";

export type HomeData = {
  hero: HeroData;
  banners: Record<string, BannerData>;
  categories: CategoryData[];
  apps: AppData[];
  carousels: Record<CarouselKey, ProductData[]>;
  carouselOrder: { after: string; key: CarouselKey }[];
};

export const homeData = rawData as unknown as HomeData;

export function formatRupiah(value: number): string {
  return `Rp${new Intl.NumberFormat("id-ID").format(value)}`;
}

export const LIVE = {
  home: "https://www.uniqlo.com/id/id/",
  men: "https://www.uniqlo.com/id/id/men",
  kids: "https://www.uniqlo.com/id/id/kids",
  baby: "https://www.uniqlo.com/id/id/baby",
  women: "https://www.uniqlo.com/id/id/women",
  wishlist: "https://www.uniqlo.com/id/id/wishlist",
  member: "https://www.uniqlo.com/id/id/member",
  cart: "https://www.uniqlo.com/id/id/cart",
} as const;

export const FOOTER_LINKS: { label: string; href: string }[] = [
  {
    label: "Metode pengiriman / Gratis ongkir min IDR 699K / Pick Up di Toko",
    href: "https://faq-id.uniqlo.com/pkb_Home_UQ_ID?l=in&c=category_uq_th%3AUQID_CAT07_01",
  },
  {
    label: "Shopping Guide",
    href: "https://faq-id.uniqlo.com/pkb_Home_UQ_ID?id=kA0Ie000000TP98&l=in&c=category_uq_th%3AFor_first_time_online_visitor&fs=Search&pn=1",
  },
  {
    label: "Membership",
    href: "https://faq-id.uniqlo.com/pkb_Home_UQ_ID?id=kA0Ie000000TP6u&q=withdraw&l=in&fs=Search&pn=1",
  },
  {
    label: "Kebijakan Pengembalian",
    href: "https://faq-id.uniqlo.com/pkb_Home_UQ_ID?id=kA0Ie000000TO5LKAW&l=in&fs=Search&pn=1",
  },
  { label: "FAQs", href: "https://faq-id.uniqlo.com/pkb_Home_UQ_ID?l=in" },
  {
    label: "Syarat & Ketentuan",
    href: "https://faq-id.uniqlo.com/pkb_Home_UQ_ID?id=kA0Ie000000TOPW&l=in&c=category_uq_th%3AUQID_C8_3&fs=Search&pn=1",
  },
  {
    label: "Aturan Privasi",
    href: "https://faq-id.uniqlo.com/pkb_Home_UQ_ID?l=in&c=category_uq_th%3AUQID_C8_1",
  },
  {
    label: "Aksesibilitas",
    href: "https://faq-id.uniqlo.com/pkb_Home_UQ_ID?id=kA0Ie000000TOno&q=akses&l=in&fs=Search&pn=1",
  },
  {
    label: "Informasi Perusahaan",
    href: "https://faq-id.uniqlo.com/pkb_Home_UQ_ID?l=in&c=category_uq_th%3AUQID_C9",
  },
  { label: "OSS", href: "https://www.uniqlo.com/id/id/spl/oss" },
];

export const COOKIE_POLICY_URL =
  "https://faq-id.uniqlo.com/pkb_Home_UQ_ID?id=kA0Ie000000TOno&l=in&c=category_uq_th%3AUQID_C8_2&fs=Search&pn=1";

export const FOOTER_SOCIALS: { name: string; label: string; href: string }[] = [
  { name: "facebook", label: "facebook", href: "https://www.facebook.com/UniqloIndonesiaOfficial/" },
  { name: "twitter", label: "twitter", href: "https://x.com/uniqloindonesia/" },
  { name: "instagram", label: "instagram", href: "https://www.instagram.com/uniqloindonesia/" },
  { name: "youtube", label: "youtube", href: "https://www.youtube.com/@UNIQLOINDONESIAOFFICIAL" },
];

export const FOOTER_CONTACT: string[] = [
  "Hubungi Kami Untuk Layanan Pengaduan Konsumen UNIQLO Indonesia:",
  "0-800-14-01963 dan customersupport@uniqlo.co.id",
  "Layanan Pengaduan Konsumen, Direktorat Jendral Perlindungan Konsumen dan Tertib Niaga, Kementrian Perdagangan Republik Indonesia:",
  "0853 111 1010 (Whatsapp)",
  "Pelaporan Rekan Bisnis terhadap dugaan pelanggaran oleh karyawan UNIQLO Indonesia: frid.whistleblowing@uniqlo.co.id",
];

export const COPYRIGHT_TEXT =
  "Hak Cipta © UNIQLO Co., Ltd. Semua hak dilindungi undang-undang.";
