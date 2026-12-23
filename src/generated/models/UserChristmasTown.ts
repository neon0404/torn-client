import type { ChristmasTownHat, ChristmasTownOrnament } from ".";

/** @category Models */
export type UserChristmasTown = {
  coupons: number;
  bucks: number;
  keys: {
    bronze: number;
    silver: number;
    golden: number;
  };
  hats: ChristmasTownHat[];
  ornaments: ChristmasTownOrnament[];
  snow_globes: ChristmasTownOrnament[];
  modifiers: {
    item_spawn: number;
    speed: number;
  };
  today: {
    coupons_earned: number;
    santa_visited: boolean;
    wheel_spun: boolean;
    present_picked: boolean;
  };
};
