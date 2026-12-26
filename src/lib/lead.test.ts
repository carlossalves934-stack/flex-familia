import { describe, expect, it, vi } from 'vitest';
import { enviarLead, validarLead, type Lead } from './lead';

const bom: Lead = { email: 'ana@exemplo.com', idade: '5-6', perfil: 'familia', novidades: true };

describe('validar o formulário do guia', () => {
  it('aceita e-mail, idade e perfil válidos', () => {
    expect(validarLead(bom)).toEqual({ ok: true, erros: {} });
  });

  it('recusa e-mail vazio ou mal escrito, com mensagem em português', () => {
    expect(validarLead({ ...bom, email: '' }).erros.email).toBe('Digite seu e-mail.');
    expect(validarLead({ ...bom, email: 'ana@' }).erros.email).toBe('Confira o e-mail: falta algo como nome@exemplo.com.');
  });

  it('aceita e-mail com espaços nas pontas', () => {
    expect(validarLead({ ...bom, email: '  ana@exemplo.com ' }).ok).toBe(true);
  });

  it('pede a idade da criança e o perfil', () => {
    const r = validarLead({ ...bom, idade: '', perfil: '' });
    expect(r.ok).toBe(false);
    expect(r.erros.idade).toBe('Escolha a idade da criança.');
    expect(r.erros.perfil).toBe('Conte se você é da família ou professor(a).');
  });

  it('recusa valores fora das opções', () => {
    expect(validarLead({ ...bom, idade: '9-10' }).erros.idade).toBeDefined();
    expect(validarLead({ ...bom, perfil: 'aluno' }).erros.perfil).toBeDefined();
  });
});

describe('enviar o formulário do guia', () => {
  it('sem endereço configurado, não envia nada', async () => {
    const f = vi.fn();
    expect(await enviarLead(bom, '', f)).toBe('sem-endpoint');
    expect(f).not.toHaveBeenCalled();
  });

  it('envia JSON com e-mail sem espaços e devolve "enviado" quando o serviço aceita', async () => {
    const f = vi.fn().mockResolvedValue({ ok: true });
    expect(await enviarLead({ ...bom, email: ' ana@exemplo.com ' }, 'https://exemplo.com/lead', f)).toBe('enviado');
    const [url, opcoes] = f.mock.calls[0];
    expect(url).toBe('https://exemplo.com/lead');
    expect(opcoes.method).toBe('POST');
    expect(JSON.parse(opcoes.body)).toEqual({ email: 'ana@exemplo.com', idade: '5-6', perfil: 'familia', novidades: true });
  });

  it('devolve "erro" quando o serviço recusa ou a rede falha', async () => {
    expect(await enviarLead(bom, 'https://exemplo.com/lead', vi.fn().mockResolvedValue({ ok: false }))).toBe('erro');
    expect(await enviarLead(bom, 'https://exemplo.com/lead', vi.fn().mockRejectedValue(new Error('rede')))).toBe('erro');
  });
});
