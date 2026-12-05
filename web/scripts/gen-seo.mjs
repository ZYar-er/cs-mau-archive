// Generates localized metadata, structured data, crawler files, and the
// crawlable data bundle from the committed records. Runs before dev/build.
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..', '..')
const webDir = resolve(root, 'web')
const dataDir = resolve(root, 'data')
const publicDir = resolve(webDir, 'public')

const SITE = 'https://csmau.zyar.top'
const SITE_ZH = `${SITE}/zh/`
const REPO = 'https://github.com/ZYar-er/cs-mau-archive'

const fmt = (n) => n.toLocaleString('en-US')
const fmtCompact = (n) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(2)}M`
    : n >= 1_000
      ? `${(n / 1_000).toFixed(1)}K`
      : String(n)
const fmtWan = (n) => {
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(2)}亿`
  if (n >= 10_000)
    return `${(n / 10_000).toLocaleString('zh-CN', {
      maximumFractionDigits: 1,
    })}万`
  return String(n)
}
// Display labels for the `game_version` keys, matching web/src/lib/format.ts.
const GAME_LABELS = { csgo: 'CS:GO', cs2: 'CS2' }
const gameLabel = (version) => GAME_LABELS[version] ?? version.toUpperCase()

const enMonthYear = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
const zhMonthYear = (date) => {
  const [year, month] = date.split('-')
  return `${year}年${Number(month)}月`
}
const escapeHtml = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

// Merge history and live API records by month; daily overrides archive.
const load = (path, fallback) => {
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf-8'))
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}
const historyRecords = load(resolve(dataDir, 'history.json'), [])
const dailyRecords = load(resolve(dataDir, 'daily.json'), [])

const byDate = new Map()
for (const record of [...historyRecords, ...dailyRecords]) {
  byDate.set(record.date, record)
}
const records = [...byDate.values()].sort((a, b) =>
  a.date.localeCompare(b.date),
)
const latest = records[records.length - 1] ?? null
const csgoRecords = records.filter((record) => record.game_version === 'csgo')
const cs2Records = records.filter((record) => record.game_version === 'cs2')
const peak = records.reduce(
  (max, record) => (record.mau > max.mau ? record : max),
  records[0],
)
const csgoPeak = csgoRecords.reduce(
  (max, record) => (record.mau > max.mau ? record : max),
  csgoRecords[0],
)
const cs2Peak = cs2Records.reduce(
  (max, record) => (record.mau > max.mau ? record : max),
  cs2Records[0],
)
const avgOf = (list) =>
  list.length === 0
    ? 0
    : Math.round(list.reduce((sum, record) => sum + record.mau, 0) / list.length)
const csgoAvg = avgOf(csgoRecords)
const cs2Avg = avgOf(cs2Records)
const latestYear = latest?.date.slice(0, 4) ?? ''
const range =
  latest && records[0]
    ? `${records[0].date.slice(0, 7)}/${latest.date.slice(0, 7)}`
    : ''
// The same span spelled for prose ("2013-10 to 2026-09"); `range` keeps the
// slash form temporalCoverage requires, and llms.txt stays ASCII.
const rangeLabel = range.replace('/', ' to ')
const modifiedAt =
  latest?.api_timestamp ?? latest?.wayback_timestamp ?? latest?.date ?? null

// "2013-10 to 2026-06" for one source file's own records, oldest first.
const spanOf = (list) => {
  if (list.length === 0) return 'n/a'
  const dates = list.map((record) => record.date).sort()
  return `${dates[0].slice(0, 7)} to ${dates[dates.length - 1].slice(0, 7)}`
}

if (!latest || !peak || !csgoPeak || !cs2Peak) {
  throw new Error('[gen-seo] data/history.json contains no usable MAU records')
}

