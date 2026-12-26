import { z } from 'zod';

// Depoimentos reais, com autorização de quem falou. Nunca invente: se a lista estiver
// vazia, o site mostra um convite para as famílias e professores contarem como foi.
// Exemplo:
// { nome: 'Carla', papel: 'familia', detalhe: 'mãe do Theo, 4 anos', texto: '...', foto: '/depoimentos/carla.jpg' }
// { nome: 'Prof. Ana', papel: 'professor', detalhe: 'Educação Infantil, Recife', texto: '...', video: 'ID_DO_YOUTUBE' }
const DepoimentoSchema = z.object({
  nome: z.string().min(1),
  papel: z.enum(['familia', 'professor']),
  detalhe: z.string().min(1),
  texto: z.string().min(1),
  foto: z.string().optional(),
  video: z.string().regex(/^[A-Za-z0-9_-]{11}$/).optional(),
});

export type Depoimento = z.infer<typeof DepoimentoSchema>;

const DADOS: z.input<typeof DepoimentoSchema>[] = [];

export const DEPOIMENTOS: Depoimento[] = z.array(DepoimentoSchema).parse(DADOS);

// Até 3 de cada grupo, com os que têm vídeo primeiro.
export function separarDepoimentos(lista: Depoimento[]) {
  const ordena = (papel: Depoimento['papel']) =>
    lista.filter(d => d.papel === papel).sort((a, b) => Number(!!b.video) - Number(!!a.video)).slice(0, 3);
  return { familias: ordena('familia'), professores: ordena('professor') };
}
