import { createApp, onBeforeUnmount, onMounted, ref } from 'vue'
import VueClick from '../src'

// The count on each demo button. Its `key` changes with every hit, so the badge is re-created and its CSS animation
// replays.
const HitCount = {
  props: {
    n: { type: Number, default: 0 },
    label: { type: String, default: '' }
  },
  template: '<output :key="n" :class="{ fired: n > 0 }"><template v-if="label">{{ label }}&nbsp;</template>{{ n }}</output>'
}

interface Attribute {
  name: string
  text: string
}

// Shows the `data-vc-*` attributes of the element in its slot, as they change.
const AttributeList = {
  setup () {
    const root = ref<HTMLElement>()
    const attributes = ref<Attribute[]>([])
    const observer = new MutationObserver(() => { read() })
    const read = () => {
      const el = root.value?.firstElementChild
      attributes.value = Array.from(el?.attributes ?? [])
        .filter(attribute => attribute.name.startsWith('data-vc-'))
        .map(({ name, value }) => ({ name, text: value === '' ? name : `${name}="${value}"` }))
    }
    onMounted(() => {
      const el = root.value?.firstElementChild
      if (el != null) {
        observer.observe(el, { attributes: true })
      }
      read()
    })
    onBeforeUnmount(() => { observer.disconnect() })
    return { root, attributes }
  },
  template: `
    <div ref="root">
      <slot></slot>
      <ul class="attributes">
        <li v-for="attribute in attributes" :key="attribute.name" :class="{ state: attribute.name.startsWith('data-vc-state-') }">
          <code>{{ attribute.text }}</code>
        </li>
      </ul>
    </div>`
}

createApp({
  data: () => ({
    hits: {} as Record<string, number>,
    received: 'nothing yet',
    disabled: true,
    // Bumped by Reset to remount every button, which re-binds the `once` directives.
    round: 0
  }),
  methods: {
    hit (name: string) {
      this.hits[name] = (this.hits[name] ?? 0) + 1
    },
    show (value: unknown) {
      this.received = JSON.stringify(value)
    },
    reset () {
      this.hits = {}
      this.received = 'nothing yet'
      this.round++
    }
  }
})
  .component('hit-count', HitCount)
  .component('attribute-list', AttributeList)
  .use(VueClick)
  .mount('#app')