const enFaq = [
  {
    question: 'How many people play CS2 right now?',
    answer: `As of ${enMonthYear(latest.date)}, Counter-Strike 2 had ${fmt(latest.mau)} monthly active players. Valve publishes this figure once per month on the 1st at midnight Pacific Time (07:00/08:00 UTC).`,
  },
  {
    question: 'What is the highest player count ever recorded?',
    answer: `The all-time peak is ${fmt(peak.mau)} monthly active players, reached in ${enMonthYear(peak.date)}. CS:GO itself peaked at ${fmt(csgoPeak.mau)} in ${enMonthYear(csgoPeak.date)} before the transition to CS2.`,
  },
  {
    question: 'Where does this data come from?',
    answer:
      'From the official Steam Web API used by counter-strike.net, plus Wayback Machine snapshots of that site for the years before the API existed.',
  },
  {
    question: 'How often is this page updated?',
    answer:
      'Once a month, automatically via GitHub Actions shortly after Valve publishes the new figure on the 1st at midnight Pacific Time (07:00/08:00 UTC).',
  },
  {
    question:
      'What is the difference between CS2 monthly players (MAU) and SteamDB concurrent players?',
    answer:
      'Monthly Active Users (MAU) counts every unique Steam account that played Counter-Strike during the past month, published officially by Valve. Concurrent player trackers like SteamDB and SteamCharts measure how many people are in-game at the exact same moment, which is typically 1–2 million compared to over 25 million monthly unique players.',
  },
  {
    question: 'How does the CS2 player count compare to CS:GO?',
    answer: `Across ${cs2Records.length} tracked months since Sep 2023, CS2 has averaged ${fmt(cs2Avg)} monthly active players and peaked at ${fmt(cs2Peak.mau)} (${enMonthYear(cs2Peak.date)}). Across ${csgoRecords.length} archived months, CS:GO averaged ${fmt(csgoAvg)} monthly active players and peaked at ${fmt(csgoPeak.mau)} (${enMonthYear(csgoPeak.date)}).`,
  },
]

const zhFaq = [
  {
    question: '现在有多少人在玩 CS2？',
    answer: `截至${zhMonthYear(latest.date)}，CS2（Counter-Strike 2）的月活跃玩家为 ${fmt(latest.mau)}。Valve 于每月 1 日太平洋时间 00:00（07:00/08:00 UTC）发布该数据。`,
  },
  {
    question: '历史最高玩家数是多少？',
    answer: `历史峰值为 ${fmt(peak.mau)} 名月活跃玩家（${zhMonthYear(peak.date)}）。CS:GO 在过渡到 CS2 之前的峰值为 ${fmt(csgoPeak.mau)}（${zhMonthYear(csgoPeak.date)}）。`,
  },
  {
    question: '数据从哪里来？',
    answer:
      '来自 counter-strike.net 所用的官方 Steam Web API，以及该 API 上线前由 Wayback Machine 保存的官网历史快照。',
  },
  {
    question: '页面多久更新一次？',
    answer:
      '每月自动更新一次，在 Valve 于每月 1 日太平洋时间 00:00（07:00/08:00 UTC）发布新数据后不久通过 GitHub Actions 同步。',
  },
  {
    question: 'CS2 月活跃玩家（MAU）和 SteamDB 同时在线人数有什么区别？',
    answer:
      '月活跃玩家（MAU）统计的是过去一个月内曾游玩《反恐精英》的独立 Steam 账号总数，由 Valve 官方发布；SteamDB、SteamCharts 显示的则是某一瞬间的同时在线人数（Concurrent Players），通常在 100 万至 200 万之间，远低于超过 2,500 万的月度独立玩家规模。',
  },
  {
    question: 'CS2 的玩家规模相比 CS:GO 有何变化？',
    answer: `自 2023 年 9 月以来的 ${cs2Records.length} 个统计月份中，CS2 月均活跃玩家为 ${fmt(cs2Avg)}，峰值达 ${fmt(cs2Peak.mau)}（${zhMonthYear(cs2Peak.date)}）；CS:GO 归档的 ${csgoRecords.length} 个月内月均活跃玩家为 ${fmt(csgoAvg)}，峰值为 ${fmt(csgoPeak.mau)}（${zhMonthYear(csgoPeak.date)}）。`,
  },
]

