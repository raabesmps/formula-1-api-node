import Fastify, { type FastifyError, type FastifyServerOptions } from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { driverSchema, errorSchema, teamSchema } from './schemas/f1-schemas';
import { teamsRoutes } from './routes/teams';
import { driversRoutes } from './routes/drivers';

/** Traduz o erro de validação do JSON Schema para uma mensagem em português. */
function describeValidation(error: FastifyError): string {
  const issue = error.validation?.[0];
  const where = error.validationContext === 'params' ? 'na URL' : 'na query';
  const field = issue?.instancePath.replace(/^\//, '') || String(issue?.params?.missingProperty ?? 'campo');
  const reasons: Record<string, string> = {
    pattern: field === 'id' ? 'use o id numérico ou o slug, como 20 ou gabriel-bortoleto' : 'formato inválido',
    minLength: 'não pode ficar vazio',
    maxLength: 'texto longo demais',
    required: 'é obrigatório',
  };
  return `Parâmetro "${field}" inválido ${where}: ${reasons[issue?.keyword ?? ''] ?? issue?.message ?? 'valor inválido'}.`;
}

/**
 * Monta a aplicação sem subir o servidor.
 * Separar app de server permite testar tudo com app.inject(), sem abrir porta.
 */
export async function buildApp(options: FastifyServerOptions = {}) {
  const app = Fastify(options);

  await app.register(cors, { origin: '*' });

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Fórmula 1 API',
        description: 'Equipes e pilotos do grid de abertura da temporada 2026. Desafio de projeto da DIO.',
        version: '1.0.0',
      },
      tags: [
        { name: 'Equipes', description: 'As 11 equipes do grid' },
        { name: 'Pilotos', description: 'Os 22 pilotos titulares' },
        { name: 'Sistema' },
      ],
    },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });

  // Schemas compartilhados, referenciados como { $ref: 'Team#' } nas rotas.
  app.addSchema(teamSchema);
  app.addSchema(driverSchema);
  app.addSchema(errorSchema);

  app.get('/', { schema: { hide: true } }, async (_request, reply) => reply.redirect('/docs'));
  app.get(
    '/health',
    {
      schema: {
        tags: ['Sistema'],
        summary: 'Status do servidor',
        response: { 200: { type: 'object', properties: { status: { type: 'string' }, uptimeSeconds: { type: 'integer' } } } },
      },
    },
    async () => ({ status: 'ok', uptimeSeconds: Math.round(process.uptime()) }),
  );

  // Os handlers vêm ANTES das rotas: cada plugin herda o handler que existe quando é registrado.
  app.setNotFoundHandler((request, reply) => {
    reply.code(404).send({ statusCode: 404, error: 'Not Found', message: `Rota ${request.method} ${request.url} não encontrada.` });
  });

  app.setErrorHandler((error: FastifyError, request, reply) => {
    if (error.validation) {
      return reply.code(400).send({ statusCode: 400, error: 'Bad Request', message: describeValidation(error) });
    }
    request.log.error(error);
    const status = error.statusCode && error.statusCode >= 400 && error.statusCode < 500 ? error.statusCode : 500;
    return reply.code(status).send({
      statusCode: status,
      error: status === 500 ? 'Internal Server Error' : error.name,
      message: status === 500 ? 'Erro interno no servidor.' : error.message,
    });
  });

  await app.register(teamsRoutes);
  await app.register(driversRoutes);

  return app;
}
