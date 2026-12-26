import { capa, destaques, porId, rotuloCategoria } from '../data/videos';
import { TODAS, combinaFiltros, type Filtros } from '../lib/filtros';
import { ENDERECO_LEAD, enviarLead, validarLead, type Lead } from '../lib/lead';
import { carregarYouTube, HOST_PRIVADO, type YTPlayer } from '../lib/youtube';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;
const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let fundo: YTPlayer | null = null;

function iniciarPlayer() {
  const player = $('player');
  if (!player) return;
  let ultimoFoco: HTMLElement | null = null;

  const abrir = (id: string) => {
    const v = porId(id);
    if (!v) return false;
    ultimoFoco = document.activeElement as HTMLElement | null;
    const quadro = document.createElement('iframe');
    quadro.src = `${HOST_PRIVADO}/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    quadro.title = v.titulo;
    quadro.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    quadro.allowFullscreen = true;
    $('player-tela')!.replaceChildren(quadro);
    $('player-titulo')!.textContent = v.titulo;
    $('player-meta')!.textContent = `${rotuloCategoria(v)} · ${v.duracao} min`;
    $('player-beneficios')!.replaceChildren(...v.beneficios.map(b => { const li = document.createElement('li'); li.textContent = b; return li; }));
    $<HTMLAnchorElement>('player-yt')!.href = `https://www.youtube.com/watch?v=${v.id}`;
    player.classList.remove('oculto');
    document.body.style.overflow = 'hidden';
    $('player-fechar')!.focus();
    try { fundo?.pauseVideo(); } catch { /* fundo indisponível */ }
    return true;
  };
  const fechar = () => {
    player.classList.add('oculto');
    $('player-tela')!.innerHTML = '';
    document.body.style.overflow = '';
    ultimoFoco?.focus();
    try { fundo?.playVideo(); } catch { /* fundo indisponível */ }
  };

  document.addEventListener('click', e => {
    const card = (e.target as HTMLElement).closest<HTMLElement>('.card[data-id]');
    if (!card) return;
    const me = e as MouseEvent;
    if (me.ctrlKey || me.metaKey || me.shiftKey || me.button !== 0) return; // nova aba continua indo para a página do vídeo
    if (abrir(card.dataset.id!)) e.preventDefault();
  });
  $('player-fechar')!.addEventListener('click', fechar);
  player.addEventListener('click', e => { if (e.target === player) fechar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !player.classList.contains('oculto')) fechar(); });
  $('agora')?.addEventListener('click', () => {
    const ativa = document.querySelector<HTMLElement>('#fundo img.ativa');
    if (ativa?.dataset.id) abrir(ativa.dataset.id);
  });
}

function iniciarFiltros() {
  const filtros = $('filtros');
  const idades = $('filtros-idade');
  if (!filtros) return;
  const atual: Filtros = { necessidade: TODAS, idade: TODAS };

  const aplicar = () => {
    filtros.querySelectorAll<HTMLElement>('.filtro').forEach(f => f.setAttribute('aria-pressed', String(f.dataset.obj === atual.necessidade)));
    idades?.querySelectorAll<HTMLElement>('.filtro').forEach(f => f.setAttribute('aria-pressed', String(f.dataset.idade === atual.idade)));
    let n = 0;
    document.querySelectorAll<HTMLElement>('#grade-historias .card').forEach(c => {
      const mostra = combinaFiltros({ objetivos: c.dataset.obj!.split('|'), idades: (c.dataset.idades || '').split('|') }, atual);
      c.classList.toggle('some', !mostra);
      if (mostra) n++;
    });
    $('vazio')!.classList.toggle('oculto', n > 0);
  };

  filtros.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.filtro');
    if (b) { atual.necessidade = b.dataset.obj!; aplicar(); }
  });
  idades?.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.filtro');
    if (b) { atual.idade = b.dataset.idade!; aplicar(); }
  });
  $('limpar-filtros')?.addEventListener('click', () => { atual.necessidade = TODAS; atual.idade = TODAS; aplicar(); });
  // Cards de necessidade: escolhem o filtro e levam até as histórias.
  document.querySelectorAll<HTMLAnchorElement>('[data-necessidade]').forEach(a => a.addEventListener('click', () => {
    atual.necessidade = a.dataset.necessidade!;
    aplicar();
  }));
}

