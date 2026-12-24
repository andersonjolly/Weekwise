import type { Unit } from '@/models/types';

const MASS_IN_GRAMS: Partial<Record<Unit, number>> = {
  g: 1,
  kg: 1000,
};

const VOLUME_IN_ML: Partial<Record<Unit, number>> = {
  ml: 1,
  litres: 1000,
};

export function unitFamily(unit: Unit): 'mass' | 'volume' | 'count' {
  if (unit === 'g' || unit === 'kg') return 'mass';
  if (unit === 'ml' || unit === 'litres') return 'volume';
  return 'count';
}

export function areUnitsCompatible(from: Unit, to: Unit): boolean {
  if (from === to) return true;
  return unitFamily(from) !== 'count' && unitFamily(from) === unitFamily(to);
}

export function convertQuantity(quantity: number, from: Unit, to: Unit): number | null {
  if (!Number.isFinite(quantity)) return null;
  if (from === to) return quantity;
  if (!areUnitsCompatible(from, to)) return null;

  if (unitFamily(from) === 'mass') {
    const grams = quantity * (MASS_IN_GRAMS[from] ?? 1);
    return grams / (MASS_IN_GRAMS[to] ?? 1);
  }

  const millilitres = quantity * (VOLUME_IN_ML[from] ?? 1);
  return millilitres / (VOLUME_IN_ML[to] ?? 1);
}

export function roundQuantity(quantity: number, unit: Unit): number {
  if (unit === 'kg' || unit === 'litres') {
    return Math.round(quantity * 1000) / 1000;
  }
  if (unit === 'g' || unit === 'ml') {
    return Math.round(quantity * 10) / 10;
  }
  return Math.round(quantity * 100) / 100;
}

export function formatQuantity(quantity: number, unit: Unit): string {
  const rounded = roundQuantity(quantity, unit);
  const value = Number.isInteger(rounded) ? String(rounded) : String(rounded);
  if (unit === 'pieces') return `${value} ${rounded === 1 ? 'piece' : 'pieces'}`;
  if (unit === 'packs') return `${value} ${rounded === 1 ? 'pack' : 'packs'}`;
  if (unit === 'tins') return `${value} ${rounded === 1 ? 'tin' : 'tins'}`;
  if (unit === 'litres') return `${value} ${rounded === 1 ? 'litre' : 'litres'}`;
  return `${value}${unit === 'g' || unit === 'kg' || unit === 'ml' ? unit : ` ${unit}`}`;
}

export function preferredDisplayUnit(quantity: number, unit: Unit): { quantity: number; unit: Unit } {
  if (unit === 'g' && quantity >= 1000) {
    return { quantity: roundQuantity(quantity / 1000, 'kg'), unit: 'kg' };
  }
  if (unit === 'ml' && quantity >= 1000) {
    return { quantity: roundQuantity(quantity / 1000, 'litres'), unit: 'litres' };
  }
  return { quantity: roundQuantity(quantity, unit), unit };
}
