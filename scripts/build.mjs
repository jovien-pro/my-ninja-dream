import { inlineGameStyles } from './inlineGameStyles.mjs'
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
const license = readFileSync(new URL('../LICENSE', import.meta.resolve('three')), 'utf8')
const captureCredits = ['credits.txt','HOLD-LICENSE.txt','PARC-LICENSE.txt','HHTOOLS-LICENSE.txt']
  .map(file => readFileSync(new URL('../capture/'+file, import.meta.url), 'utf8')).join('\n')
async function bundle(entry, template, target) {
  const js = (
    await build({
      entryPoints: ['src/' + entry + '.js'],
      bundle: true,
      target: 'es2020',
      format: 'iife',
      minify: true,
      write: false,
      legalComments: 'inline',
    })
  ).outputFiles[0].text
  const page = inlineGameStyles(readFileSync(template, 'utf8'))
    .replace(
      '<script type="module" src="/src/' + entry + '.js"></script>',
      // The page decides when the game starts: see depart in index.html.
      () => '<script>' + (entry === 'game' ? 'depart.run(() => {' : '') +
        js.replace(/<\/script/gi, '<\\/script') + (entry === 'game' ? '\n})' : '') + '</script>',
    )
  writeFileSync(
    target,
    page.replace('</html>', () => '</html>\n<!--\n' + captureCredits + '\n' + license + '\n-->'),
  )
}
await bundle('game', 'index.html', 'Konoha.html')
await bundle('silhouettes', 'src/silhouettes.template.html', 'Silhouettes.html')

// Shortcuts to the same game are also used by the static web export.
const shortcuts = [
  ['Aventure', 'aventure', 'La cloche des absents', 'Entrer à l’Académie'],
  ['Bataille', 'bataille', 'Bataille de la grande porte', 'Défendre la grande porte'],
  ['Entrainement', 'entrainement', 'Entraînement', 'Essayer le duel contre Kôri sans sauvegarder'],
  ['Interieurs', 'visite=ichiraku', 'Chez Ichiraku', 'Entrer chez Ichiraku'],
  ['Manette', 'entrainement&amp;manette', 'Manette simplifiée', 'Essayer la manette simplifiée contre Kôri'],
  ['Sabres', 'sabres', 'Entraînement au sabre', 'Entraînement au sabre'],
  ['Ultime', 'ultime', 'Essayer les ultimes', 'Essayer les ultimes'],
]
for (const [name, hash, title, text] of shortcuts) {
  writeFileSync(name + '.html', `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="refresh" content="0;url=Konoha.html#${hash}">
    <title>My Ninja Dream · ${title}</title>
    <style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:${name === 'Interieurs' ? '#201e29' : '#122e32'}}a{font:24px Georgia,serif;color:#fff4d8}</style>
  </head>
  <body><a href="Konoha.html#${hash}">${text}</a></body>
</html>
`)
}
