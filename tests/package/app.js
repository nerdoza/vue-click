// A minimal app, which package.spec.ts bundles for production the way an app's build bundles vue-click.
import { createApp } from 'vue'
import VueClick from 'vue-click'

createApp({}).use(VueClick).mount('#app')
