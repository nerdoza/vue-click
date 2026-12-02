import { execFileSync } from 'child_process'
import fs from 'fs'
import { createRequire } from 'module'
import path from 'path'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import webpack, { type Stats } from 'webpack'
import { test, expect } from '@playwright/test'

/**
 * Loads the packed package (installed here by `npm run test:package`) the ways an app can besides the bundler that the
 * rest of the suite covers, and checks what an app's production bundle gets. `require` resolves `vue-click` from this
 * folder, so it is always the package, never src.
 */
const require = createRequire(__filename)

interface ScriptGlobals {
  Vue: typeof import('vue')
  VueClick: typeof import('vue-click')
  hits: number
}

test('works from script tags, as in the README\'s CDN example', async ({ page }) => {
  await page.setContent('<div id="app"><button v-click="hit">hit</button></div>')
  await page.addScriptTag({ path: require.resolve('vue/dist/vue.global.prod.js') })
  await page.addScriptTag({ path: require.resolve('vue-click') })
  await page.evaluate(() => {
    const globals = window as unknown as ScriptGlobals
    globals.hits = 0
    globals.Vue.createApp({ methods: { hit: () => { globals.hits++ } } })
      .use(globals.VueClick.default)
      .mount('#app')
  })

  await page.getByRole('button', { name: 'hit' }).click()
  await expect.poll(async () => await page.evaluate(() => (window as unknown as ScriptGlobals).hits)).toBe(1)
})

test('can be required and rendered on the server', async () => {
  const VueClick = (require('vue-click') as typeof import('vue-click')).default
  const app = createSSRApp({ template: '<button v-click="hit">hit</button>', methods: { hit: () => {} } })

  expect(await renderToString(app.use(VueClick))).toBe('<button>hit</button>')
})

test('can be imported as an ES module and rendered on the server', () => {
  const { resolved, html } = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'esm.mjs')], { encoding: 'utf8' }))

  expect(resolved).toMatch(/\/node_modules\/vue-click\/dist\/index\.mjs$/)
  expect(html).toBe('<button>hit</button>')
})

// Through the UMD build's `require('vue')`, an app's bundler takes Vue's CommonJS build, which brings the template
// compiler, on top of the runtime the app's own `import` gets (#82). The ES module build imports that same runtime.
test('bundles into an app without Vue\'s template compiler', async () => {
  const output = test.info().outputPath()
  const stats = await new Promise<Stats | undefined>((resolve, reject) => {
    webpack({
      mode: 'production',
      context: __dirname,
      entry: './app.js',
      output: { path: output, filename: 'app.js' }
    }, (error, result) => error === null ? resolve(result) : reject(error))
  })
  expect(stats?.hasErrors(), stats?.toString('errors-only')).toBe(false)

  const bundle = fs.readFileSync(path.join(output, 'app.js'), 'utf8')
  expect(bundle.includes('[vue-click]'), 'vue-click\'s own warning is in the bundle').toBe(true)
  // Names the minifier leaves in the compiler, as properties (`compilerCore.baseCompile(…)`).
  expect(new Set(bundle.match(/baseCompile|registerRuntimeCompiler/g))).toEqual(new Set())
})