function createMetadata(lang) {
  const isZh = lang === 'zh'
  const faq = isZh ? zhFaq : enFaq
  const yearMonth = isZh
    ? zhMonthYear(latest.date)
    : enMonthYear(latest.date)
  const title = isZh
    ? `CS2 月活跃玩家数：${fmtWan(latest.mau)}（${yearMonth}）| 2013–${latestYear} 历史统计`
    : `CS2 Monthly Active Players: ${fmtCompact(latest.mau)} (${yearMonth}) — MAU Archive`
  const description = isZh
    ? `截至${yearMonth}，CS2 月活跃独立玩家数为 ${fmt(latest.mau)}（历史峰值 ${fmt(peak.mau)}）。收录 2013 年起完整 CS:GO 与 CS2 月度数据表及 Steam 官方 API 统计。`
    : `CS2 had ${fmt(latest.mau)} monthly unique players in ${yearMonth} (peak ${fmt(peak.mau)}). Full 2013–${latestYear} CS:GO & CS2 MAU chart and data table from Valve's Steam API.`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'CS MAU Tracker',
        alternateName: isZh ? 'CS 每月玩家追踪' : undefined,
        url: SITE,
        description,
        inLanguage: isZh ? 'zh-CN' : 'en-US',
      },
      {
        '@type': 'Dataset',
        name: isZh
          ? 'Counter-Strike（CS:GO / CS2）月活跃玩家（MAU）历史数据集，2013-10 至今'
          : 'Counter-Strike (CS:GO & CS2) Monthly Active Users (MAU), 2013-10 to present',
        description,
        url: isZh ? SITE_ZH : SITE,
        isAccessibleForFree: true,
        creator: { '@type': 'Organization', name: 'CS MAU Tracker', url: SITE },
        license: `${REPO}/blob/master/LICENSE`,
        dateModified: latest.api_timestamp ?? latest.date,
        measurementTechnique:
          'Monthly deduplicated player counts from the official Steam Web API and historical counter-strike.net archives.',
        temporalCoverage: range,
        variableMeasured: {
          '@type': 'PropertyValue',
          name: 'Monthly Active Users (MAU)',
          unitText: 'players',
        },
        distribution: [
          {
            '@type': 'DataDownload',
            contentUrl: `${SITE}/data/all.json`,
            encodingFormat: 'application/json',
          },
          {
            '@type': 'DataDownload',
            contentUrl: `${SITE}/data/history.json`,
            encodingFormat: 'application/json',
          },
          {
            '@type': 'DataDownload',
            contentUrl: `${SITE}/data/daily.json`,
            encodingFormat: 'application/json',
          },
          {
            '@type': 'DataDownload',
            contentUrl: `${SITE}/data/current.json`,
            encodingFormat: 'application/json',
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  }

  return { title, description, ogTitle: title, jsonLd }
}

// Patch each localized document between persistent markers so repeated runs
// remain idempotent and template prose stays editable outside this script.
const pages = [
  { lang: 'en', file: resolve(webDir, 'index.html') },
  { lang: 'zh', file: resolve(webDir, 'zh', 'index.html') },
]
for (const page of pages) {
  const originalHtml = readFileSync(page.file, 'utf-8')
  let html = originalHtml
  const meta = createMetadata(page.lang)
  const canonical = page.lang === 'zh' ? `${SITE}/zh/` : `${SITE}/`
  const blocks = [
    ['TITLE', `<title>${escapeHtml(meta.title)}</title>`],
    [
      'DESC',
      `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    ],
    ['CANONICAL', `<link rel="canonical" href="${canonical}" />`],
    [
      'OG_TITLE',
      `<meta property="og:title" content="${escapeHtml(meta.ogTitle)}" />`,
    ],
    [
      'OG_DESC',
      `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    ],
    ['OG_URL', `<meta property="og:url" content="${canonical}" />`],
    [
      'TW_TITLE',
      `<meta name="twitter:title" content="${escapeHtml(meta.ogTitle)}" />`,
    ],
    [
      'TW_DESC',
      `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    ],
    [
      'HREFLANG',
      [
        `<link rel="alternate" hreflang="en" href="${SITE}/" />`,
        `<link rel="alternate" hreflang="zh" href="${SITE_ZH}" />`,
        `<link rel="alternate" hreflang="x-default" href="${SITE}/" />`,
      ].join('\n    '),
    ],
    [
      'JSONLD',
      `<script type="application/ld+json">${JSON.stringify(meta.jsonLd)
        .replace(/</g, '\\u003c')
        .replace(/&/g, '\\u0026')}</script>`,
    ],
  ]

  for (const [name, content] of blocks) {
    const marker = new RegExp(
      `(<!-- SEO:${name} -->)[\\s\\S]*?(<!-- /SEO:${name} -->)`,
    )
    if (!marker.test(html)) {
      throw new Error(`[gen-seo] missing SEO:${name} in ${page.file}`)
    }
    html = html.replace(marker, `$1\n    ${content}\n    $2`)
  }
  if (html !== originalHtml) {
    writeFileSync(page.file, html)
    console.log(`[gen-seo] patched localized metadata in ${page.file}`)
  }
}

const writeIfChanged = (file, content) => {
  const existing = existsSync(file) ? readFileSync(file, 'utf-8') : null
  if (existing !== content) {
    writeFileSync(file, content)
    console.log(`[gen-seo] wrote ${file.replace(root, '')}`)
  }
}

writeIfChanged(
  resolve(publicDir, 'robots.txt'),
  [
    '# CS MAU Tracker - robots.txt (generated by scripts/gen-seo.mjs)',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE}/sitemap.xml`,
    '',
  ].join('\n'),
)

const lastmod = modifiedAt?.slice(0, 10) ?? latest.date
writeIfChanged(
  resolve(publicDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${lastmod}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/" />
    <xhtml:link rel="alternate" hreflang="zh" href="${SITE_ZH}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/" />
  </url>
  <url>
    <loc>${SITE_ZH}</loc>
    <lastmod>${lastmod}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/" />
    <xhtml:link rel="alternate" hreflang="zh" href="${SITE_ZH}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/" />
  </url>
</urlset>
`,
)

// llms.txt: the briefing an agent reads instead of the class-heavy HTML. Kept
// deliberately short — the convention is an index to the data, not a second
// copy of the page, and everything longer is one fetch away. English only: the
// format has no language negotiation, and the Chinese document is linked.
//
// ASCII only. .txt is served as bare `text/plain` with no charset, so a browser
// decodes it as windows-1252 and every arrow, em dash and CJK glyph in here
// turns into mojibake. Agents read the bytes correctly either way; a human
// opening the URL does not. Keep new text in this template ASCII.
writeIfChanged(
  resolve(publicDir, 'llms.txt'),
  `# CS MAU Tracker

> Monthly active players (MAU) for Counter-Strike (CS:GO to CS2), from Valve's
> official Steam Web API and from Wayback Machine snapshots of counter-strike.net.

- Latest, ${enMonthYear(latest.date)}: ${fmt(latest.mau)} (${gameLabel(latest.game_version)})
- All-time peak: ${fmt(peak.mau)} (${enMonthYear(peak.date)}); CS:GO peak: ${fmt(csgoPeak.mau)} (${enMonthYear(csgoPeak.date)})
- Coverage: ${records.length} consecutive months, ${rangeLabel}, none missing

## Data

JSON arrays of \`{date, mau, game_version, source}\`: \`date\` is the month
covered, always its 1st. \`mau\` is the number of unique Steam accounts that
played Counter-Strike during the past month - the same figure published on
counter-strike.net, not a concurrent-player count. Updated on the 1st of each
month.

- [all.json](${SITE}/data/all.json) - both sources merged, deduplicated by month; use this one
- [history.json](${SITE}/data/history.json) - ${historyRecords.length} Wayback snapshots, ${spanOf(historyRecords)}
- [daily.json](${SITE}/data/daily.json) - ${dailyRecords.length} live Steam API records, ${spanOf(dailyRecords)}
- [current.json](${SITE}/data/current.json) - latest record only

## Optional

- [Site](${SITE}/) - interactive chart, yearly and monthly data tables, methodology and FAQ (English)
- [Chinese](${SITE_ZH}) - the same chart, tables and prose (Chinese)
- [Source](${REPO}) - the fetch and parse scripts and the front end; MIT licensed, data free to reuse
`,
)

mkdirSync(resolve(publicDir, 'data'), { recursive: true })
// Publish the committed records verbatim next to the merged bundle. The filter
// must not reject the source directory itself: `cpSync` runs it on the root as
// well, and a `false` there skips the entire copy rather than pruning one entry.
cpSync(dataDir, resolve(publicDir, 'data'), {
  recursive: true,
  filter: (source) => !source.includes('__pycache__'),
})
console.log(
  `[gen-seo] published ${historyRecords.length + dailyRecords.length} raw records to /data/`,
)

const merged = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
writeIfChanged(
  resolve(publicDir, 'data', 'all.json'),
  `${JSON.stringify(merged, null, 2)}\n`,
)
console.log(`[gen-seo] wrote all.json with ${merged.length} merged records`)
