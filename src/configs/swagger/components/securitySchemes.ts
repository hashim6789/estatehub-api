/**
 * Cookie-based security schemes.
 *
 * `POST /auth/login` sets httpOnly `accessToken` (15m) and `refreshToken`
 * (7d, path `/api/auth`) cookies, and the `authenticate` middleware only
 * reads the `accessToken` cookie. In Swagger UI press **Authorize** and
 * paste the access-token value as the `cookieAuth` value (or just log in
 * via the UI — the cookies are then sent automatically by the browser).
 */
export const securitySchemes = {
  cookieAuth: {
    type: "apiKey",
    in: "cookie",
    name: "accessToken",
    description:
      "Access-token cookie set by POST /auth/login (15m expiry). Paste the token value here, or log in through Swagger UI so the browser sends the cookie automatically.",
  },
  refreshCookieAuth: {
    type: "apiKey",
    in: "cookie",
    name: "refreshToken",
    description: "Refresh-token cookie set by POST /auth/login (7d, path /api/auth). Used only by POST /auth/refresh.",
  },
} as const;
