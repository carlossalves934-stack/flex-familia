export const TODAS = 'Todas';

export const listarObjetivos = (videos: { objetivos: string[] }[]) =>
  [TODAS, ...new Set(videos.flatMap(v => v.objetivos))];

export const combina = (objetivos: string[], filtro: string) =>
  filtro === TODAS || objetivos.includes(filtro);

export type Filtros = { necessidade: string; idade: string };

export const combinaFiltros = (v: { objetivos: string[]; idades: readonly string[] }, f: Filtros) =>
  combina(v.objetivos, f.necessidade) && (f.idade === TODAS || v.idades.includes(f.idade));
