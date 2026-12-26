import { describe, expect, it } from 'vitest';
import { DEPOIMENTOS, separarDepoimentos, type Depoimento } from './depoimentos';
import { PROFESSORA } from './professora';

const d = (nome: string, papel: Depoimento['papel'], video?: string): Depoimento =>
  ({ nome, papel, detalhe: 'x', texto: 'y', ...(video ? { video } : {}) });

describe('depoimentos', () => {
  it('começa vazio: nada é inventado', () => {
    expect(DEPOIMENTOS).toEqual([]);
  });

  it('separa famílias e professores, no máximo 3 de cada, vídeos primeiro', () => {
    const r = separarDepoimentos([d('a', 'familia'), d('b', 'familia', 'EH-uvdTY2bs'), d('c', 'familia'), d('e', 'familia'), d('p', 'professor')]);
    expect(r.familias.map(x => x.nome)).toEqual(['b', 'a', 'c']);
    expect(r.professores.map(x => x.nome)).toEqual(['p']);
  });
});

describe('professora', () => {
  it('tem nome, bilhete e assinatura, e fica pendente de revisão', () => {
    expect(PROFESSORA.nome).toBe('Nathalia');
    expect(PROFESSORA.bilhete.length).toBeGreaterThan(0);
    expect(PROFESSORA.assinatura.length).toBeGreaterThan(0);
    expect(PROFESSORA.revisado).toBe(false);
  });
});
