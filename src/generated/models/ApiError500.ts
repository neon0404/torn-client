import type { ErrorBackendError, ErrorKeyReadError, ErrorUnknown } from ".";

/** @category Models */
export type ApiError500 = ErrorUnknown | ErrorKeyReadError | ErrorBackendError;
