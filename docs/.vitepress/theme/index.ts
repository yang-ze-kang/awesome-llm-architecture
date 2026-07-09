import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import VersionTimeline from './VersionTimeline.vue'
import ArchTable from './ArchTable.vue'
import OverviewTable from './OverviewTable.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('VersionTimeline', VersionTimeline)
    app.component('ArchTable', ArchTable)
    app.component('OverviewTable', OverviewTable)
  },
} satisfies Theme