function iniciarGuia() {
  // Aviso do topo: some depois de fechado (lembrado no aparelho).
  const barra = $('barra-guia');
  const CHAVE = 'flex-familia-aviso-guia-fechado';
  try { if (localStorage.getItem(CHAVE)) barra?.remove(); } catch { /* sem armazenamento */ }
  $('barra-guia-fechar')?.addEventListener('click', () => {
    barra?.remove();
    try { localStorage.setItem(CHAVE, '1'); } catch { /* sem armazenamento */ }
  });

  document.querySelectorAll<HTMLFormElement>('.form-guia').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const dados = new FormData(form);
      const lead: Lead = {
        email: String(dados.get('email') || ''),
        idade: String(dados.get('idade') || ''),
        perfil: String(dados.get('perfil') || ''),
        novidades: dados.get('novidades') === 'on',
      };
      const { ok, erros } = validarLead(lead);
      form.querySelectorAll<HTMLElement>('[data-erro]').forEach(el => {
        const msg = erros[el.dataset.erro as keyof typeof erros] || '';
        el.textContent = msg;
        el.closest('.campo')?.classList.toggle('com-erro', !!msg);
      });
      if (!ok) {
        form.querySelector<HTMLElement>('.com-erro input')?.focus();
        return;
      }
      const botao = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
      botao.disabled = true;
      await enviarLead(lead, ENDERECO_LEAD, (url, opcoes) => fetch(url, opcoes));
      // Com ou sem serviço configurado, quem pediu recebe o guia na hora.
      const link = document.createElement('a');
      link.href = form.dataset.pdf!;
      link.download = '';
      document.body.append(link);
      link.click();
      link.remove();
      form.classList.add('oculto');
      const pronto = form.parentElement!.querySelector<HTMLElement>('.guia-pronto')!;
      pronto.classList.remove('oculto');
      pronto.focus();
    });
  });
}

function iniciarMascote() {
  const m = $('mascote');
  if (!m) return;
  // O balão aparece um pouco depois de a família começar a rolar a página.
  const mostrar = () => { if (scrollY > 500) { m.classList.add('fala'); removeEventListener('scroll', mostrar); setTimeout(() => m.classList.remove('fala'), 6000); } };
  addEventListener('scroll', mostrar, { passive: true });
}

function iniciarRevelar() {
  const itens = [...document.querySelectorAll<HTMLElement>('.revela')];
  if (!itens.length || reduzido() || !('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver(entradas => {
    for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  // Só esconde o que está abaixo da dobra; o que já está na tela fica como está.
  for (const el of itens) {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('espera'); obs.observe(el); }
  }
}

function iniciarAbertura() {
  const imgs = [...document.querySelectorAll<HTMLImageElement>('#fundo img')];
  if (!imgs.length || reduzido()) return;
  let atual = 0;
  let videoPronto = false;

  setInterval(() => {
    if (document.hidden || !$('player')!.classList.contains('oculto')) return;
    atual = (atual + 1) % destaques.length;
    imgs.forEach((im, i) => im.classList.toggle('ativa', i === atual));
    const v = destaques[atual];
    $('agora-titulo')!.textContent = v.titulo;
    $('agora')!.querySelector('img')!.src = capa(v.id);
    document.querySelectorAll('#agora .barrinhas i').forEach((b, i) => b.classList.toggle('on', i === atual));
    if (videoPronto) try { fundo?.loadVideoById({ videoId: v.id, startSeconds: 45 }); } catch { /* segue com a capa */ }
  }, 14000);

  // Vídeo mudo de fundo; se a API não carregar, a capa continua no lugar.
  carregarYouTube().then(YT => {
    fundo = new YT.Player('bg-yt', {
      host: HOST_PRIVADO,
      videoId: destaques[0].id,
      playerVars: { autoplay: 1, mute: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3, start: 45 },
      events: {
        onReady: (e: { target: YTPlayer }) => { e.target.mute(); e.target.playVideo(); },
        onStateChange: (e: { data: number }) => {
          if (e.data === YT.PlayerState.PLAYING) { videoPronto = true; $('bgvideo')!.classList.add('pronto'); }
        },
      },
    });
  }).catch(() => { /* sem vídeo de fundo */ });
}

function iniciarMenu() {
  const menu = $('menu');
  const hamb = $('hamb');
  if (!menu || !hamb) return;
  // Sem abertura escura (páginas de vídeo), o menu já começa sólido.
  const temAbertura = !!document.querySelector('.abertura');
  const solido = () => menu.classList.toggle('solido', !temAbertura || scrollY > 40 || menu.classList.contains('aberto'));
  addEventListener('scroll', solido, { passive: true });
  solido();
  hamb.addEventListener('click', () => {
    const aberto = menu.classList.toggle('aberto');
    hamb.setAttribute('aria-expanded', String(aberto));
    solido();
  });
  $('nav')!.addEventListener('click', e => {
    if ((e.target as HTMLElement).tagName !== 'A') return;
    menu.classList.remove('aberto');
    hamb.setAttribute('aria-expanded', 'false');
    solido();
  });
}

export function iniciarSite() {
  iniciarPlayer();
  iniciarFiltros();
  iniciarGuia();
  iniciarMascote();
  iniciarRevelar();
  iniciarAbertura();
  iniciarMenu();
}
