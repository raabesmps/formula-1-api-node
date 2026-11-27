import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';
import { DRIVERS, TEAMS } from '../src/data/grid-2026';

let app: FastifyInstance;

before(async () => {
  app = await buildApp({ logger: false });
  await app.ready();
});

after(() => app.close());

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function get(url: string): Promise<{ status: number; body: any; headers: Record<string, unknown> }> {
  const res = await app.inject({ method: 'GET', url });
  return { status: res.statusCode, body: res.body ? JSON.parse(res.body) : null, headers: res.headers };
}

describe('dados do grid', () => {
  test('11 equipes e 22 pilotos', () => {
    assert.equal(TEAMS.length, 11);
    assert.equal(DRIVERS.length, 22);
  });

  test('ids e slugs são únicos (na aula, dois pilotos tinham id 2)', () => {
    for (const list of [TEAMS, DRIVERS]) {
      assert.equal(new Set(list.map((x) => x.id)).size, list.length);
      assert.equal(new Set(list.map((x) => x.slug)).size, list.length);
    }
  });

  test('cada equipe tem exatamente 2 pilotos, e todo piloto tem equipe', () => {
    for (const team of TEAMS) assert.equal(DRIVERS.filter((d) => d.teamId === team.id).length, 2, team.name);
    for (const driver of DRIVERS) assert.ok(TEAMS.some((t) => t.id === driver.teamId), driver.name);
  });
});

describe('equipes', () => {
  test('GET /teams', async () => {
    const { status, body, headers } = await get('/teams');
    assert.equal(status, 200);
    assert.match(String(headers['content-type']), /application\/json/);
    assert.equal(body.teams.length, 11);
  });

  test('GET /teams?country= filtra sem diferenciar acentos', async () => {
    const { body } = await get('/teams?country=italia');
    assert.deepEqual(body.teams.map((t: { slug: string }) => t.slug), ['ferrari', 'racing-bulls']);
  });

  test('GET /teams/:id aceita número ou slug e traz os pilotos', async () => {
    const byId = await get('/teams/2');
    const bySlug = await get('/teams/ferrari');
    assert.deepEqual(byId.body, bySlug.body);
    assert.deepEqual(bySlug.body.team.drivers.map((d: { name: string }) => d.name), ['Charles Leclerc', 'Lewis Hamilton']);
  });

  test('GET /teams/:id/drivers', async () => {
    const { body } = await get('/teams/audi/drivers');
    assert.deepEqual(body.drivers.map((d: { name: string }) => d.name), ['Nico Hülkenberg', 'Gabriel Bortoleto']);
  });

  test('equipe inexistente → 404', async () => {
    const { status, body } = await get('/teams/toro-rosso');
    assert.equal(status, 404);
    assert.equal(body.message, 'Equipe não encontrada.');
    assert.equal((await get('/teams/99/drivers')).status, 404);
  });
});

describe('pilotos', () => {
  test('GET /drivers traz o nome da equipe junto', async () => {
    const { body } = await get('/drivers');
    assert.equal(body.drivers.length, 22);
    assert.equal(body.drivers[0].team, 'McLaren');
  });

  test('GET /drivers?team= aceita slug, id ou nome', async () => {
    for (const team of ['red-bull', '3', 'Red Bull Racing']) {
      const { body } = await get(`/drivers?team=${encodeURIComponent(team)}`);
      assert.deepEqual(body.drivers.map((d: { slug: string }) => d.slug), ['max-verstappen', 'isack-hadjar'], team);
    }
  });

  test('GET /drivers?nationality= filtra', async () => {
    const { body } = await get('/drivers?nationality=Brasil');
    assert.deepEqual(body.drivers.map((d: { name: string }) => d.name), ['Gabriel Bortoleto']);
  });

  test('equipe inexistente no filtro → lista vazia', async () => {
    const { status, body } = await get('/drivers?team=toro-rosso');
    assert.equal(status, 200);
    assert.deepEqual(body.drivers, []);
  });

  test('GET /drivers/:id por número e por slug', async () => {
    assert.equal((await get('/drivers/2')).body.driver.name, 'Oscar Piastri');
    assert.equal((await get('/drivers/lando-norris')).body.driver.id, 1);
  });

  test('piloto inexistente → 404', async () => {
    const { status, body } = await get('/drivers/999');
    assert.equal(status, 404);
    assert.equal(body.message, 'Piloto não encontrado.');
  });
});

describe('validação e erros', () => {
  test('id com caracteres inválidos → 400 em português (na aula virava NaN e 404)', async () => {
    const { status, body } = await get('/drivers/abc%20def');
    assert.equal(status, 400);
    assert.match(body.message, /id numérico ou o slug/);
  });

  test('filtro vazio → 400', async () => {
    const { status, body } = await get('/drivers?nationality=');
    assert.equal(status, 400);
    assert.match(body.message, /não pode ficar vazio/);
  });

  test('rota inexistente → 404 padronizado', async () => {
    const { status, body } = await get('/circuits');
    assert.equal(status, 404);
    assert.deepEqual(Object.keys(body).sort(), ['error', 'message', 'statusCode']);
  });

  test('a resposta não vaza campos fora do schema', async () => {
    const { body } = await get('/drivers/1');
    assert.deepEqual(Object.keys(body.driver).sort(), ['id', 'name', 'nationality', 'slug', 'team', 'teamId']);
  });
});

describe('sistema', () => {
  test('GET /health', async () => {
    assert.equal((await get('/health')).body.status, 'ok');
  });

  test('GET / redireciona para a documentação', async () => {
    const res = await app.inject({ method: 'GET', url: '/' });
    assert.equal(res.statusCode, 302);
    assert.equal(res.headers.location, '/docs');
  });

  test('a especificação OpenAPI lista todas as rotas', async () => {
    const { status, body } = await get('/docs/json');
    assert.equal(status, 200);
    assert.equal(body.openapi, '3.0.3');
    for (const path of ['/teams', '/teams/{id}', '/teams/{id}/drivers', '/drivers', '/drivers/{id}', '/health']) {
      assert.ok(body.paths[path], path);
    }
  });

  test('CORS liberado', async () => {
    const res = await app.inject({ method: 'GET', url: '/teams', headers: { origin: 'https://exemplo.com' } });
    assert.equal(res.headers['access-control-allow-origin'], '*');
  });
});
