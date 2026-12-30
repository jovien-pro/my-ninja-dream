// Run npm run build:web from the repository root.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const project = fileURLToPath(new URL('../', import.meta.url))
const output = resolve(process.argv.slice(2).find(arg => !arg.startsWith('--')) || project)
mkdirSync(output, { recursive: true })
const archive = join(output, 'My-Ninja-Dream-Web.zip')
const work = mkdtempSync(join(output, '.konoha-web-'))
const files = []
function add(name, data) {
  if (Buffer.byteLength(data) > 25 * 1024 * 1024 || files.length >= 1000)
    throw new Error('Limite d’envoi de Cloudflare Pages atteinte pour ' + name)
  writeFileSync(join(work, name), data, { flag: 'wx' })
  files.push(name)
}

try {
  for (const file of ['credits.txt','HOLD-LICENSE.txt','PARC-LICENSE.txt','HHTOOLS-LICENSE.txt'])
    add(file, readFileSync(join(project,'capture',file)))
  const game = readFileSync(join(project, 'Konoha.html'), 'utf8')
  const dojo = readFileSync(join(project, 'Silhouettes.html'), 'utf8')
  mkdirSync(join(work, 'portraits'))
  const seen = new Set()
  // Les balises du carnet utilisent déjà loading="lazy". Garder les WebP d'origine.
  const art = new Set()
  const styledGame = game.replace(/url\(data:image\/webp;base64,([A-Za-z0-9+/=]+)\)/g, (_, data) => {
    const bytes = Buffer.from(data, 'base64')
    const name = 'aventure-' + createHash('sha256').update(bytes).digest('hex').slice(0, 20) + '.webp'
    if (!art.has(name)) add(name, bytes)
    art.add(name)
    return 'url(' + name + ')'
  })
  const index = styledGame.replace(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g, (_, base64) => {
    const bytes = Buffer.from(base64, 'base64')
    if (bytes.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Fichier WebP incorrect')
    const name = 'portraits/' + createHash('sha256').update(bytes).digest('hex').slice(0, 20) + '.webp'
    if (!seen.has(name)) add(name, bytes)
    seen.add(name)
    return name
  }).replace('href="Silhouettes.html"', 'href="silhouettes.html"')
  const silhouettes = dojo.replaceAll('Konoha.html', './')
  if (!seen.size || !index.includes('href="silhouettes.html"') ||
      !silhouettes.includes('./#jouer='))
    throw new Error('Vérifier la structure des fichiers HTML avant de préparer la version web.')
  add('index.html', index)
  add('silhouettes.html', silhouettes)
  for (const name of ['Aventure', 'Interieurs', 'Bataille', 'Ultime', 'Sabres', 'Entrainement', 'Manette']) {
    const launcher = readFileSync(join(project, name + '.html'), 'utf8')
    add(name.toLowerCase() + '.html', launcher.replaceAll('Konoha.html#', 'index.html#'))
  }
  const tempZip = join(work, 'web.zip')
  execFileSync('zip', ['-q', '-X', '-9', tempZip, ...files], { cwd: work })
  execFileSync('unzip', ['-tq', tempZip])
  renameSync(tempZip, archive)
  console.log(archive, {
    files: files.length, portraits: seen.size, illustrations: art.size, zipBytes: statSync(archive).size,
    htmlBytes: Buffer.byteLength(index), gzipBytes: gzipSync(index, { level: 9 }).length,
    originalBytes: Buffer.byteLength(game), originalGzipBytes: gzipSync(game, { level: 9 }).length,
  })
} finally {
  rmSync(work, { recursive: true, force: true })
}
