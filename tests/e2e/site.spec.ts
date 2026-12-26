import { expect, test } from '@playwright/test';

// Testes não dependem da internet: YouTube e capas ficam bloqueados.
test.beforeEach(async ({ page }) => {
  await page.route(/^https?:\/\/([^/]*\.)?(youtube(-nocookie)?\.com|ytimg\.com|googlevideo\.com)\//, r => r.abort());
});

test('página dos pais mostra a abertura e as 10 histórias', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Seu filho se alonga');
  await expect(page.locator('#grade-historias .card')).toHaveCount(10);
  await expect(page.locator('#grade-desafios .card')).toHaveCount(3);
  await expect(page.locator('#grade-adultos .card')).toHaveCount(2);
  await expect(page.locator('a[href="/crianca"]').first()).toBeAttached();
  await expect(page.getByRole('link', { name: /Inscreva-se no canal/ })).toHaveAttribute('href', /sub_confirmation=1/);
});

test('cards apontam para a página de cada vídeo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#grade-historias a.card[href="/videos/baleia"]')).toHaveCount(1);
});

test('filtrar por necessidade mostra só as histórias certas', async ({ page }) => {
  await page.goto('/');
  const filtros = page.locator('#filtros');
  await filtros.getByRole('button', { name: 'Hora de dormir' }).click();
  const visiveis = page.locator('#grade-historias .card:visible');
  await expect(visiveis).toHaveCount(2);
  await expect(filtros.getByRole('button', { name: 'Hora de dormir' })).toHaveAttribute('aria-pressed', 'true');
  await filtros.getByRole('button', { name: 'Todas' }).click();
  await expect(visiveis).toHaveCount(10);
});

test('filtro por idade combina com o de necessidade', async ({ page }) => {
  await page.goto('/');
  const visiveis = page.locator('#grade-historias .card:visible');
  await page.locator('#filtros-idade').getByRole('button', { name: '7–8 anos' }).click();
  await expect(visiveis).toHaveCount(4);
  await page.locator('#filtros').getByRole('button', { name: 'Acalmar' }).click();
  await expect(visiveis).toHaveCount(0);
  await expect(page.locator('#vazio')).toBeVisible();
  await page.getByRole('button', { name: 'Ver todas' }).click();
  await expect(visiveis).toHaveCount(10);
  await expect(page.locator('#filtros-idade').getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true');
});

test('cards de necessidade mostram duração e levam às histórias filtradas', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('#necessidades a.nec');
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText('Acalmar');
  await expect(cards.nth(0)).toContainText(/\d+ a \d+ min/);
  await cards.filter({ hasText: 'Energia' }).click();
  await expect(page.locator('#filtros').getByRole('button', { name: 'Energia' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#grade-historias .card:visible')).toHaveCount(3);
  await expect(page).toHaveURL(/#historias$/);
});

test('abertura fala com a família e tem um único botão', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Seu filho se alonga ouvindo uma história');
  await expect(page.locator('.abertura .acoes a')).toHaveCount(1);
});

test('guia grátis aparece no topo, no meio e no rodapé', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#barra-guia a[href="/#guia"]')).toBeVisible();
  await expect(page.locator('#guia form')).toBeAttached();
  await expect(page.locator('.rodape a[href="/#guia"]')).toBeAttached();
  const pdf = await page.request.get('/guia-flex-familia.pdf');
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()['content-type']).toContain('pdf');
});

test('aviso do guia some depois de fechado, mesmo recarregando', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Fechar aviso do guia' }).click();
  await expect(page.locator('#barra-guia')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#barra-guia')).toHaveCount(0);
});

test('formulário do guia valida e entrega o PDF', async ({ page }) => {
  await page.goto('/');
  const form = page.locator('#guia form');
  await form.getByRole('button', { name: 'Baixar o guia grátis' }).click();
  await expect(form.locator('[data-erro="email"]')).toHaveText('Digite seu e-mail.');
  await expect(form.locator('[data-erro="idade"]')).toHaveText('Escolha a idade da criança.');
  await form.getByLabel('Seu e-mail').fill('ana@exemplo.com');
  await form.getByRole('radio', { name: '5–6 anos' }).check();
  await form.getByRole('radio', { name: 'Sou mãe ou pai' }).check();
  const download = page.waitForEvent('download');
  await form.getByRole('button', { name: 'Baixar o guia grátis' }).click();
  expect((await download).suggestedFilename()).toBe('guia-flex-familia.pdf');
  await expect(page.getByText('Pronto! Seu guia está baixando.')).toBeVisible();
  await expect(form).toBeHidden();
});

test('bloco da fundadora tem nome, bilhete e assinatura', async ({ page }) => {
  await page.goto('/');
  const bloco = page.locator('#professora');
  await expect(bloco.getByRole('heading', { name: 'Oi, eu sou a Nathalia' })).toBeVisible();
  await expect(bloco.locator('.bilhete .assinatura')).toHaveText('Nathalia');
  await expect(bloco.getByRole('link', { name: /Inscreva-se no canal/ })).toHaveAttribute('href', /sub_confirmation=1/);
});

test('sem depoimentos reais, mostra um convite em vez de inventar', async ({ page }) => {
  await page.goto('/');
  const secao = page.locator('#depoimentos');
  await expect(secao.getByRole('heading', { name: 'Sua história pode estar aqui' })).toBeVisible();
  await expect(secao.locator('figure.dep')).toHaveCount(0);
});

test('mascote leva ao Modo Criança e some com o player aberto', async ({ page }) => {
  await page.goto('/');
  const mascote = page.locator('#mascote');
  await expect(mascote).toBeVisible();
  await expect(mascote).toHaveAttribute('href', '/crianca');
  await page.locator('#grade-historias a.card[href="/videos/baleia"]').click();
  await expect(mascote).toBeHidden();
});

test('página para professores tem sequências prontas e o formulário com "professor"', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#nav a[href="/professores"]')).toHaveText('Para professores');
  await page.goto('/professores');
  await expect(page).toHaveURL('/professores');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('na sala de aula');
  await expect(page.locator('.sequencia')).toHaveCount(3);
  await expect(page.locator('.sequencia').first().locator('.seq-tempo')).toContainText('9');
  await expect(page.locator('#guia-prof input[value="professor"]')).toBeChecked();
  await expect(page.locator('#barra-guia a')).toHaveAttribute('href', '#guia-prof');
});

