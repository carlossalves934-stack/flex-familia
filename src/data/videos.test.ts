import { describe, expect, it } from 'vitest';
import {
  VIDEOS, historias, desafios, adultos, destaques, porSlug, porId, capa,
  faixaMinutos, rotuloCategoria, pendentesDeRevisao, PAGINAS,
  IDADES, rotuloIdade, NECESSIDADES, segundos, minutosTotais, SEQUENCIAS, faixaIdades,
} from './videos';

describe('catálogo', () => {
  it('tem os 15 vídeos do canal, separados por categoria', () => {
    expect(VIDEOS).toHaveLength(15);
    expect(historias).toHaveLength(10);
    expect(desafios).toHaveLength(3);
    expect(adultos).toHaveLength(2);
  });

  it('não repete slug nem id', () => {
    expect(new Set(VIDEOS.map(v => v.slug)).size).toBe(VIDEOS.length);
    expect(new Set(VIDEOS.map(v => v.id)).size).toBe(VIDEOS.length);
  });

  it('coloca toda história numa página existente do livro', () => {
    for (const h of historias) {
      expect(h.pagina).toBeGreaterThanOrEqual(0);
      expect(h.pagina).toBeLessThan(PAGINAS.length);
    }
  });

  it('tem 3 destaques para a abertura', () => {
    expect(destaques.map(v => v.slug)).toEqual(['leao', 'pascoa', 'cachorro']);
  });

  it('encontra por slug e por id', () => {
    expect(porSlug('baleia')?.titulo).toBe('A Baleia no Mar');
    expect(porId('EH-uvdTY2bs')?.slug).toBe('baleia');
    expect(porSlug('nao-existe')).toBeUndefined();
  });

  it('monta a URL da capa', () => {
    expect(capa('EH-uvdTY2bs')).toBe('https://i.ytimg.com/vi/EH-uvdTY2bs/hqdefault.jpg');
    expect(capa('EH-uvdTY2bs', 'maxresdefault')).toBe('https://i.ytimg.com/vi/EH-uvdTY2bs/maxresdefault.jpg');
  });

  it('calcula a faixa de minutos das histórias', () => {
    expect(faixaMinutos(historias)).toEqual({ min: 3, max: 9 });
  });

  it('dá um rótulo legível para cada categoria, com a faixa de idade das crianças', () => {
    expect(rotuloCategoria(porSlug('baleia')!)).toBe('Para crianças de 3 a 6 anos');
    expect(rotuloCategoria(porSlug('mae')!)).toBe('Para crianças de 5 a 8 anos');
    expect(rotuloCategoria(porSlug('aviao')!)).toBe('Desafio em família');
    expect(rotuloCategoria(porSlug('office')!)).toBe('Para adultos');
  });

  it('lista tudo como pendente de revisão no início', () => {
    expect(pendentesDeRevisao()).toHaveLength(15);
  });
});

describe('idades', () => {
  it('usa as faixas 3–4, 5–6 e 7–8 com rótulo legível', () => {
    expect(IDADES).toEqual(['3-4', '5-6', '7-8']);
    expect(rotuloIdade('5-6')).toBe('5–6 anos');
  });

  it('toda história e todo desafio têm ao menos uma faixa; vídeos de adulto não têm', () => {
    for (const v of [...historias, ...desafios]) expect(v.idades.length).toBeGreaterThan(0);
    for (const v of adultos) expect(v.idades).toEqual([]);
  });

  it('toda faixa tem ao menos uma história', () => {
    for (const i of IDADES) expect(historias.some(h => h.idades.includes(i))).toBe(true);
  });

  it('calcula a faixa de idade de uma lista de vídeos', () => {
    expect(faixaIdades(historias)).toEqual({ min: 3, max: 8 });
    expect(faixaIdades([porSlug('baleia')!])).toEqual({ min: 3, max: 6 });
  });
});

describe('necessidades', () => {
  it('são Acalmar, Hora de dormir e Energia, cada uma com uma frase', () => {
    expect(NECESSIDADES.map(n => n.nome)).toEqual(['Acalmar', 'Hora de dormir', 'Energia']);
    for (const n of NECESSIDADES) expect(n.frase.length).toBeGreaterThan(0);
  });

  it('toda necessidade tem ao menos uma história', () => {
    for (const n of NECESSIDADES) expect(historias.some(h => h.objetivos.includes(n.nome))).toBe(true);
  });
});

describe('durações', () => {
  it('converte m:ss em segundos', () => {
    expect(segundos('5:55')).toBe(355);
    expect(segundos('0:27')).toBe(27);
  });

  it('soma em minutos, arredondando para cima', () => {
    expect(minutosTotais([porSlug('chuva')!, porSlug('baleia')!])).toBe(9); // 3:01 + 5:55 = 8:56
    expect(minutosTotais([])).toBe(0);
  });
});

describe('sequências para professores', () => {
  it('só usam vídeos que existem e têm nome e objetivo', () => {
    expect(SEQUENCIAS.length).toBeGreaterThanOrEqual(3);
    for (const s of SEQUENCIAS) {
      expect(s.nome.length).toBeGreaterThan(0);
      expect(s.quando.length).toBeGreaterThan(0);
      expect(s.videos.length).toBeGreaterThan(0);
      for (const v of s.videos) expect(VIDEOS).toContain(v);
    }
  });
});
