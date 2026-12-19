import type {
  PersonalStatsCategoryEnum,
  RacingRaceTypeEnum,
  ReportTypeEnum,
  UserListEnum,
  UserPlayerListsCategoryEnum,
} from ".";

/** @category Models */
export type SelectionCategoryEnum =
  | ReportTypeEnum
  | UserListEnum
  | UserPlayerListsCategoryEnum
  | PersonalStatsCategoryEnum
  | RacingRaceTypeEnum;
