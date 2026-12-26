// Formulário do guia grátis. O site é estático: sem endereço configurado, nada é enviado
// (o guia é baixado direto). Para guardar contatos, coloque em ENDERECO_LEAD a URL do
// formulário de um serviço como Formspree ou Brevo (veja o README).
export const ENDERECO_LEAD = '';

export const GUIA_PDF = '/guia-flex-familia.pdf';
export const GUIA_TITULO = '5 alongamentos com histórias';

export const IDADES_LEAD = ['3-4', '5-6', '7-8'] as const;
export const PERFIS = [
  { valor: 'familia', rotulo: 'Sou mãe ou pai' },
  { valor: 'professor', rotulo: 'Sou professor(a)' },
] as const;

export type Lead = { email: string; idade: string; perfil: string; novidades: boolean };
export type Erros = Partial<Record<'email' | 'idade' | 'perfil', string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validarLead(l: Lead): { ok: boolean; erros: Erros } {
  const erros: Erros = {};
  const email = l.email.trim();
  if (!email) erros.email = 'Digite seu e-mail.';
  else if (!EMAIL.test(email)) erros.email = 'Confira o e-mail: falta algo como nome@exemplo.com.';
  if (!(IDADES_LEAD as readonly string[]).includes(l.idade)) erros.idade = 'Escolha a idade da criança.';
  if (!PERFIS.some(p => p.valor === l.perfil)) erros.perfil = 'Conte se você é da família ou professor(a).';
  return { ok: Object.keys(erros).length === 0, erros };
}

type Buscar = (url: string, opcoes: { method: string; headers: Record<string, string>; body: string }) => Promise<{ ok: boolean }>;

export async function enviarLead(l: Lead, endereco: string, buscar: Buscar): Promise<'enviado' | 'sem-endpoint' | 'erro'> {
  if (!endereco) return 'sem-endpoint';
  try {
    const r = await buscar(endereco, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: l.email.trim(), idade: l.idade, perfil: l.perfil, novidades: l.novidades }),
    });
    return r.ok ? 'enviado' : 'erro';
  } catch {
    return 'erro';
  }
}
