// Bento, o gato que se alonga: mascote do Flex Família (site, Modo Criança e guia).
// Desenho em SVG puro; o filtro de aquarela (#aq) é opcional e vem da página.
export const NOME_MASCOTE = 'Bento';

export const MASCOTE = `
<path d="M86 100c18 2 26-10 20-24" stroke="#d58a35" stroke-width="9" fill="none" stroke-linecap="round"/>
<ellipse cx="60" cy="86" rx="26" ry="23" fill="#e8a24a"/>
<ellipse cx="60" cy="92" rx="15" ry="14" fill="#f8ead2"/>
<path d="M40 78C28 68 23 54 25 40" stroke="#e8a24a" stroke-width="10" fill="none" stroke-linecap="round"/>
<circle cx="25" cy="37" r="6.5" fill="#e8a24a"/>
<path d="M80 78c6 9 6 17 2 24" stroke="#e8a24a" stroke-width="10" fill="none" stroke-linecap="round"/>
<ellipse cx="48" cy="107" rx="9.5" ry="5" fill="#d58a35"/><ellipse cx="72" cy="107" rx="9.5" ry="5" fill="#d58a35"/>
<path d="M40 40l3-21 14 12zM80 40l-3-21-14 12z" fill="#e8a24a"/>
<path d="M44 35l1.5-10 6.5 6zM76 35l-1.5-10-6.5 6z" fill="#f3b9a1"/>
<circle cx="60" cy="51" r="22" fill="#e8a24a"/>
<path d="M39 44q21-10 42 0" stroke="#3fb0cf" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M55 31l1.5 5M60 30v5.5M65 31l-1.5 5" stroke="#c27a2a" stroke-width="2.4" stroke-linecap="round"/>
<path d="M49 52q4.5-4.5 9 0M62 52q4.5-4.5 9 0" stroke="#3a2e22" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<circle cx="46.5" cy="59" r="4" fill="#ef8f78" opacity=".55"/><circle cx="73.5" cy="59" r="4" fill="#ef8f78" opacity=".55"/>
<path d="M57.5 56.5h5l-2.5 3z" fill="#b5543a"/>
<path d="M55.5 61q4.5 4 9 0" stroke="#3a2e22" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<path d="M38 58l-9-2M38 62l-9 2M82 58l9-2M82 62l9 2" stroke="#c27a2a" stroke-width="1.6" stroke-linecap="round"/>`;

export const svgMascote = (aquarela = false) =>
  `<svg viewBox="0 0 120 120" aria-hidden="true">${aquarela ? `<g filter="url(#aq)">${MASCOTE}</g>` : MASCOTE}</svg>`;
