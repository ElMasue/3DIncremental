import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PermanentPassiveManager } from '../core/PermanentPassives';
import { EconomyManager } from '../core/Economy';

describe('PermanentPassiveManager', () => {
  let pp: PermanentPassiveManager;
  let economy: EconomyManager;

  beforeEach(() => {
    pp = new PermanentPassiveManager();
    economy = new EconomyManager();
  });

  it('should initialize empty and populate items correctly', () => {
    expect(pp.ownedIds.value.size).toBe(0);
    expect(pp.shopItems.value.length).toBe(0);
    expect(pp.items.length).toBeGreaterThan(0);
  });

  it('should refresh shop and show 3 items', () => {
    pp.refreshShop();
    expect(pp.shopItems.value.length).toBe(3);
  });

  it('should allow buying an item if player has enough gems', () => {
    pp.refreshShop();
    const itemToBuy = pp.shopItems.value[0];
    economy.cursedGems.value = itemToBuy.gemCost + 5;
    
    const success = pp.buyItem(itemToBuy.id, (c) => economy.cursedGems.value >= c, (c) => economy.spendCursedGems(c));
    
    expect(success).toBe(true);
    expect(pp.isOwned(itemToBuy.id)).toBe(true);
    expect(economy.cursedGems.value).toBe(5);
  });

  it('should not allow buying if insufficient gems', () => {
    pp.refreshShop();
    const itemToBuy = pp.shopItems.value[0];
    economy.cursedGems.value = itemToBuy.gemCost - 1;
    
    const success = pp.buyItem(itemToBuy.id, (c) => economy.cursedGems.value >= c, (c) => economy.spendCursedGems(c));
    
    expect(success).toBe(false);
    expect(pp.isOwned(itemToBuy.id)).toBe(false);
  });

  it('should calculate base modifiers correctly', () => {
    const item = pp.items.find(i => i.id === 'anillo-sombras')!;
    pp.buyItem(item.id, () => true, () => {});
    expect(pp.getModifier('base_income_boost')).toBe(0.2);
  });

  it('should calculate synergies correctly', () => {
    const anillo = pp.items.find(i => i.id === 'anillo-sombras')!;
    const caliz = pp.items.find(i => i.id === 'caliz-sangre')!;
    pp.buyItem(anillo.id, () => true, () => {});
    pp.buyItem(caliz.id, () => true, () => {});
    expect(pp.getModifier('base_income_boost')).toBe(0.7); // 0.2 + 0.5 synergy
  });
});
