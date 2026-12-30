import { readFileSync } from 'node:fs'
import { transformSync } from 'esbuild'

// The same stylesheet URLs work in Vite and the offline file.
const types = { webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2' }
function asset(_, file, extension) {
  const bytes = readFileSync('src/adventure/' + file)
  return 'url(data:' + types[extension] + ';base64,' + bytes.toString('base64') + ')'
}
export function inlineGameStyles(page) {
  return page.replace(/<link href="\/src\/([\w/-]+)\.css" rel="stylesheet"\s*\/?>/g, (_, name) => {
    const source = readFileSync('src/' + name + '.css', 'utf8')
      // Use the visible height supplied by the loader on older WebViews.
      // Transform CSS before inlining images to leave their bytes untouched.
      .replace(/(\d+(?:\.\d+)?)dvh\b/g, 'calc($1 * var(--game-vh, 1dvh))')
    const { code } = transformSync(source, {
      loader: 'css', minifyWhitespace: true, legalComments: 'inline', charset: 'utf8',
    })
    const css = code.replace(/url\(\.\/adventure\/([\w-]+\.(webp|svg|woff2))\)/g, asset)
    const notice = name === 'adventure' ? '/*\n' + readFileSync('src/adventure/Barlow-OFL.txt', 'utf8') + '\n*/\n' : ''
    return '<style>' + notice + css + '</style>'
  })
}
