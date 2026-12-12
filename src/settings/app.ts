import express, { type Application } from "express";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { corsConfig, env, swaggerSpec } from "../configs";
import { appRoutes } from "@/constants";
import router from "@/routers";
import { apiRateLimiter, errorHandler } from "@/middlewares";
import morgan from "morgan";

const app: Application = express();

if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Swagger / OpenAPI docs — mounted before the rate limiter so browsing
// the docs doesn't consume the API quota.
app.use(appRoutes.SWAGGER_DOCS_JSON, (_req, res) => {
  res.json(swaggerSpec);
});
app.use(
  appRoutes.SWAGGER_DOCS,
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: { persistAuthorization: true },
  })
);

// Global middlewares
app.use(corsConfig);
app.use(apiRateLimiter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(appRoutes.API, router)

app.use(errorHandler);

export default app;