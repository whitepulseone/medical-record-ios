/** The server answered, but with an error. No answer at all, such as no connection, is an ordinary error. */
export class ApiError extends Error {
  constructor(
    /** The HTTP status, such as 401. */
    readonly status: number,
    /** Finds this request in the server's log. */
    readonly requestId?: string,
    /** The server's name for the problem, such as "legal_acceptance_required". Most errors have none. */
    readonly code?: string,
  ) {
    super(`Request failed with status ${status}`);
    this.name = 'ApiError';
  }
}

/** The safety check refused the file. Sending the same file again won't help. */
export class FileRejectedError extends Error {}

/** The server has the file, but its safety check hasn't finished in time. It will finish on its own. */
export class CheckPendingError extends Error {}

/** No record matches what the person chose to put in the PDF. */
export class NothingToExportError extends Error {}
