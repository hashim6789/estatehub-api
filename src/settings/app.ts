import express, { type Application } from "express";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { corsConfig, env, swaggerSpec } from "../configs/index.js";
import { appRoutes, HttpStatus, sharedErrorMessages } from "@/constants/index.js";
import router from "@/routers/index.js";
import { apiRateLimiter, errorHandler } from "@/middlewares/index.js";
import morgan from "morgan";

const app: Application = express();

// Behind a reverse proxy, rate limiters must key on the real client IP.
if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Swagger / OpenAPI docs — mounted before the rate limiter so browsing
// the docs doesn't consume the API quota. Gated off in production unless
// ENABLE_API_DOCS=true, since the spec enumerates the full API surface.
if (env.NODE_ENV !== "production" || env.ENABLE_API_DOCS) {
  app.use(appRoutes.SWAGGER_DOCS_JSON, (_req, res) => {
    res.json(swaggerSpec);
  });
  app.use(
    appRoutes.SWAGGER_DOCS,
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      swaggerOptions: { persistAuthorization: false },
    })
  );
}

app.use(corsConfig);
app.use(apiRateLimiter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(appRoutes.API, router)

// Unknown API routes get the standard JSON error shape, not Express HTML.
app.use(appRoutes.API, (_req, res) => {
  res.status(HttpStatus.NOTFOUND).json({ error: sharedErrorMessages.NOT_FOUND });
});

app.use(errorHandler);

export default app;