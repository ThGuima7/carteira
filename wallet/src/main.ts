import Fastify from 'fastify';
import { registerRoutes } from './presentation/routes/routes.js';

async function bootstrap() {
  const app = Fastify({ logger: true });
  await registerRoutes(app);

  const port = Number(process.env.PORT ?? 3333);
  await app.listen({ port, host: '0.0.0.0' });
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
