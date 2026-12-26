# Flex Família

Site do canal [Flex Família](https://www.youtube.com/@flexfamiliaonline): alongamento infantil com histórias.

- `/` — site para os pais
- `/videos/<slug>` — página de cada vídeo
- `/crianca` — Modo Criança (livro de histórias, adesivos, desafios em família)

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | instala as dependências |
| `npm run dev` | servidor de desenvolvimento em http://localhost:4321 |
| `npm test` | testes de unidade (Vitest) |
| `npm run test:e2e` | testes de navegador (Playwright) |
| `npm run build` | gera o site estático em `dist/` |
| `npm run check` | verificação de tipos (Astro + TypeScript) |
| `npm run guia` | gera de novo o PDF grátis (`public/guia-flex-familia.pdf`) a partir de `scripts/guia.html` (usa o Edge ou o Chrome) |

## Conteúdo

Todos os vídeos, benefícios e objetivos estão em `src/data/videos.ts`.
Para incluir um vídeo novo, adicione uma entrada ali; se for uma história, desenhe também o personagem em `src/kids/arte.ts` (mesmo `slug`).
Quando a professora aprovar os textos de um vídeo, marque `revisadoPelaProfessora: true`. O build avisa quantos ainda faltam.

Cada vídeo também tem `idades` (faixas `3-4`, `5-6`, `7-8`, usadas no filtro por idade). As necessidades da página inicial (Acalmar, Hora de dormir, Energia) vêm dos `objetivos` dos vídeos, e as sequências da página `/professores` ficam em `SEQUENCIAS`, no mesmo arquivo.

- **Fundadora:** `src/data/professora.ts` guarda o nome, as credenciais, o bilhete e a foto. Tudo é rascunho até a Nathalia aprovar; depois, marque `revisado: true`. Para trocar a foto, coloque o arquivo em `public/` (por exemplo, `public/nathalia.jpg`) e use `foto: '/nathalia.jpg'`.
- **Depoimentos:** `src/data/depoimentos.ts`. Use só relatos reais e autorizados, com foto ou vídeo do YouTube. Enquanto a lista estiver vazia, o site mostra um convite.
- **Mascote:** o Bento fica em `src/lib/mascote.ts`. Ele aparece no site, no Modo Criança e no guia.

### Formulário do guia grátis

O site é estático. Por isso, hoje o formulário valida os campos e entrega o PDF, mas **não guarda os e-mails**.
Para começar a receber os contatos:

1. Crie um formulário num serviço como Formspree, Brevo ou Mailchimp.
2. Copie a URL de envio que o serviço fornece.
3. Cole essa URL em `ENDERECO_LEAD`, no arquivo `src/lib/lead.ts`.

O site então envia um JSON com estes campos:
- `email`
- `idade`
- `perfil` (`familia` ou `professor`)
- `novidades` (true/false)

Antes de ligar o envio, revise o texto de privacidade do rodapé.

Para testar o Modo Criança sem assistir os vídeos inteiros, use `/crianca?teste=1` (aparece o botão "pular para o fim").

`prototype/` guarda os protótipos aprovados, usados como referência visual.
