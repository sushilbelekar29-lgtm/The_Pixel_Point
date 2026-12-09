import {
  SINGLE_CLUB_PLAN,
  type ItemCategory,
  type ItemDimensions,
  type MailClubItem,
  type MeasurementUnit,
  type RegionOption,
} from '../data/winterMailClub.ts';

export interface FanTransform {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
}

/**
 * Computes 3D transform for each keepsake in `envelopeTiltGroup` local space.
 * Closed (0): tucked strictly inside pocket (between lining z=0.022 and pocket z=0.105).
 * Open (1): rises out of the pocket opening and fans into a 5-item showcase arc.
 */
export function computeItemFanTransform(
  index: number,
  total: number,
  openProgress: number,
  selectedIndex: number | null,
  hoveredIndex: number | null
): FanTransform {
  const t = Math.max(0, Math.min(1, openProgress));
  const eased = 1 - Math.pow(1 - t, 3);
  const spreadT = Math.max(0, Math.min(1, (t - 0.18) / 0.82));
  const spreadEased = 1 - Math.pow(1 - spreadT, 2.5);
  const offset = index - (total - 1) / 2;

  const closedX = offset * 0.09;
  const closedY = 1.06 + index * 0.008;
  const closedZ = 0.036 + index * 0.004;

  const arcX = offset * 1.66;
  const arcY = 2.68 + (1 - Math.abs(offset) * 0.2) * 0.36;
  const arcZ = 0.36 + (2 - Math.abs(offset)) * 0.14;

  const isSelected = selectedIndex === index;
  const isHovered = hoveredIndex === index && !isSelected;

  return {
    x: closedX + (arcX - closedX) * spreadEased,
    y: closedY + (arcY - closedY) * eased + (isSelected ? 0.38 : isHovered ? 0.16 : 0) * eased,
    z: closedZ + (arcZ - closedZ) * spreadEased + (isSelected ? 0.52 : isHovered ? 0.22 : 0) * eased,
    rotX: 0.14 * eased,
    rotY: offset * -0.09 * spreadEased * (isSelected ? 0.25 : 1),
    rotZ: offset * -0.015 + (offset * -0.06 - offset * -0.015) * spreadEased * (isSelected ? 0.2 : 1),
    scale: (0.48 + 0.52 * eased) * (isSelected ? 1.13 : isHovered ? 1.06 : 1),
  };
}

export type CategoryFilter = 'All' | ItemCategory;
export type ArchiveScopeFilter = 'all' | 'current' | 'memories';

export function filterWinterItems(
  items: MailClubItem[],
  category: CategoryFilter,
  query: string,
  scope: ArchiveScopeFilter = 'all'
): MailClubItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (scope === 'memories' && !item.isMemory) return false;
    if (scope === 'current' && item.isMemory) return false;
    if (category !== 'All' && item.category !== category) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.materialSpec.toLowerCase().includes(q) ||
      (item.seasonSlug ?? '').toLowerCase().includes(q) ||
      item.highlights.some((h) => h.toLowerCase().includes(q))
    );
  });
}

export function formatItemDimension(dimensions: ItemDimensions, unit: MeasurementUnit): string {
  return dimensions[unit];
}

export function getPlanSummaryForRegion(region: RegionOption) {
  return region === 'india' ? SINGLE_CLUB_PLAN.india : SINGLE_CLUB_PLAN.international;
}

export function formatLetterLines(message: string, maxLines = 8): string[] {
  const words = message.replace(/\r\n/g, '\n').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return Array.from({ length: maxLines }, () => '');

  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= 36) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word.slice(0, 36);
    }
    if (lines.length >= maxLines) break;
  }
  if (current && lines.length < maxLines) lines.push(current);
  while (lines.length < maxLines) lines.push('');
  return lines.slice(0, maxLines);
}

export interface WheelArcSlot {
  yOffsetPx: number;
  rotateDeg: number;
}

/**
 * Places N controls evenly along an upward circular wheel curve.
 * Center control sits at the apex (yOffsetPx = 0, rotateDeg = 0),
 * while outer controls step gracefully downward and tilt radially.
 */
export function computeWheelArcSlot(
  index: number,
  total: number,
  maxDropPx = 16,
  maxAngleDeg = 7
): WheelArcSlot {
  if (total <= 1) return { yOffsetPx: 0, rotateDeg: 0 };
  const normalized = (index / (total - 1)) * 2 - 1;
  const curve = normalized * normalized;
  return {
    yOffsetPx: Math.round(curve * maxDropPx * 10) / 10,
    rotateDeg: Math.round(normalized * maxAngleDeg * 10) / 10,
  };
}
