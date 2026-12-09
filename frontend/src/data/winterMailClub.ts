import { siteConfig } from '../config/siteConfig.ts';

export type MailItemKind = 'print' | 'letter' | 'stickers' | 'bookmark';
export type RegionOption = 'international' | 'india';
export type MeasurementUnit = 'in' | 'mm' | 'cm';
export type ItemCategory = 'Art Print' | 'Letter' | 'Stickers' | 'Bookmark';

export interface ItemDimensions {
  in: string;
  mm: string;
  cm: string;
}

export interface MailClubItem {
  id: string;
  index: number;
  title: string;
  shortLabel: string;
  category: ItemCategory;
  kind: MailItemKind;
  seasonSlug?: string;
  archivedYear?: number;
  isMemory?: boolean;
  dimensions: ItemDimensions;
  materialSpec: string;
  imagePath: string;
  aspectRatio: number;
  summary: string;
  story: string;
  collectorNote: string;
  paletteHex: [string, string, string] | string[];
  highlights: string[];
}

export interface MonthlyCurationSample {
  editionLabel: string;
  text: string;
}

export const MONTHLY_CURATION_SAMPLES: MonthlyCurationSample[] = [
  {
    editionLabel: 'Hearthside Winter Note',
    text: 'Dear Friend, thank you for welcoming this maroon winter envelope into your home. Inside sit two cozy 4x6 prints, a sleepy cat keeping warm by the fire, and a fresh note written at our desk while the kettle sang.',
  },
  {
    editionLabel: 'Afternoon Tea Note',
    text: 'Dear Friend, if this envelope reached your postbox on a quiet afternoon, consider it a gentle invitation to brew something warm. Between drawing the pond duckling and pairing nine cheerful stickers, we jotted down this winter greeting just for you.',
  },
  {
    editionLabel: 'Morning Frost Note',
    text: 'Dear Friend, all five winter keepsakes traveled together inside one maroon paper envelope to keep your desk a little brighter this season. Next month brings a brand-new studio letter, or your own personal note whenever you send an envelope to a friend.',
  },
];

export const SINGLE_CLUB_PLAN = {
  name: `${siteConfig.brandName} Monthly Club`,
  description:
    'One monthly maroon paper envelope containing all five Winter Special Edition keepsakes, paired with a freshly written letter from our studio.',
  international: {
    currencySymbol: siteConfig.pricing.international.currencySymbol,
    price: siteConfig.pricing.international.priceAmount,
    priceLabel: `${siteConfig.pricing.international.currencySymbol}${siteConfig.pricing.international.priceAmount} / month`,
    shippingNote: siteConfig.pricing.international.shippingNote,
    methods: [
      // Archived PayPal Method (keep commented until direct PayPal checkout is re-enabled):
      // { id: 'paypal' as const, label: 'PayPal', detail: 'Card or PayPal balance checkout' },
      { id: 'patreon' as const, label: 'Patreon', detail: 'Monthly membership through Patreon' },
    ],
  },
  india: {
    currencySymbol: siteConfig.pricing.india.currencySymbol,
    price: siteConfig.pricing.india.priceAmount,
    priceLabel: `${siteConfig.pricing.india.currencySymbol}${siteConfig.pricing.india.priceAmount} / month`,
    shippingNote: siteConfig.pricing.india.shippingNote,
    methods: [
      {
        id: 'google_form' as const,
        label: 'India Google Form',
        detail: 'Shipping address, gift note, and payment inside the studio form',
      },
    ],
  },
};

