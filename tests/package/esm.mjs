// Imports the packed package as an ES module in Node, as a server-rendering app does, and prints what it got for
// package.spec.ts to check. `vue-click` resolves from this folder, so it is always the package, never src.
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import VueClick from 'vue-click'

const app = createSSRApp({ template: '<button v-click="hit">hit</button>', methods: { hit: () => {} } })

console.log(JSON.stringify({
  resolved: import.meta.resolve('vue-click'),
  html: await renderToString(app.use(VueClick))
}))
