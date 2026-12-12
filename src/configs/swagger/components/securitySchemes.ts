/**
 * Cookie auth for Swagger UI: `POST /auth/login` sets httpOnly `accessToken`
 * (15m) and `refreshToken` (7d, path `/api/auth`). Press Authorize and paste
 * the access token, or log in via the UI so cookies are sent automatically.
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