test('clicar num card abre o vídeo por cima da página e Esc fecha', async ({ page }) => {
  await page.goto('/');
  await page.locator('#grade-historias a.card[href="/videos/baleia"]').click();
  const dialogo = page.getByRole('dialog');
  await expect(dialogo).toBeVisible();
  await expect(dialogo.getByRole('heading', { name: 'A Baleia no Mar' })).toBeVisible();
  await expect(dialogo.locator('iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/EH-uvdTY2bs/);
  await expect(dialogo.locator('li')).toHaveCount(3);
  await expect(page).toHaveURL('/');
  await page.keyboard.press('Escape');
  await expect(dialogo).toBeHidden();
  await expect(dialogo.locator('iframe')).toHaveCount(0);
});

test('menu sanfona abre no celular', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'só no celular');
  await page.goto('/');
  await expect(page.locator('#nav')).toBeHidden();
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await expect(page.locator('#nav')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute('aria-expanded', 'true');
});

test('cada vídeo tem uma página própria com player e benefícios', async ({ page }) => {
  await page.goto('/videos/baleia');
  await expect(page).toHaveTitle('A Baleia no Mar · Flex Família');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A Baleia no Mar');
  await expect(page.locator('.video-pagina iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/EH-uvdTY2bs/);
  await expect(page.locator('.video-pagina .beneficios li')).toHaveCount(3);
  await expect(page.locator('.video-pagina .outros .card')).toHaveCount(3);
});

test('título com aspas não quebra o atributo do iframe', async ({ page }) => {
  await page.goto('/');
  await page.locator('#grade-adultos .card', { hasText: 'Soltar Quadril' }).click();
  await expect(page.getByRole('dialog').locator('iframe')).toHaveAttribute('title', 'Sequência para "Soltar Quadril"');
});
