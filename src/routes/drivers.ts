import type { FastifyPluginAsync } from 'fastify';
import { findDriver, findDrivers } from '../repositories/f1-repository';
import { driversQuery, keyParams, notFound, type DriversQuery, type KeyParams } from '../schemas/f1-schemas';

export const driversRoutes: FastifyPluginAsync = async (app) => {
  app.get<{ Querystring: DriversQuery }>(
    '/drivers',
    {
      schema: {
        tags: ['Pilotos'],
        summary: 'Lista os pilotos, com filtro opcional por equipe e nacionalidade',
        querystring: driversQuery,
        response: { 200: { type: 'object', properties: { drivers: { type: 'array', items: { $ref: 'Driver#' } } } } },
      },
    },
    async (request) => ({ drivers: findDrivers(request.query) }),
  );

  app.get<{ Params: KeyParams }>(
    '/drivers/:id',
    {
      schema: {
        tags: ['Pilotos'],
        summary: 'Detalha um piloto pelo id ou pelo slug',
        params: keyParams,
        response: { 200: { type: 'object', properties: { driver: { $ref: 'Driver#' } } }, 404: notFound },
      },
    },
    async (request, reply) => {
      const driver = findDriver(request.params.id);
      if (!driver) return reply.code(404).send({ statusCode: 404, error: 'Not Found', message: 'Piloto não encontrado.' });
      return { driver };
    },
  );
};
