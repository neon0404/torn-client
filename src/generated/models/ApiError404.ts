import type {
  ErrorCityStatsCronFailed,
  ErrorFileDoesNotExist,
  ErrorIncorrectId,
  ErrorNoCompetitionAvailable,
  ErrorWrongType,
} from ".";

/** @category Models */
export type ApiError404 =
  | ErrorWrongType
  | ErrorIncorrectId
  | ErrorFileDoesNotExist
  | ErrorCityStatsCronFailed
  | ErrorNoCompetitionAvailable;
