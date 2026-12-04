import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import SiteRoot from './SiteRoot'
import { DEFAULT_SLUG, findCard } from './styles/registry'

// Migrate the former query-based language switch to canonical localized paths,
// carrying every other parameter (notably `v`) across.
if (typeof window !== 'undefined') {
  const url = new URL(window.location.href)
  const requestedLang = url.searchParams.get('lang')
  const isZhPath = url.pathname === '/zh/'
  const target =
    requestedLang === 'zh' && !isZhPath
      ? '/zh/'
      : requestedLang === 'en' && isZhPath
        ? '/'
        : null
  if (target) {
    url.pathname = target
    url.searchParams.delete('lang')
    window.location.replace(url.pathname + url.search + url.hash)
  }
}

// Resolve the requested style here rather than in the app so the first render
// already knows which card it is (see the hydration branch below). An unknown
// slug renders the default card, so leaving it in the address would let several
// URLs share one rendering; the default style is canonically parameterless.
// Rewrite the query to match what is actually drawn, keeping other parameters.
const styleParams = new URLSearchParams(window.location.search)
const requestedStyle = findCard(styleParams.get('v')).slug
if (styleParams.has('v')) {
  if (requestedStyle === DEFAULT_SLUG) {
    styleParams.delete('v')
  } else {
    styleParams.set('v', requestedStyle)
  }
  const search = styleParams.toString()
  const canonical = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
  if (canonical !== current) {
    window.history.replaceState(null, '', canonical)
  }
}

const container = document.getElementById('app')!

const tree = (
  <StrictMode>
    <SiteRoot initialStyle={requestedStyle} />
  </StrictMode>
)

// Only the shipping style was prerendered (scripts/render-ssr.mjs), so it is
// the only one with markup to hydrate. A link to another style — or plain
// `vite dev`, which has no prerender at all — takes the container over
// instead, rather than painting the shipping style and swapping a frame later.
if (container.childElementCount > 0 && requestedStyle === DEFAULT_SLUG) {
  hydrateRoot(container, tree)
} else {
  container.replaceChildren()
  createRoot(container).render(tree)
}
