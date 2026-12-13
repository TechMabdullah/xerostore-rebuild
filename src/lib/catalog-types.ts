export interface CatalogVariant {
  id: string;
  label: string;
  durationMonths: number;
  accountType:
    | "private_account"
    | "shared_slot"
    | "own_account_activation"
    | "key_or_code";
  deliveryType:
    | "instant_stock"
    | "own_account_activation"
    | "invite_link"
    | "downloadable_file";
  region: string;
  pricePkr: number;
  priceUsd: number;
  warrantyDays: number;
  availableStock: number;
  lowStockThreshold: number;
  isBestValue: boolean;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  image: string;
  deliveryTimeLabel: string;
  warrantyPolicy: string;
  replacementRules: string;
  whatsIncluded: string[];
  variants: CatalogVariant[];
}

export const FALLBACK_CATALOG: CatalogProduct[] = [
  {
    id: "prod-ai-pro",
    slug: "ai-pro-workspace",
    title: "AI Pro Workspace Plan",
    subtitle: "Priority model access, higher context & image generation",
    description:
      "Full-featured AI productivity plan delivered via private account or activation on your existing email with full-duration warranty.",
    category: "AI Tools",
    image: "/assets/new/product-obsidian.svg",
    deliveryTimeLabel: "Instant – 15 mins",
    warrantyPolicy: "Full duration replacement warranty",
    replacementRules:
      "Free replacement within warranty period if access drops—just submit a screenshot via My Plans.",
    whatsIncluded: [
      "Priority model & reasoning access",
      "Fast response queue & file uploads",
      "Full warranty coverage for chosen duration",
    ],
    variants: [
      {
        id: "var-ai-1m-slot",
        label: "1 Month · Shared Slot",
        durationMonths: 1,
        accountType: "shared_slot",
        deliveryType: "instant_stock",
        region: "Global",
        pricePkr: 1450,
        priceUsd: 5.5,
        warrantyDays: 30,
        availableStock: 4,
        lowStockThreshold: 5,
        isBestValue: false,
      },
      {
        id: "var-ai-3m-priv",
        label: "3 Months · Private Account",
        durationMonths: 3,
        accountType: "private_account",
        deliveryType: "instant_stock",
        region: "Global",
        pricePkr: 3900,
        priceUsd: 14,
        warrantyDays: 90,
        availableStock: 7,
        lowStockThreshold: 5,
        isBestValue: false,
      },
      {
        id: "var-ai-12m-act",
        label: "12 Months · Own Account",
        durationMonths: 12,
        accountType: "own_account_activation",
        deliveryType: "own_account_activation",
        region: "Global",
        pricePkr: 13500,
        priceUsd: 49,
        warrantyDays: 365,
        availableStock: -1,
        lowStockThreshold: 0,
        isBestValue: true,
      },
    ],
  },
  {
    id: "prod-stream-4k",
    slug: "ultra-4k-streaming-pass",
    title: "Ultra 4K Streaming Pass",
    subtitle: "4K HDR multi-device streaming with dedicated profile PIN",
    description:
      "Pin-locked dedicated streaming slot or full private account with instant credential delivery on payment approval.",
    category: "Streaming",
    image: "/assets/new/product-kinetic.svg",
    deliveryTimeLabel: "Instant on approval",
    warrantyPolicy: "30-day / full-term replacement guarantee",
    replacementRules:
      "Instant automated slot replacement if a credential stops working during your active term.",
    whatsIncluded: [
      "4K UHD + Dolby Atmos quality",
      "PIN-protected personal profile",
      "Works on TV, mobile, and desktop",
    ],
    variants: [
      {
        id: "var-str-1m",
        label: "1 Month · Shared Slot",
        durationMonths: 1,
        accountType: "shared_slot",
        deliveryType: "instant_stock",
        region: "Global",
        pricePkr: 650,
        priceUsd: 2.5,
        warrantyDays: 30,
        availableStock: 3,
        lowStockThreshold: 5,
        isBestValue: false,
      },
      {
        id: "var-str-6m",
        label: "6 Months · Shared Slot",
        durationMonths: 6,
        accountType: "shared_slot",
        deliveryType: "instant_stock",
        region: "Global",
        pricePkr: 3400,
        priceUsd: 12.5,
        warrantyDays: 180,
        availableStock: 9,
        lowStockThreshold: 5,
        isBestValue: false,
      },
      {
        id: "var-str-12m",
        label: "12 Months · Private Account",
        durationMonths: 12,
        accountType: "private_account",
        deliveryType: "instant_stock",
        region: "Global",
        pricePkr: 6200,
        priceUsd: 22.5,
        warrantyDays: 365,
        availableStock: 2,
        lowStockThreshold: 5,
        isBestValue: true,
      },
    ],
  },
  {
    id: "prod-cloud-vpn",
    slug: "stealth-vpn-pro",
    title: "Stealth VPN Pro Key",
    subtitle: "Encrypted multi-hop routing for up to 6 devices",
    description:
      "Official activation key or dedicated account credentials for high-speed encrypted browsing across desktop and mobile.",
    category: "VPN",
    image: "/assets/new/product-vertex.svg",
    deliveryTimeLabel: "Instant key delivery",
    warrantyPolicy: "Full-term key replacement warranty",
    replacementRules:
      "If a key fails activation, a verified replacement is issued within minutes.",
    whatsIncluded: [
      "60+ global server locations",
      "Kill switch & WireGuard protocol",
      "6 simultaneous device connections",
    ],
    variants: [
      {
        id: "var-vpn-1m",
        label: "1 Month · Key / Code",
        durationMonths: 1,
        accountType: "key_or_code",
        deliveryType: "instant_stock",
        region: "Global",
        pricePkr: 550,
        priceUsd: 2,
        warrantyDays: 30,
        availableStock: 14,
        lowStockThreshold: 5,
        isBestValue: false,
      },
      {
        id: "var-vpn-12m",
        label: "12 Months · Key / Code",
        durationMonths: 12,
        accountType: "key_or_code",
        deliveryType: "instant_stock",
        region: "Global",
        pricePkr: 3800,
        priceUsd: 14,
        warrantyDays: 365,
        availableStock: 5,
        lowStockThreshold: 5,
        isBestValue: true,
      },
    ],
  },
  {
    id: "prod-design-suite",
    slug: "creative-cloud-team-invite",
    title: "Creative Suite Team Invite",
    subtitle: "Official invite activation on your personal email",
    description:
      "Get invited directly to a verified team seat on your own email—keep your cloud files, fonts, and presets intact.",
    category: "Software",
    image: "/assets/new/product-monolith.svg",
    deliveryTimeLabel: "15 – 45 mins",
    warrantyPolicy: "Full duration seat warranty",
    replacementRules:
      "Re-invited immediately if a team seat ever drops during your paid term.",
    whatsIncluded: [
      "Activated on your own email",
      "100GB cloud workspace sync",
      "Windows, macOS & iPad apps",
    ],
    variants: [
      {
        id: "var-des-3m",
        label: "3 Months · Own Account",
        durationMonths: 3,
        accountType: "own_account_activation",
        deliveryType: "invite_link",
        region: "Global",
        pricePkr: 4500,
        priceUsd: 16.5,
        warrantyDays: 90,
        availableStock: -1,
        lowStockThreshold: 0,
        isBestValue: false,
      },
      {
        id: "var-des-12m",
        label: "12 Months · Own Account",
        durationMonths: 12,
        accountType: "own_account_activation",
        deliveryType: "invite_link",
        region: "Global",
        pricePkr: 14800,
        priceUsd: 54,
        warrantyDays: 365,
        availableStock: -1,
        lowStockThreshold: 0,
        isBestValue: true,
      },
    ],
  },
  {
    id: "prod-music-hifi",
    slug: "hifi-music-individual",
    title: "HiFi Music Individual Plan",
    subtitle: "Lossless audio, offline downloads & zero ads",
    description:
      "Upgrade your existing music account or receive a fresh private login with lossless streaming and offline sync.",
    category: "Music",
    image: "/assets/new/product-folio.svg",
    deliveryTimeLabel: "Instant – 20 mins",
    warrantyPolicy: "Full duration replacement warranty",
    replacementRules:
      "Instant renewal or replacement if plan reverts before expiry.",
    whatsIncluded: [
      "Lossless audio & offline mode",
      "Keep your existing playlists",
      "Zero ads across all devices",
    ],
    variants: [
      {
        id: "var-mus-1m",
        label: "1 Month · Private Account",
        durationMonths: 1,
        accountType: "private_account",
        deliveryType: "instant_stock",
        region: "Global",
        pricePkr: 490,
        priceUsd: 1.8,
        warrantyDays: 30,
        availableStock: 0,
        lowStockThreshold: 5,
        isBestValue: false,
      },
      {
        id: "var-mus-12m",
        label: "12 Months · Own Account",
        durationMonths: 12,
        accountType: "own_account_activation",
        deliveryType: "own_account_activation",
        region: "Global",
        pricePkr: 3600,
        priceUsd: 13,
        warrantyDays: 365,
        availableStock: -1,
        lowStockThreshold: 0,
        isBestValue: true,
      },
    ],
  },
  {
    id: "prod-game-pass",
    slug: "ultimate-game-pass-key",
    title: "Ultimate Game Pass Key",
    subtitle: "Redeemable digital key for PC & console libraries",
    description:
      "Instant digital code delivered directly to your ZEROKHANN account vault upon payment verification.",
    category: "Gaming",
    image: "/assets/new/product-icons.svg",
    deliveryTimeLabel: "Instant key delivery",
    warrantyPolicy: "Redemption guarantee",
    replacementRules:
      "Guaranteed working code; record screen during redemption for instant replacement if invalid.",
    whatsIncluded: [
      "100+ PC & console titles",
      "Day-one releases & EA Play",
      "Instant encrypted key reveal",
    ],
    variants: [
      {
        id: "var-gam-1m",
        label: "1 Month · Key / Code",
        durationMonths: 1,
        accountType: "key_or_code",
        deliveryType: "instant_stock",
        region: "Global",
        pricePkr: 1850,
        priceUsd: 6.75,
        warrantyDays: 30,
        availableStock: 6,
        lowStockThreshold: 5,
        isBestValue: false,
      },
      {
        id: "var-gam-3m",
        label: "3 Months · Key / Code",
        durationMonths: 3,
        accountType: "key_or_code",
        deliveryType: "instant_stock",
        region: "Global",
        pricePkr: 4900,
        priceUsd: 17.8,
        warrantyDays: 90,
        availableStock: 3,
        lowStockThreshold: 5,
        isBestValue: true,
      },
    ],
  },
];
