import { buildServer } from "./server";

const host = process.env.BACKEND_HOST ?? "127.0.0.1";
const port = Number(process.env.BACKEND_PORT ?? 4000);

const app = buildServer({ logger: true });
app.listen({ host, port }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
