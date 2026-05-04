import mitt, { Emitter } from 'mitt';

export type GlobalEvents = {
  GAME_START: void;
  GAME_OVER: void;
  MONEY_CHANGED: number;
  UPGRADE_PURCHASED: string;
  DIALOGUE_STARTED: string;
  DIALOGUE_ENDED: void;
  COIN_FLIP: { result: 'heads' | 'tails', amount: number };
  FLIP_START: void;
  FLIP_ANIMATION_COMPLETE: 'heads' | 'tails';
};

export const eventBus: Emitter<GlobalEvents> = mitt<GlobalEvents>();
