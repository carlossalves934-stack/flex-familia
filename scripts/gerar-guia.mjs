// Gera public/guia-flex-familia.pdf a partir de scripts/guia.html com o Edge (ou Chrome) sem janela.
// Uso: npm run guia   (defina NAVEGADOR=caminho/do/navegador se não for encontrado)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const raiz = resolve(import.meta.dirname, '..');
const mascote = readFileSync(join(raiz, 'src/lib/mascote.ts'), 'utf8').match(/export const MASCOTE = `([\s\S]*?)`;/)[1];
const html = readFileSync(join(raiz, 'scripts/guia.html'), 'utf8').replaceAll('{{MASCOTE}}', mascote);

const pasta = mkdtempSync(join(tmpdir(), 'guia-'));
const arquivo = join(pasta, 'guia.html');
writeFileSync(arquivo, html);

const candidatos = [
  process.env.NAVEGADOR,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const navegador = candidatos.find(c => existsSync(c));
if (!navegador) throw new Error('Navegador não encontrado. Defina NAVEGADOR=caminho/do/edge-ou-chrome.');

mkdirSync(join(raiz, 'public'), { recursive: true });
const saida = join(raiz, 'public/guia-flex-familia.pdf');
execFileSync(navegador, [
  '--headless', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=8000',
  `--user-data-dir=${join(pasta, 'perfil')}`, `--print-to-pdf=${saida}`, pathToFileURL(arquivo).href,
], { stdio: 'inherit' });
if (!existsSync(saida)) throw new Error('O navegador não gerou o PDF.');
console.log(`Guia gerado em ${saida}`);
