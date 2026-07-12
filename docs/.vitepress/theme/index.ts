import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import VersionTimeline from './VersionTimeline.vue'
import ArchTable from './ArchTable.vue'
import OverviewTable from './OverviewTable.vue'
import LangToggle from './LangToggle.vue'
import ArchitectureDiagram from './ArchitectureDiagram.vue'
import EvolutionMap from './EvolutionMap.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  // Inject the zh/en language toggle into the nav bar, after the built-in
  // nav links (the data-driven tables/timeline read the shared `lang` state).
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => h(LangToggle),
    })
  },
  enhanceApp({ app }) {
    app.component('VersionTimeline', VersionTimeline)
    app.component('ArchTable', ArchTable)
    app.component('OverviewTable', OverviewTable)
    app.component('ArchitectureDiagram', ArchitectureDiagram)
    app.component('EvolutionMap', EvolutionMap)
  },
} satisfies Theme