export const WINTER_MAIL_ITEMS: MailClubItem[] = [
  {
    id: 'duck-print',
    index: 0,
    title: 'Winter Pond Duckling Print',
    shortLabel: 'Duckling Print',
    category: 'Art Print',
    kind: 'print',
    seasonSlug: 'winter-2026',
    archivedYear: 2026,
    isMemory: false,
    dimensions: {
      in: '4 × 6 in',
      mm: '102 × 152 mm',
      cm: '10.2 × 15.2 cm',
    },
    materialSpec: '4 × 6 in Paper Art Print, 300 GSM',
    imagePath: '/assets/aistudio/duck_a198017b.png',
    aspectRatio: 0.84,
    summary:
      'A polite, round winter duckling dressed in snow-white feathers and bright tangerine boots. Printed on 300 GSM paper at 4 × 6 inches to keep watch beside your morning tea or bookshelf.',
    story:
      'Sketched after spotting a remarkably round pond duckling standing still in the morning chill like a tiny marshmallow supervisor. He looked so proud of his orange beak that he earned his very own winter art print.',
    collectorNote:
      'Printed on 300 GSM paper at 4 × 6 inches so you can lean it beside a desk lamp, pin it above your monitor, or slip it straight into a postcard frame.',
    paletteHex: ['#E2DCB2', '#FFFFFF', '#FF7B00'],
    highlights: [
      '4 × 6 in (10.2 × 15.2 cm) Winter Pond Duckling art print',
      'Printed on 300 GSM paper with warm cream backdrop and tangerine accents',
      'Easy to frame or perch upright beside your mug',
    ],
  },
  {
    id: 'super-mushroom',
    index: 1,
    title: 'Frostcap Mushroom Patch Card',
    shortLabel: 'Mushroom Print',
    category: 'Art Print',
    kind: 'print',
    seasonSlug: 'winter-2026',
    archivedYear: 2026,
    isMemory: false,
    dimensions: {
      in: '4 × 6 in',
      mm: '102 × 152 mm',
      cm: '10.2 × 15.2 cm',
    },
    materialSpec: '4 × 6 in Mushroom Art Print, 300 GSM',
    imagePath: '/assets/aistudio/supermashroom_1cb2076a.png',
    aspectRatio: 0.96,
    summary:
      'A cheerful crimson toadstool resting over a warm butter-yellow sketchbook grid. A 4 × 6 inch mushroom art print on 300 GSM paper built for cloudy winter afternoons.',
    story:
      'Inspired by a bright red mushroom peeking out beside a mossy garden fence during an early cold snap. We kept its playful drafting grid intact so it feels right at home next to notebooks and sketchbooks.',
    collectorNote:
      'Printed on 300 GSM paper at 4 × 6 inches, matching the Duckling Print so the pair sits effortlessly side by side on a shelf or corkboard.',
    paletteHex: ['#D9CE48', '#F21B24', '#2C2E33'],
    highlights: [
      '4 × 6 in (10.2 × 15.2 cm) companion mushroom art print',
      'Printed on 300 GSM paper with rich crimson cap over a sunlit yellow grid',
      'Tucks neatly alongside journals, planners, or desk frames',
    ],
  },
  {
    id: 'the-pixel-point-letter',
    index: 2,
    title: 'The Pixel Point: Winter Letter',
    shortLabel: 'Winter Letter',
    category: 'Letter',
    kind: 'letter',
    seasonSlug: 'winter-2026',
    archivedYear: 2026,
    isMemory: false,
    dimensions: {
      in: '8.3 × 11.7 in (A4, folded)',
      mm: '210 × 297 mm (A4, folded)',
      cm: '21.0 × 29.7 cm (A4, folded)',
    },
    materialSpec: 'A4 Curated Paper Letter, Folded',
    imagePath: '/assets/aistudio/LETTERPIXEL_3fa41eac.png',
    aspectRatio: 0.71,
    summary:
      'A curated A4 paper letter folded neatly into the envelope. Carries fresh seasonal words from The Pixel Point to every subscriber, or your own heartfelt message when sent to a friend.',
    story:
      'Every monthly envelope opens with a warm hello framed by pixel hearts and neat ruled lines. The Pixel Point writes a fresh winter note for subscribers each edition, or folds in your own letter when you send a parcel to someone dear.',
    collectorNote:
      'Folded down from a full A4 sheet of paper so it opens wide like a keepsake greeting filled with words from The Pixel Point or your personal note.',
    paletteHex: ['#7A0A0A', '#FFFFFF', '#2B2B2B'],
    highlights: [
      'Full A4 heart-bordered paper letter folded into the envelope',
      'Written by The Pixel Point specifically for each monthly subscriber dispatch',
      'Carries your personal draft message when gifted to a friend',
    ],
  },
  {
    id: 'pixel-stickers',
    index: 3,
    title: 'Hearth & Bloom Sticker Sheet',
    shortLabel: 'Sticker Sheet',
    category: 'Stickers',
    kind: 'stickers',
    seasonSlug: 'winter-2026',
    archivedYear: 2026,
    isMemory: false,
    dimensions: {
      in: '4.3 × 6.1 in',
      mm: '110 × 155 mm',
      cm: '11.0 × 15.5 cm',
    },
    materialSpec: 'Vinyl Sticker Sheet',
    imagePath: '/assets/aistudio/pixelstickers_9fea9fa2.png',
    aspectRatio: 0.72,
    summary:
      'A cozy nine-piece vinyl sticker sheet brimming with tiny pixel companions: a calico cat napping on stacked books, a blush instant camera, sweet cherries, blossoms, and a glowing campfire.',
    story:
      'Designed for anyone who loves adding small cheerful touches to notebooks, laptop lids, water bottles, and letters to friends. Each of the nine vinyl stickers has its own distinct mood for bright winter journaling.',
    collectorNote:
      'Nine peel-ready vinyl stickers arranged on one handy 4.3 × 6.1 inch sheet so you can use a few right away and save favorites for later.',
    paletteHex: ['#E83878', '#FF6A13', '#F5A6D0'],
    highlights: [
      'Includes nine kiss-cut vinyl stickers on one 4.3 × 6.1 in sheet',
      'Features the Sleeping Book Cat, Blush Camera, Cherries, and Campfire',
      'Sized for planners, laptop sleeves, mugs, and stationery',
    ],
  },
  {
    id: 'campfire-bookmark',
    index: 4,
    title: 'Campfire Cat Starry Bookmark',
    shortLabel: 'Cat Bookmark',
    category: 'Bookmark',
    kind: 'bookmark',
    seasonSlug: 'winter-2026',
    archivedYear: 2026,
    isMemory: false,
    dimensions: {
      in: '2.9 × 4.1 in (A7)',
      mm: '74 × 105 mm (A7)',
      cm: '7.4 × 10.5 cm (A7)',
    },
    materialSpec: 'A7 Paper Bookmark, 300 GSM',
    imagePath: '/assets/aistudio/pixelbookmark_6ac645f3.png',
    aspectRatio: 0.34,
    summary:
      'An A7 bookmark printed on 300 GSM paper featuring a snug orange tabby warming its paws by a pixel campfire beneath a crescent moon and swirling midnight star trails.',
    story:
      'Drawn for late-evening reading sessions under a blanket when the wind picks up outside. That little ginger cat sits quietly beside the embers to save your exact page until tomorrow night.',
    collectorNote:
      'Compact A7 bookmark printed on sturdy 300 GSM paper so it keeps its shape neatly inside paperbacks and winter journals.',
    paletteHex: ['#1A2B42', '#E8741E', '#FFD447'],
    highlights: [
      'A7 bookmark (2.9 × 4.1 in) printed on sturdy 300 GSM paper',
      'Starring our campfire tabby under a crescent moon and star trails',
      'Fits paperbacks, pocket diaries, and winter novels comfortably',
    ],
  },
];
