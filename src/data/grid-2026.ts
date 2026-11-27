import type { Driver, Team } from '../models/f1';

/*
 * Grid de abertura da temporada 2026 da Fórmula 1: 11 equipes e 22 pilotos.
 * Trocas de piloto durante a temporada podem não estar refletidas aqui.
 */

export const TEAMS: readonly Team[] = [
  { id: 1, slug: 'mclaren', name: 'McLaren', base: 'Woking', country: 'Reino Unido', powerUnit: 'Mercedes' },
  { id: 2, slug: 'ferrari', name: 'Ferrari', base: 'Maranello', country: 'Itália', powerUnit: 'Ferrari' },
  { id: 3, slug: 'red-bull', name: 'Red Bull Racing', base: 'Milton Keynes', country: 'Reino Unido', powerUnit: 'Red Bull Ford' },
  { id: 4, slug: 'mercedes', name: 'Mercedes', base: 'Brackley', country: 'Reino Unido', powerUnit: 'Mercedes' },
  { id: 5, slug: 'aston-martin', name: 'Aston Martin', base: 'Silverstone', country: 'Reino Unido', powerUnit: 'Honda' },
  { id: 6, slug: 'alpine', name: 'Alpine', base: 'Enstone', country: 'Reino Unido', powerUnit: 'Mercedes' },
  { id: 7, slug: 'williams', name: 'Williams', base: 'Grove', country: 'Reino Unido', powerUnit: 'Mercedes' },
  { id: 8, slug: 'racing-bulls', name: 'Racing Bulls', base: 'Faenza', country: 'Itália', powerUnit: 'Red Bull Ford' },
  { id: 9, slug: 'haas', name: 'Haas', base: 'Kannapolis', country: 'Estados Unidos', powerUnit: 'Ferrari' },
  { id: 10, slug: 'audi', name: 'Audi', base: 'Hinwil', country: 'Suíça', powerUnit: 'Audi' },
  { id: 11, slug: 'cadillac', name: 'Cadillac', base: 'Fishers', country: 'Estados Unidos', powerUnit: 'Ferrari' },
];

export const DRIVERS: readonly Driver[] = [
  { id: 1, slug: 'lando-norris', name: 'Lando Norris', nationality: 'Reino Unido', teamId: 1 },
  { id: 2, slug: 'oscar-piastri', name: 'Oscar Piastri', nationality: 'Austrália', teamId: 1 },
  { id: 3, slug: 'charles-leclerc', name: 'Charles Leclerc', nationality: 'Mônaco', teamId: 2 },
  { id: 4, slug: 'lewis-hamilton', name: 'Lewis Hamilton', nationality: 'Reino Unido', teamId: 2 },
  { id: 5, slug: 'max-verstappen', name: 'Max Verstappen', nationality: 'Países Baixos', teamId: 3 },
  { id: 6, slug: 'isack-hadjar', name: 'Isack Hadjar', nationality: 'França', teamId: 3 },
  { id: 7, slug: 'george-russell', name: 'George Russell', nationality: 'Reino Unido', teamId: 4 },
  { id: 8, slug: 'kimi-antonelli', name: 'Kimi Antonelli', nationality: 'Itália', teamId: 4 },
  { id: 9, slug: 'fernando-alonso', name: 'Fernando Alonso', nationality: 'Espanha', teamId: 5 },
  { id: 10, slug: 'lance-stroll', name: 'Lance Stroll', nationality: 'Canadá', teamId: 5 },
  { id: 11, slug: 'pierre-gasly', name: 'Pierre Gasly', nationality: 'França', teamId: 6 },
  { id: 12, slug: 'franco-colapinto', name: 'Franco Colapinto', nationality: 'Argentina', teamId: 6 },
  { id: 13, slug: 'alexander-albon', name: 'Alexander Albon', nationality: 'Tailândia', teamId: 7 },
  { id: 14, slug: 'carlos-sainz', name: 'Carlos Sainz', nationality: 'Espanha', teamId: 7 },
  { id: 15, slug: 'liam-lawson', name: 'Liam Lawson', nationality: 'Nova Zelândia', teamId: 8 },
  { id: 16, slug: 'arvid-lindblad', name: 'Arvid Lindblad', nationality: 'Reino Unido', teamId: 8 },
  { id: 17, slug: 'esteban-ocon', name: 'Esteban Ocon', nationality: 'França', teamId: 9 },
  { id: 18, slug: 'oliver-bearman', name: 'Oliver Bearman', nationality: 'Reino Unido', teamId: 9 },
  { id: 19, slug: 'nico-hulkenberg', name: 'Nico Hülkenberg', nationality: 'Alemanha', teamId: 10 },
  { id: 20, slug: 'gabriel-bortoleto', name: 'Gabriel Bortoleto', nationality: 'Brasil', teamId: 10 },
  { id: 21, slug: 'sergio-perez', name: 'Sergio Pérez', nationality: 'México', teamId: 11 },
  { id: 22, slug: 'valtteri-bottas', name: 'Valtteri Bottas', nationality: 'Finlândia', teamId: 11 },
];
