import type { ChristmasTownModifierTypeEnum } from ".";

/** @category Models */
export type ChristmasTownOrnament = {
  id: number;
  name: string;
  modifier_type: ChristmasTownModifierTypeEnum;
  modifier: number;
};
