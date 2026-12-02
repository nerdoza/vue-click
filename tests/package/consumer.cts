// See consumer.mts. A CommonJS module, this one gets the `require` side's types, the UMD build's.
import { createApp, type GlobalDirectives } from 'vue'
import VueClick, { ClickDirective, type ClickHandler } from 'vue-click'

createApp({}).use(VueClick).directive('click', ClickDirective)

export const handler: ClickHandler = (argument) => argument
export const registered: GlobalDirectives['vClick'] = ClickDirective
