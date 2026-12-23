import type { UserBloodTypeBag } from ".";

/** @category Models */
export type UserBloodType = {
  type: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  bag: UserBloodTypeBag;
  compatible_bags: UserBloodTypeBag[];
};
