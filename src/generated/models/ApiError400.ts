import type {
  ErrorCategorySelectionUnavailableForInteractionLogs,
  ErrorIncorrectCategory,
  ErrorIncorrectLogId,
  ErrorInvalidStatRequested,
  ErrorOnlyAvailableInApiV1,
  ErrorOnlyAvailableInApiV2,
  ErrorOnlyCategoryOrStatsAllowed,
  ErrorWrongFields,
} from ".";

/** @category Models */
export type ApiError400 =
  | ErrorWrongFields
  | ErrorIncorrectCategory
  | ErrorOnlyAvailableInApiV1
  | ErrorOnlyAvailableInApiV2
  | ErrorInvalidStatRequested
  | ErrorOnlyCategoryOrStatsAllowed
  | ErrorIncorrectLogId
  | ErrorCategorySelectionUnavailableForInteractionLogs;
