/** An error whose message is safe and useful to show to the person using the app. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export const notFound = (what: string) => new AppError(404, "not_found", `${what} was not found.`);
export const signInRequired = () => new AppError(401, "sign_in_required", "Sign in to continue.");
export const adminOnly = () => new AppError(403, "admin_only", "Only store staff can do this.");
export const conflict = (code: string, message: string) => new AppError(409, code, message);
