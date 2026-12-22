/** The server answered, but with an error. No answer at all, such as no connection, is an ordinary error. */
export class ApiError extends Error {
  constructor(
    /** The HTTP status, such as 401. */
    readonly status: number,
    /** Finds this request in the server's log. */
    readonly requestId?: string,
  ) {
    super(`Request failed with status ${status}`);
    this.name = 'ApiError';
  }
}
