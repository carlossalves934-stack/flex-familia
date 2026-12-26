import { describe, expect, it } from 'vitest';
import { TODAS, combina, combinaFiltros, listarObjetivos } from './filtros';

describe('filtros por objetivo', () => {
  const videos = [{ objetivos: ['Acalmar'] }, { objetivos: ['Força', 'Acalmar'] }, { objetivos: ['Equilíbrio'] }];

  it('lista "Todas" seguido dos objetivos sem repetir, na ordem em que aparecem', () => {
    expect(listarObjetivos(videos)).toEqual([TODAS, 'Acalmar', 'Força', 'Equilíbrio']);
  });

  it('"Todas" combina com qualquer vídeo', () => {
    expect(combina(['Força'], TODAS)).toBe(true);
  });

  it('combina só quando o vídeo tem o objetivo', () => {
    expect(combina(['Força', 'Acalmar'], 'Acalmar')).toBe(true);
    expect(combina(['Força'], 'Acalmar')).toBe(false);
  });
});

describe('filtros por necessidade e idade juntos', () => {
  const video = { objetivos: ['Acalmar', 'Hora de dormir'], idades: ['3-4', '5-6'] };

  it('mostra quando os dois filtros estão em "Todas"', () => {
    expect(combinaFiltros(video, { necessidade: TODAS, idade: TODAS })).toBe(true);
  });

  it('exige as duas condições ao mesmo tempo', () => {
    expect(combinaFiltros(video, { necessidade: 'Acalmar', idade: '5-6' })).toBe(true);
    expect(combinaFiltros(video, { necessidade: 'Acalmar', idade: '7-8' })).toBe(false);
    expect(combinaFiltros(video, { necessidade: 'Energia', idade: '5-6' })).toBe(false);
  });

  it('cada filtro sozinho também funciona', () => {
    expect(combinaFiltros(video, { necessidade: TODAS, idade: '3-4' })).toBe(true);
    expect(combinaFiltros(video, { necessidade: 'Hora de dormir', idade: TODAS })).toBe(true);
  });
});
