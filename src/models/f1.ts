export interface Team {
  id: number;
  slug: string;
  name: string;
  base: string;
  country: string;
  powerUnit: string;
}

export interface Driver {
  id: number;
  slug: string;
  name: string;
  nationality: string;
  teamId: number;
}

/** Piloto como sai na API: com o nome da equipe junto. */
export interface DriverView extends Driver {
  team: string;
}

/** Equipe como sai em /teams/:id: com a dupla de pilotos. */
export interface TeamView extends Team {
  drivers: Driver[];
}
