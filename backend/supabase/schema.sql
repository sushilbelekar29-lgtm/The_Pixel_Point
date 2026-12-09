-- ==============================================================================
-- The Pixel Point: Winter Mail Club — Supabase PostgreSQL & Storage Schema
-- Run this SQL once in Supabase Dashboard -> SQL Editor.
-- Scope: Website & artist studio content only (current editions & permanent
-- post-Christmas Archive memories). Zero subscriber PII tables live here.
-- Security architecture: Row Level Security (RLS) is ENABLED with NO public policies
-- (default-deny for anon/browser tokens). Only the standalone Backend service using
-- SUPABASE_SERVICE_ROLE_KEY reads/writes rows and issues signed artwork URLs.
-- ==============================================================================

-- 1. Studio Editions & Permanent Seasonal Archive Memories (Stored Indefinitely)
CREATE TABLE IF NOT EXISTS public.archive_memories (
  id text PRIMARY KEY,
  sort_order integer NOT NULL DEFAULT 0,
  title text NOT NULL,
  short_label text NOT NULL,
  category text NOT NULL CHECK (category IN ('Art Print', 'Letter', 'Stickers', 'Bookmark')),
  kind text NOT NULL CHECK (kind IN ('print', 'letter', 'stickers', 'bookmark')),
  season_slug text NOT NULL,
  archived_year integer NOT NULL,
  is_memory boolean NOT NULL DEFAULT false,
  dimensions_in text NOT NULL,
  dimensions_mm text NOT NULL,
  dimensions_cm text NOT NULL,
  material_spec text NOT NULL,
  image_path text NOT NULL,
  storage_object_path text,
  aspect_ratio numeric NOT NULL DEFAULT 0.8,
  summary text NOT NULL,
  story text NOT NULL,
  collector_note text NOT NULL,
  palette_hex text[] NOT NULL DEFAULT '{}',
  highlights text[] NOT NULL DEFAULT '{}',
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_archive_memories_season
  ON public.archive_memories (is_memory, archived_year DESC, sort_order ASC);

-- Enable Strict Row Level Security (Default Deny for Direct Browser Access)
ALTER TABLE public.archive_memories ENABLE ROW LEVEL SECURITY;

-- Provision Private Storage Bucket for Indefinite Studio Artwork & Seasonal Memories
INSERT INTO storage.buckets (id, name, public)
VALUES ('archive-memories', 'archive-memories', false)
ON CONFLICT (id) DO NOTHING;

-- Seed Initial Winter Edition Items (Idempotent Upsert)
INSERT INTO public.archive_memories (
  id, sort_order, title, short_label, category, kind, season_slug, archived_year, is_memory,
  dimensions_in, dimensions_mm, dimensions_cm, material_spec, image_path, aspect_ratio,
  summary, story, collector_note, palette_hex, highlights
) VALUES
(
  'duck-print', 0, 'Winter Pond Duckling Print', 'Duckling Print', 'Art Print', 'print',
  'winter-2026', 2026, false,
  '4 × 6 in', '102 × 152 mm', '10.2 × 15.2 cm',
  '4 × 6 in Paper Art Print, 300 GSM',
  '/assets/aistudio/duck_a198017b.png', 0.84,
  'A polite, round winter duckling dressed in snow-white feathers and bright tangerine boots. Printed on 300 GSM paper at 4 × 6 inches to keep watch beside your morning tea or bookshelf.',
  'Sketched after spotting a remarkably round pond duckling standing still in the morning chill like a tiny marshmallow supervisor. He looked so proud of his orange beak that he earned his very own winter art print.',
  'Printed on 300 GSM paper at 4 × 6 inches so you can lean it beside a desk lamp, pin it above your monitor, or slip it straight into a postcard frame.',
  ARRAY['#E2DCB2', '#FFFFFF', '#FF7B00'],
  ARRAY['4 × 6 in (10.2 × 15.2 cm) Winter Pond Duckling art print', 'Printed on 300 GSM paper with warm cream backdrop and tangerine accents', 'Easy to frame or perch upright beside your mug']
),
(
  'super-mushroom', 1, 'Frostcap Mushroom Patch Card', 'Mushroom Print', 'Art Print', 'print',
  'winter-2026', 2026, false,
  '4 × 6 in', '102 × 152 mm', '10.2 × 15.2 cm',
  '4 × 6 in Mushroom Art Print, 300 GSM',
  '/assets/aistudio/supermashroom_1cb2076a.png', 0.96,
  'A cheerful crimson toadstool resting over a warm butter-yellow sketchbook grid. A 4 × 6 inch mushroom art print on 300 GSM paper built for cloudy winter afternoons.',
  'Inspired by a bright red mushroom peeking out beside a mossy garden fence during an early cold snap. We kept its playful drafting grid intact so it feels right at home next to notebooks and sketchbooks.',
  'Printed on 300 GSM paper at 4 × 6 inches, matching the Duckling Print so the pair sits effortlessly side by side on a shelf or corkboard.',
  ARRAY['#D9CE48', '#F21B24', '#2C2E33'],
  ARRAY['4 × 6 in (10.2 × 15.2 cm) companion mushroom art print', 'Printed on 300 GSM paper with rich crimson cap over a sunlit yellow grid', 'Tucks neatly alongside journals, planners, or desk frames']
),
(
  'the-pixel-point-letter', 2, 'The Pixel Point: Winter Letter', 'Winter Letter', 'Letter', 'letter',
  'winter-2026', 2026, false,
  '8.3 × 11.7 in (A4, folded)', '210 × 297 mm (A4, folded)', '21.0 × 29.7 cm (A4, folded)',
  'A4 Curated Paper Letter, Folded',
  '/assets/aistudio/LETTERPIXEL_3fa41eac.png', 0.71,
  'A curated A4 paper letter folded neatly into the envelope. Carries fresh seasonal words from The Pixel Point to every subscriber, or your own heartfelt message when sent to a friend.',
  'Every monthly envelope opens with a warm hello framed by pixel hearts and neat ruled lines. The Pixel Point writes a fresh winter note for subscribers each edition, or folds in your own letter when you send a parcel to someone dear.',
  'Folded down from a full A4 sheet of paper so it opens wide like a keepsake greeting filled with words from The Pixel Point or your personal note.',
  ARRAY['#7A0A0A', '#FFFFFF', '#2B2B2B'],
  ARRAY['Full A4 heart-bordered paper letter folded into the envelope', 'Written by The Pixel Point specifically for each monthly subscriber dispatch', 'Carries your personal draft message when gifted to a friend']
),
(
  'pixel-stickers', 3, 'Hearth & Bloom Sticker Sheet', 'Sticker Sheet', 'Stickers', 'stickers',
  'winter-2026', 2026, false,
  '4.3 × 6.1 in', '110 × 155 mm', '11.0 × 15.5 cm',
  'Vinyl Sticker Sheet',
  '/assets/aistudio/pixelstickers_9fea9fa2.png', 0.72,
  'A cozy nine-piece vinyl sticker sheet brimming with tiny pixel companions: a calico cat napping on stacked books, a blush instant camera, sweet cherries, blossoms, and a glowing campfire.',
  'Designed for anyone who loves adding small cheerful touches to notebooks, laptop lids, water bottles, and letters to friends. Each of the nine vinyl stickers has its own distinct mood for bright winter journaling.',
  'Nine peel-ready vinyl stickers arranged on one handy 4.3 × 6.1 inch sheet so you can use a few right away and save favorites for later.',
  ARRAY['#E83878', '#FF6A13', '#F5A6D0'],
  ARRAY['Includes nine kiss-cut vinyl stickers on one 4.3 × 6.1 in sheet', 'Features the Sleeping Book Cat, Blush Camera, Cherries, and Campfire', 'Sized for planners, laptop sleeves, mugs, and stationery']
),
(
  'campfire-bookmark', 4, 'Campfire Cat Starry Bookmark', 'Cat Bookmark', 'Bookmark', 'bookmark',
  'winter-2026', 2026, false,
  '2.9 × 4.1 in (A7)', '74 × 105 mm (A7)', '7.4 × 10.5 cm (A7)',
  'A7 Paper Bookmark, 300 GSM',
  '/assets/aistudio/pixelbookmark_6ac645f3.png', 0.34,
  'An A7 bookmark printed on 300 GSM paper featuring a snug orange tabby warming its paws by a pixel campfire beneath a crescent moon and swirling midnight star trails.',
  'Drawn for late-evening reading sessions under a blanket when the wind picks up outside. That little ginger cat sits quietly beside the embers to save your exact page until tomorrow night.',
  'Compact A7 bookmark printed on sturdy 300 GSM paper so it keeps its shape neatly inside paperbacks and winter journals.',
  ARRAY['#1A2B42', '#E8741E', '#FFD447'],
  ARRAY['A7 bookmark (2.9 × 4.1 in) printed on sturdy 300 GSM paper', 'Starring our campfire tabby under a crescent moon and star trails', 'Fits paperbacks, pocket diaries, and winter novels comfortably']
)
ON CONFLICT (id) DO NOTHING;
