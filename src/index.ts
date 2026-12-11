import { env } from "./configs";
import app from "./settings/app";


const startServer = (): void => {
  app.listen(env.PORT, () => {
    console.log(
      `Real Estate API running at http://localhost:${env.PORT}`
    );
    console.log(
      `API documentation (Swagger) at http://localhost:${env.PORT}/api-docs`
    );
  });
};

startServer();
