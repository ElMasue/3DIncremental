import { Store } from './Store';
import type { PermanentPassiveItem, PassiveSynergy, PermanentEffectType } from './Types';

export class PermanentPassiveManager {
  public readonly items: PermanentPassiveItem[] = [
    { 
      id: 'anillo-sombras', 
      name: 'Anillo de Sombras', 
      description: '+20% de ingresos de dinero.', 
      gemCost: 10, 
      effects: [{ type: 'base_income_boost', value: 0.2 }]
    },
    { 
      id: 'reloj-maldito', 
      name: 'Reloj Maldito', 
      description: '+15% de velocidad de giro.', 
      gemCost: 15, 
      effects: [{ type: 'base_speed_boost', value: 0.15 }]
    },
    { 
      id: 'ojo-muerto', 
      name: 'Ojo del Muerto', 
      description: '+5% de probabilidad de cara.', 
      gemCost: 12, 
      effects: [{ type: 'base_luck_boost', value: 0.05 }]
    },
    { 
      id: 'caliz-sangre', 
      name: 'Cáliz de Sangre', 
      description: 'Las gemas malditas se obtienen un 66% más rápido (cada 3 caras).', 
      gemCost: 20, 
      effects: [{ type: 'gem_gain_boost', value: 2 }]
    },
    {
      id: 'soborno-mafia',
      name: 'Maletín de Sobornos',
      description: 'La Mafia pide un 15% menos de dinero.',
      gemCost: 25,
      effects: [{ type: 'mafia_discount', value: 0.15 }]
    },
    {
      id: 'cronometro-roto',
      name: 'Cronómetro Roto',
      description: 'Añade 60 segundos extra a la fecha límite de la Mafia.',
      gemCost: 18,
      effects: [{ type: 'mafia_timer_boost', value: 60 }]
    },
    {
      id: 'moneda-sangrienta',
      name: 'Moneda Sangrienta',
      description: 'Gana un 5% de tu dinero base incluso si sale Cruz.',
      gemCost: 22,
      effects: [{ type: 'mercy_income', value: 0.05 }]
    },
    {
      id: 'guante-tahur',
      name: 'Guante del Tahúr',
      description: '+10% de ingresos por cada acierto en racha.',
      gemCost: 30,
      effects: [{ type: 'streak_multiplier', value: 0.1 }]
    },
    {
      id: 'iman-almas',
      name: 'Imán de Almas',
      description: '10% de probabilidad de obtener 2 gemas en lugar de 1.',
      gemCost: 35,
      effects: [{ type: 'gem_double_chance', value: 0.1 }]
    },
    {
      id: 'pacto-avaricia',
      name: 'Pacto de Avaricia',
      description: 'Gana 1% de tu dinero total cada 10 segundos.',
      gemCost: 40,
      effects: [{ type: 'interest_income', value: 0.01 }]
    },
    {
      id: 'espejo-oscuro',
      name: 'Espejo Oscuro',
      description: '+30% de ingresos totales, pero la velocidad baja un 10%.',
      gemCost: 28,
      effects: [
        { type: 'base_income_boost', value: 0.3 },
        { type: 'base_speed_boost', value: -0.1 }
      ]
    },
    {
      id: 'reloj-arena-eterna',
      name: 'Reloj de Arena Eterna',
      description: 'El tiempo de la Mafia se detiene durante 5 segundos cada vez que sale Cara.',
      gemCost: 45,
      effects: [{ type: 'mafia_timer_boost', value: 5 }]
    },
    {
      id: 'ojo-tormenta',
      name: 'Ojo de la Tormenta',
      description: 'Cada 10 caras consecutivas, recibes un bono masivo de dinero.',
      gemCost: 50,
      effects: []
    },
    {
      id: 'dados-trucados',
      name: 'Dados Trucados',
      description: 'La racha de caras cuenta doble para obtener gemas.',
      gemCost: 38,
      effects: []
    },
    {
      id: 'venda-justicia',
      name: 'Venda de la Justicia',
      description: '10% de probabilidad de convertir una Cruz en Cara.',
      gemCost: 55,
      effects: [{ type: 'base_luck_boost', value: 0.1 }]
    },
    {
      id: 'corazon-latiente',
      name: 'Corazón Latiente',
      description: 'Mientras la Mafia te persigue, la velocidad de giro aumenta un 50%.',
      gemCost: 42,
      effects: []
    }
  ];

  public readonly synergies: PassiveSynergy[] = [
    {
      id: 'legado-sombras',
      name: 'Legado de Sombras',
      description: 'Anillo + Cáliz: +50% de ingresos totales.',
      requiredIds: ['anillo-sombras', 'caliz-sangre'],
      bonusType: 'base_income_boost',
      bonusValue: 0.5
    },
    {
      id: 'destino-cruel',
      name: 'Destino Cruel',
      description: 'Reloj + Ojo: +25% de velocidad total.',
      requiredIds: ['reloj-maldito', 'ojo-muerto'],
      bonusType: 'base_speed_boost',
      bonusValue: 0.25
    }
  ];

  public readonly ownedIds = new Store<Set<string>>(new Set());
  public readonly shopItems = new Store<PermanentPassiveItem[]>([]);

  isOwned(id: string): boolean {
    return this.ownedIds.value.has(id);
  }

  isSynergyActive(synergyId: string): boolean {
    const synergy = this.synergies.find(s => s.id === synergyId);
    if (!synergy) return false;
    return synergy.requiredIds.every(id => this.isOwned(id));
  }

  addPassive(id: string) {
    this.ownedIds.update(set => {
      set.add(id);
      return set;
    });
    this.shopItems.value = this.shopItems.value.filter(i => i.id !== id);
  }

  refreshShop() {
    const availableItems = this.items.filter(item => !this.isOwned(item.id));
    const shuffled = [...availableItems].sort(() => 0.5 - Math.random());
    this.shopItems.value = shuffled.slice(0, 3);
  }

  buyItem(id: string, canAfford: (cost: number) => boolean, spend: (cost: number) => void): boolean {
    const item = this.items.find(i => i.id === id);
    if (item && !this.isOwned(id)) {
      if (canAfford(item.gemCost)) {
        spend(item.gemCost);
        this.ownedIds.update(set => {
          set.add(id);
          return set;
        });
        this.shopItems.value = this.shopItems.value.filter(i => i.id !== id);
        return true;
      }
    }
    return false;
  }

  getModifier(type: PermanentEffectType): number {
    let total = 0;
    const itemsOwned = this.items.filter( i => this.isOwned(i.id))
    itemsOwned.forEach(item => {
      item.effects.filter(e => e.type === type)
                  .forEach(e => total += e.value)
    })
    // for (const item of this.items) {
    //   if (!this.isOwned(item.id)) { continue; }
      
    //   for (const effect of item.effects) {
    //     if (effect.type === type) {
    //       total += effect.value;
    //     }
    //   }
    // }
 
    this.synergies.filter( s => s.requiredIds.every(id => this.isOwned(id)))
                  .forEach(synergy => {
                    if (synergy.bonusType === type) {
                      total += synergy.bonusValue;
                    }
                  })
                     // for (const synergy of this.synergies) {
    //   const hasAll = synergy.requiredIds.every(id => this.isOwned(id));
    //   if (hasAll && synergy.bonusType === type) {
    //     total += synergy.bonusValue;
    //   }
    // }
    return total;
  }

  reset() {
    this.ownedIds.value = new Set();
    this.shopItems.value = [];
  }
}
