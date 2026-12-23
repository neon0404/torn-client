import type { UserGenderEnum, UserId, UserRoleEnum, UserStatus } from ".";

/** @category Models */
export type UserBasic = {
  id: UserId;
  name: string;
  level: number;
  gender: UserGenderEnum;
  role: UserRoleEnum;
  is_banned: boolean;
  status: UserStatus;
};
