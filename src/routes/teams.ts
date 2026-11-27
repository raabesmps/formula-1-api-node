import type { FastifyPluginAsync } from 'fastify';
import { findDrivers, findTeam, findTeams } from '../repositories/f1-repository';
import { keyParams, notFound, teamsQuery, type KeyParams, type TeamsQuery } from '../schemas/f1-schemas';

export const teamsRoutes: FastifyPluginAsync = async (app) => {
  app.get<{ Querystring: TeamsQuery }>(
    '/teams',
    {
      schema: {
        tags: ['Equipes'],
        summary: 'Lista as equipes',
        querystring: teamsQuery,
        response: { 200: { type: 'object', properties: { teams: { type: 'array', items: { $ref: 'Team#' } } } } },
      },
    },
    async (request) => ({ teams: findTeams(request.query) }),
  );

  app.get<{ Params: KeyParams }>(
    '/teams/:id',
    {
      schema: {
        tags: ['Equipes'],
        summary: 'Detalha uma equipe, com a dupla de pilotos',
        params: keyParams,
        response: {
          200: {
            type: 'object',
            properties: {
              team: {
                type: 'object',
                allOf: [{ $ref: 'Team#' }],
                properties: { drivers: { type: 'array', items: { $ref: 'Driver#' } } },
              },
            },
          },
          404: notFound,
        },
      },
    },
    async (request, reply) => {
      const team = findTeam(request.params.id);
      if (!team) return reply.code(404).send({ statusCode: 404, error: 'Not Found', message: 'Equipe não encontrada.' });
      return { team };
    },
  );

  app.get<{ Params: KeyParams }>(
    '/teams/:id/drivers',
    {
      schema: {
        tags: ['Equipes'],
        summary: 'Lista os pilotos de uma equipe',
        params: keyParams,
        response: { 200: { type: 'object', properties: { drivers: { type: 'array', items: { $ref: 'Driver#' } } } }, 404: notFound },
      },
    },
    async (request, reply) => {
      const team = findTeam(request.params.id);
      if (!team) return reply.code(404).send({ statusCode: 404, error: 'Not Found', message: 'Equipe não encontrada.' });
      return { drivers: findDrivers({ team: String(team.id) }) };
    },
  );
};
