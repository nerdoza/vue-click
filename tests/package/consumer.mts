// `npm run test:package` type-checks this and consumer.cts against the packed package as Node resolves it
// (tests/package/tsconfig.nodenext.json). An ES module, this one gets the `import` condition's types, which have to
// describe the ES module build: the default import is the plugin itself.
import { createApp, type GlobalDirectives } from 'vue'
import VueClick, { ClickDirective, type ClickHandler } from 'vue-click'

createApp({}).use(VueClick).directive('click', ClickDirective)

export const handler: ClickHandler = (argument) => argument
export const registered: GlobalDirectives['vClick'] = ClickDirective
