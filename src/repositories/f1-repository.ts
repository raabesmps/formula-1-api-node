import { DRIVERS, TEAMS } from '../data/grid-2026';
import type { Driver, DriverView, Team, TeamView } from '../models/f1';
import { normalize } from '../utils/text';

/*
 * REPOSITÓRIO
 * Única camada que sabe onde os dados estão (hoje, em memória).
 * As rotas só chamam estas funções: trocar por um banco não mexe nelas.
 */

export interface TeamFilter {
  country?: string;
}

export interface DriverFilter {
  team?: string;
  nationality?: string;
}

/** Aceita o id numérico ("3") ou o slug ("red-bull"). */
function matchesKey(item: { id: number; slug: string }, key: string): boolean {
  return /^\d+$/.test(key) ? item.id === Number(key) : item.slug === key.toLowerCase();
}

const teamName = (teamId: number) => TEAMS.find((t) => t.id === teamId)?.name ?? 'Sem equipe';
const toDriverView = (driver: Driver): DriverView => ({ ...driver, team: teamName(driver.teamId) });

export function findTeams(filter: TeamFilter = {}): Team[] {
  const country = filter.country ? normalize(filter.country) : '';
  return TEAMS.filter((t) => !country || normalize(t.country) === country).map((t) => ({ ...t }));
}

export function findTeam(key: string): TeamView | null {
  const team = TEAMS.find((t) => matchesKey(t, key));
  if (!team) return null;
  return { ...team, drivers: DRIVERS.filter((d) => d.teamId === team.id).map((d) => ({ ...d })) };
}

export function findDrivers(filter: DriverFilter = {}): DriverView[] {
  const nationality = filter.nationality ? normalize(filter.nationality) : '';
  const teamKey = filter.team?.trim();
  const team = teamKey ? TEAMS.find((t) => matchesKey(t, teamKey) || normalize(t.name) === normalize(teamKey)) : undefined;
  if (teamKey && !team) return [];

  return DRIVERS.filter(
    (d) => (!team || d.teamId === team.id) && (!nationality || normalize(d.nationality) === nationality),
  ).map(toDriverView);
}

export function findDriver(key: string): DriverView | null {
  const driver = DRIVERS.find((d) => matchesKey(d, key));
  return driver ? toDriverView(driver) : null;
}
