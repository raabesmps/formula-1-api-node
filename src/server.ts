import { buildApp } from './app';

function readPort(value: string | undefined): number {
  if (value === undefined || value === '') return 3333;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`PORT inválida: "${value}". Use um número entre 0 e 65535.`);
  }
  return port;
}

// Na aula a porta era fixa (3333) e a variável PORT do .env era ignorada.
const port = readPort(process.env.PORT);
const host = process.env.HOST || '127.0.0.1';

const app = await buildApp({ logger: { level: process.env.LOG_LEVEL ?? 'info' } });

try {
  await app.listen({ port, host });
  app.log.info(`🏎️  Documentação em http://localhost:${port}/docs`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

// Encerra com calma: termina as requisições em andamento antes de sair.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    app.log.info('Desligando o servidor...');
    await app.close();
    process.exit(0);
  });
}
