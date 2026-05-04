import { Store } from './Store';
import type { SupplyItem, SupplyEffect } from './Types';

export class SupplyManager {
  public readonly items: SupplyItem[] = [
    { id: 'red-label', name: 'Red Label', description: 'Duplica las ganancias de dinero durante 30s.', gemCost: 1, duration: 30, effectType: 'double_money' },
    { id: 'malboro', name: 'Malboro', description: 'Duplica la velocidad de giro durante 30s.', gemCost: 2, duration: 30, effectType: 'super_speed' },
    { id: 'jack-daniels', name: 'Jack Daniels', description: 'Aumenta la probabilidad de Cara un 25% durante 30s.', gemCost: 3, duration: 30, effectType: 'luck_boost' },
  ];

  public readonly activeTimers = new Store<Record<string, number>>({});

  constructor() {
    // Ticker removed in favor of GameLoop
  }

  public update(delta: number) {
    const timers = { ...this.activeTimers.value };
    let changed = false;
    for (const id in timers) {
      if (timers[id] > 0) {
        timers[id] -= delta;
        if (timers[id] < 0) timers[id] = 0;
        changed = true;
      }
    }
    if (changed) {
      this.activeTimers.value = timers;
    }
  }

  isEffectActive(effect: SupplyEffect): boolean {
    return Object.entries(this.activeTimers.value).some(([id, time]) => {
      const item = this.items.find(i => i.id === id);
      return item?.effectType === effect && time > 0;
    });
  }

  getRemainingTime(id: string): number {
    return this.activeTimers.value[id] || 0;
  }

  activateSupply(id: string, spendGems: (amount: number) => boolean) {
    const item = this.items.find(i => i.id === id);
    if (item) {
      if (spendGems(item.gemCost)) {
        this.activeTimers.update(timers => ({
          ...timers,
          [item.id]: item.duration
        }));
        return true;
      }
    }
    return false;
  }

  reset() {
    this.activeTimers.value = {};
  }
}
