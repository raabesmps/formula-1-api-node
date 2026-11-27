/*
 * JSON Schemas usados pelo Fastify para três coisas ao mesmo tempo:
 * 1. validar params e query (entrada inválida → 400 automático);
 * 2. serializar a resposta mais rápido e sem vazar campos extras;
 * 3. gerar a documentação OpenAPI/Swagger em /docs.
 */

export const teamSchema = {
  $id: 'Team',
  type: 'object',
  properties: {
    id: { type: 'integer', examples: [2] },
    slug: { type: 'string', examples: ['ferrari'] },
    name: { type: 'string', examples: ['Ferrari'] },
    base: { type: 'string', examples: ['Maranello'] },
    country: { type: 'string', examples: ['Itália'] },
    powerUnit: { type: 'string', description: 'Fornecedor do motor', examples: ['Ferrari'] },
  },
  required: ['id', 'slug', 'name', 'base', 'country', 'powerUnit'],
} as const;

export const driverSchema = {
  $id: 'Driver',
  type: 'object',
  properties: {
    id: { type: 'integer', examples: [20] },
    slug: { type: 'string', examples: ['gabriel-bortoleto'] },
    name: { type: 'string', examples: ['Gabriel Bortoleto'] },
    nationality: { type: 'string', examples: ['Brasil'] },
    teamId: { type: 'integer', examples: [10] },
    team: { type: 'string', description: 'Nome da equipe', examples: ['Audi'] },
  },
  required: ['id', 'slug', 'name', 'nationality', 'teamId'],
} as const;

export const errorSchema = {
  $id: 'Error',
  type: 'object',
  properties: {
    statusCode: { type: 'integer', examples: [404] },
    error: { type: 'string', examples: ['Not Found'] },
    message: { type: 'string', examples: ['Piloto não encontrado.'] },
  },
  required: ['statusCode', 'error', 'message'],
} as const;

/** :id aceita o número ("20") ou o slug ("gabriel-bortoleto"). */
export const keyParams = {
  type: 'object',
  properties: {
    id: {
      type: 'string',
      pattern: '^[A-Za-z0-9-]{1,60}$',
      description: 'Id numérico ou slug',
      examples: ['20', 'gabriel-bortoleto'],
    },
  },
  required: ['id'],
} as const;

export interface KeyParams {
  id: string;
}

const text = (description: string, example: string) => ({ type: 'string', minLength: 1, maxLength: 60, description, examples: [example] }) as const;

export const driversQuery = {
  type: 'object',
  properties: {
    team: text('Equipe: id, slug ou nome', 'ferrari'),
    nationality: text('Nacionalidade (sem diferenciar acentos)', 'brasil'),
  },
} as const;

export interface DriversQuery {
  team?: string;
  nationality?: string;
}

export const teamsQuery = {
  type: 'object',
  properties: { country: text('País da sede', 'italia') },
} as const;

export interface TeamsQuery {
  country?: string;
}

export const notFound = { $ref: 'Error#' } as const;
