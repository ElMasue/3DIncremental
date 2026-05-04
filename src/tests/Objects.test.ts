import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EconomyManager } from '../core/Economy';
import { UpgradeManager } from '../core/Upgrades';
import { GameState } from '../core/GameState';
import { PermanentPassiveManager } from '../core/PermanentPassives';
import { GameActions } from '../core/Actions';
import { SupplyManager } from '../core/Passives';

describe('Todos los Objetos Pasivos', () => {
  let economy: EconomyManager;
  let upgrades: UpgradeManager;
  let gameState: GameState;
  let pp: PermanentPassiveManager;
  let supplies: SupplyManager;
  let actions: GameActions;

  beforeEach(() => {
    economy = new EconomyManager();
    upgrades = new UpgradeManager();
    gameState = new GameState(economy);
    pp = new PermanentPassiveManager();
    supplies = new SupplyManager();
    actions = new GameActions(economy, upgrades, gameState, pp, supplies);
    economy.cursedGems.value = 9999;
  });

  const buyAndEquip = (id: string) => {
    pp.buyItem(id, () => true, () => {});
  };

  it('Anillo de Sombras: +20% ingresos', () => {
    buyAndEquip('anillo-sombras');
    expect(pp.getModifier('base_income_boost')).toBeCloseTo(0.2);
  });

  it('Reloj Maldito: +15% velocidad', () => {
    buyAndEquip('reloj-maldito');
    expect(pp.getModifier('base_speed_boost')).toBeCloseTo(0.15);
  });

  it('Ojo del Muerto: +5% suerte', () => {
    buyAndEquip('ojo-muerto');
    expect(pp.getModifier('base_luck_boost')).toBeCloseTo(0.05);
  });

  it('Cáliz de Sangre: Gemas más rápido', () => {
    buyAndEquip('caliz-sangre');
    const req = Math.max(1, 5 - pp.getModifier('gem_gain_boost'));
    expect(req).toBe(3);
  });

  it('Maletín de Sobornos: Mafia pide 15% menos', () => {
    buyAndEquip('soborno-mafia');
    expect(pp.getModifier('mafia_discount')).toBe(0.15);
  });

  it('Cronómetro Roto: +60s tiempo Mafia', () => {
    buyAndEquip('cronometro-roto');
    expect(pp.getModifier('mafia_timer_boost')).toBe(60);
  });

  it('Moneda Sangrienta: 5% ingresos base en Cruz', () => {
    buyAndEquip('moneda-sangrienta');
    expect(pp.getModifier('mercy_income')).toBe(0.05);
  });

  it('Guante del Tahúr: +10% ingresos por racha', () => {
    buyAndEquip('guante-tahur');
    expect(pp.getModifier('streak_multiplier')).toBe(0.1);
  });

  it('Imán de Almas: 10% prob doble gema', () => {
    buyAndEquip('iman-almas');
    expect(pp.getModifier('gem_double_chance')).toBe(0.1);
  });

  it('Pacto de Avaricia: 1% interés', () => {
    buyAndEquip('pacto-avaricia');
    expect(pp.getModifier('interest_income')).toBe(0.01);
  });

  it('Espejo Oscuro: +30% ingresos, -10% velocidad', () => {
    buyAndEquip('espejo-oscuro');
    expect(pp.getModifier('base_income_boost')).toBe(0.3);
    expect(pp.getModifier('base_speed_boost')).toBe(-0.1);
  });

  it('Reloj de Arena Eterna: +5s tiempo Mafia al sacar Cara', () => {
    buyAndEquip('reloj-arena-eterna');
    expect(pp.getModifier('mafia_timer_boost')).toBe(5);
  });

  it('Ojo de la Tormenta: Bonus masivo x10', () => {
    buyAndEquip('ojo-tormenta');
    expect(pp.isOwned('ojo-tormenta')).toBe(true);
  });

  it('Dados Trucados: Racha cuenta doble', () => {
    buyAndEquip('dados-trucados');
    expect(pp.isOwned('dados-trucados')).toBe(true);
  });

  it('Venda de la Justicia: 10% convertir Cruz en Cara', () => {
    buyAndEquip('venda-justicia');
    expect(pp.getModifier('base_luck_boost')).toBe(0.1);
  });
});
