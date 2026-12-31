// يجمع التطبيق ومشغّل TalktoFit (TypeScript) في ملف واحد، وينسخ الملفات الثابتة إلى _site للنشر.
import { build } from 'esbuild'
import { cp, mkdir, rm } from 'node:fs/promises'

await rm('_site', { recursive: true, force: true })
await mkdir('_site/dist', { recursive: true })
await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  outfile: '_site/dist/app.js',
})
for (const f of ['index.html', 'styles.css', 'manifest.webmanifest', 'icon.svg']) {
  await cp(f, `_site/${f}`)
}
console.log('تم البناء في _site')
