import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'

export type Lang = 'en' | 'zh'

const en = {
  subtitle: 'Counter-Strike Monthly Players',
  githubAria: 'GitHub repository',
  heroTitle: 'CS2 Monthly Players',
  asOf: 'as of {date}',
  mom: 'MoM',
  yoy: 'YoY',
  game: 'Game',
  sourcePrefix: 'source: {source}',
  archive: 'Archive',
  recordsSub: 'records {range}',
  apiUpdated: 'API Updated',
  peak: 'Peak',
  cs2Average: 'CS2 Average',
  cs2AverageSub: 'since {month}',
  csgoPeak: 'CS:GO Peak',
  cs2Peak: 'CS2 Peak',
  all: 'ALL',
  chartTitle: 'Monthly Players History',
  monthsUnit: 'mo',
  cs2Lowest: 'CS2 Lowest',
  average: 'Average',
  cs2Avg: 'CS2 Avg',
  mau: 'Monthly Players',
  mauShort: 'MAU',
  avg6: '6-Month Avg',
  avg6Short: '6M avg',
  eventCsgo: 'CS:GO',
  eventF2p: 'F2P',
  eventCs2Ann: 'CS2 Ann.',
  eventCs2: 'CS2',
  switchToZh: 'Switch to Chinese',
  switchToEn: 'Switch to English',
  switchStyleAria: 'Switch style: {style}',
  noData: 'No data available',
  syncHint: 'Run {cmd} to sync data files.',
  notEnough: 'Not enough data yet',
  chartHint: 'Chart will appear once more data points are collected.',
  dataSource: 'Data via Steam Web API & Wayback Machine · Updated monthly',
  copyright: 'CS MAU Tracker © {year}',
  aboutTitle: 'About This Data',
  methodTitle: 'Methodology',
  methodP1:
    'This tracker records the total monthly unique player count for Counter-Strike. Using Valve\'s official Steam Web API, it logs the number of unique Steam accounts that played Counter-Strike during the past month — the same figure displayed on counter-strike.net.',
  methodP2:
    'Years before that API existed are recovered from historical snapshots of counter-strike.net preserved in the Wayback Machine, then merged with API records and deduplicated by month.',
  methodP3:
    'Valve publishes the figure on the 1st of each month at midnight Pacific Time (07:00 UTC in summer, 08:00 UTC in winter), and this archive refreshes automatically via GitHub Actions. Coverage currently spans {count} consecutive monthly records ({range}).',
  datasetDownload: 'Download full dataset (JSON)',
  timelineTitle: 'Timeline',
  tCsgoLaunch: 'CS:GO launches',
  tF2p: 'CS:GO becomes free-to-play',
  tCs2Ann: 'CS2 is announced',
  tCs2Launch: 'CS2 launches and replaces CS:GO',
  tCsgoPeak: 'CS:GO peak — {mau} players ({month})',
  tAllPeak: 'All-time peak — {mau} players ({month})',
  tLatest: 'Latest record — {mau} players ({month})',
  faqTitle: 'FAQ',
  faq1q: 'How many people play CS2 right now?',
  faq1a:
    'As of {date}, Counter-Strike 2 had {mau} monthly active players. Valve publishes this figure once per month on the 1st at midnight Pacific Time (07:00/08:00 UTC).',
  faq2q: 'What is the highest player count ever recorded?',
  faq2a:
    'The all-time peak is {peak} monthly active players, reached in {peakMonth}. CS:GO itself peaked at {csgoPeak} in {csgoPeakMonth} before the transition to CS2.',
  faq3q: 'Where does this data come from?',
  faq3a:
    'From the official Steam Web API used by counter-strike.net, plus Wayback Machine snapshots of that site for the years before the API existed.',
  faq4q: 'How often is this page updated?',
  faq4a:
    'Once a month, automatically via GitHub Actions shortly after Valve publishes the new figure on the 1st at midnight Pacific Time (07:00/08:00 UTC).',
  faq5q: 'What is the difference between CS2 monthly players (MAU) and SteamDB concurrent players?',
  faq5a:
    'Monthly Active Users (MAU) counts every unique Steam account that played Counter-Strike during the past month, published officially by Valve. Concurrent player trackers like SteamDB and SteamCharts measure how many people are in-game at the exact same moment, which is typically 1–2 million compared to over 25 million monthly unique players.',
  faq6q: 'How does the CS2 player count compare to CS:GO?',
  faq6a:
    'Across {cs2Months} tracked months since Sep 2023, CS2 has averaged {cs2Avg} monthly active players and peaked at {cs2Peak} ({cs2PeakMonth}). Across {csgoMonths} archived months, CS:GO averaged {csgoAvg} monthly active players and peaked at {csgoPeak} ({csgoPeakMonth}).',
  tablesTitle: 'Historical Data Tables',
  yearlyTableTitle: 'Yearly Average & Peak Monthly Players',
  yearlyTableDesc:
    'Annual summary of Valve\'s official Counter-Strike monthly unique player counts ({firstYear}–{lastYear}). The Months column indicates partial years.',
  monthlyTableTitle: 'Complete Monthly Player Count Archive ({count} Months)',
  monthlyTableDesc:
    'Full deduplicated monthly ledger ({range}), newest first, combining live Steam Web API data with recovered Wayback Machine snapshots.',
  colYear: 'Year',
  colMonth: 'Month',
  colVersion: 'Game',
  colAvgMau: 'Avg MAU',
  colPeakMau: 'Peak MAU',
  colMinMau: 'Lowest MAU',
  colMau: 'Monthly Players',
  colMom: 'MoM',
  colYoy: 'YoY',
  colMonths: 'Months',
  colSource: 'Source',
  mauVsConcurrentTitle: 'MAU vs. Concurrent Players (SteamDB / SteamCharts)',
  mauVsConcurrentP1:
    'Third-party trackers such as SteamDB and SteamCharts sample Steam\'s concurrent player count — the number of accounts in-game at a single instant. Because players are spread across global time zones and play in discrete sessions, peak concurrent counts typically sit between 1 million and 2 million.',
  mauVsConcurrentP2:
    'By contrast, this archive records Monthly Active Users (MAU): the official count of unique Steam accounts that played Counter-Strike during the past month, sourced from the same Valve API that powers counter-strike.net. MAU reflects the true size of the active player base rather than momentary server load.',
  eraCompareTitle: 'CS:GO vs. CS2 Era Summary',
  eraCompareP1:
    'Across the archived CS:GO era ({csgoMonths} months, Oct 2013 – Aug 2023), Counter-Strike grew from {firstMau} monthly players to a CS:GO peak of {csgoPeak} in {csgoPeakMonth}. The era averaged {csgoAvg} monthly active players overall, accelerating sharply after going free-to-play in Dec 2018.',
  eraCompareP2:
    'Since Counter-Strike 2 replaced CS:GO in Sep 2023 ({cs2Months} tracked months), monthly active players have averaged {cs2Avg}, ranging from a low of {cs2Min} ({cs2MinMonth}) to an all-time franchise high of {cs2Peak} in {cs2PeakMonth}.',
} as const

export type TKey = keyof typeof en

const zh: Record<TKey, string> = {
  subtitle: '反恐精英每月玩家数',
  githubAria: 'GitHub 仓库',
  heroTitle: 'CS2 每月玩家数',
  asOf: '截至 {date}',
  mom: '环比',
  yoy: '同比',
  game: '游戏版本',
  sourcePrefix: '来源：{source}',
  archive: '存档',
  recordsSub: '记录 {range}',
  apiUpdated: 'API 更新时间',
  peak: '峰值',
  cs2Average: 'CS2 平均值',
  cs2AverageSub: '自 {month} 起',
  csgoPeak: 'CS:GO 峰值',
  cs2Peak: 'CS2 峰值',
  all: 'ALL',
  chartTitle: '每月玩家数历史',
  monthsUnit: '个月',
  cs2Lowest: 'CS2 最低',
  average: '平均值',
  cs2Avg: 'CS2 均值',
  mau: '每月玩家数',
  mauShort: 'MAU',
  avg6: '6 个月均值',
  avg6Short: '6个月均值',
  eventCsgo: 'CS:GO',
  eventF2p: 'F2P',
  eventCs2Ann: 'CS2 公布',
  eventCs2: 'CS2',
  switchToZh: '切换为中文',
  switchToEn: '切换为英文',
  switchStyleAria: '切换风格：{style}',
  noData: '暂无数据',
  syncHint: '运行 {cmd} 同步数据文件。',
  notEnough: '数据不足',
  chartHint: '收集到更多数据后图表将显示。',
  dataSource: '数据来源：Steam Web API 与 Wayback Machine · 每月更新',
  copyright: 'CS MAU Tracker © {year}',
  aboutTitle: '关于数据',
  methodTitle: '数据口径',
  methodP1:
    '本站记录《反恐精英》的月度独立玩家总数。数据取自 Valve 官方 Steam Web API，统计过去一个月内曾游玩《反恐精英》的去重 Steam 账号数，与 counter-strike.net 官网展示的数字一致。',
  methodP2:
    '该 API 上线之前的历史年份，由 Wayback Machine 保存的 counter-strike.net 网页快照恢复，再与 API 记录合并并按月去重。',
  methodP3:
    'Valve 于每月 1 日太平洋时间 00:00（夏令时 07:00 UTC、冬令时 08:00 UTC）发布最新数据，本归档通过 GitHub Actions 自动同步更新，目前已连续收录 {count} 个月的月度记录（{range}）。',
  datasetDownload: '下载完整数据集（JSON）',
  timelineTitle: '时间线',
  tCsgoLaunch: 'CS:GO 发布',
  tF2p: 'CS:GO 转为免费游戏',
  tCs2Ann: 'CS2 公布',
  tCs2Launch: 'CS2 上线并取代 CS:GO',
  tCsgoPeak: 'CS:GO 峰值 — {mau} 名玩家（{month}）',
  tAllPeak: '历史峰值 — {mau} 名玩家（{month}）',
  tLatest: '最新记录 — {mau} 名玩家（{month}）',
  faqTitle: '常见问题',
  faq1q: '现在有多少人在玩 CS2？',
  faq1a:
    '截至 {date}，CS2（Counter-Strike 2）的月活跃玩家为 {mau}。Valve 于每月 1 日太平洋时间 00:00（07:00/08:00 UTC）发布该数据。',
  faq2q: '历史最高玩家数是多少？',
  faq2a:
    '历史峰值为 {peak} 名月活跃玩家（{peakMonth}）。CS:GO 在过渡到 CS2 之前的峰值为 {csgoPeak}（{csgoPeakMonth}）。',
  faq3q: '数据从哪里来？',
  faq3a:
    '来自 counter-strike.net 所用的官方 Steam Web API，以及该 API 上线前由 Wayback Machine 保存的官网历史快照。',
  faq4q: '页面多久更新一次？',
  faq4a:
    '每月自动更新一次，在 Valve 于每月 1 日太平洋时间 00:00（07:00/08:00 UTC）发布新数据后不久通过 GitHub Actions 同步。',
  faq5q: 'CS2 月活跃玩家（MAU）和 SteamDB 同时在线人数有什么区别？',
  faq5a:
    '月活跃玩家（MAU）统计的是过去一个月内曾游玩《反恐精英》的独立 Steam 账号总数，由 Valve 官方发布；SteamDB、SteamCharts 显示的则是某一瞬间的同时在线人数（Concurrent Players），通常在 100 万至 200 万之间，远低于超过 2,500 万的月度独立玩家规模。',
  faq6q: 'CS2 的玩家规模相比 CS:GO 有何变化？',
  faq6a:
    '自 2023-09 以来的 {cs2Months} 个统计月份中，CS2 月均活跃玩家为 {cs2Avg}，峰值达 {cs2Peak}（{cs2PeakMonth}）；CS:GO 归档的 {csgoMonths} 个月内月均活跃玩家为 {csgoAvg}，峰值为 {csgoPeak}（{csgoPeakMonth}）。',
  tablesTitle: '历史统计数据表',
  yearlyTableTitle: '年度月活跃玩家汇总',
  yearlyTableDesc:
    '按自然年汇总 {firstYear}–{lastYear} 年 Valve 官方发布的《反恐精英》月度独立玩家数；「月数」列标明非完整年份的实际收录月数。',
  monthlyTableTitle: '完整月度玩家数归档（共 {count} 个月）',
  monthlyTableDesc:
    '按时间倒序展示 {range} 的全部去重月度记录，合并自 Steam Web API 实时抓取与 Wayback Machine 历史快照。',
  colYear: '年份',
  colMonth: '月份',
  colVersion: '版本',
  colAvgMau: '年均月活',
  colPeakMau: '年度峰值',
  colMinMau: '年度最低',
  colMau: '月活跃玩家',
  colMom: '环比',
  colYoy: '同比',
  colMonths: '月数',
  colSource: '来源',
  mauVsConcurrentTitle: '月活跃玩家（MAU）与同时在线人数的区别',
  mauVsConcurrentP1:
    'SteamDB、SteamCharts 等第三方工具统计的是 Steam 同时在线人数（Concurrent Players），反映某一瞬间正在游戏内的玩家数量。由于全球玩家分布在不同时区且单次游玩时长有限，同时在线峰值通常在 100 万至 200 万之间。',
  mauVsConcurrentP2:
    '本站记录的则是月活跃独立玩家（MAU）：过去一个月内游玩过《反恐精英》的去重 Steam 账号总数，数据源与 counter-strike.net 官网一致。相比瞬时在线峰值，MAU 更能体现全球真实活跃用户规模。',
  eraCompareTitle: 'CS:GO 与 CS2 时代玩家规模对比',
  eraCompareP1:
    '在归档的 CS:GO 时期（共 {csgoMonths} 个月，2013-10 至 2023-08），《反恐精英》从最初的 {firstMau} 名月活跃玩家起步，并于 {csgoPeakMonth} 创下 CS:GO 峰值 {csgoPeak}。整个时期月均活跃玩家为 {csgoAvg}，在 2018-12 转为免费游戏后迎来明显跃升。',
  eraCompareP2:
    '自 2023-09 起 CS2 上线并取代 CS:GO 后（已记录 {cs2Months} 个月），月活跃玩家均值保持在 {cs2Avg}，区间从最低 {cs2Min}（{cs2MinMonth}）攀升至系列历史新高 {cs2Peak}（{cs2PeakMonth}）。',
}

const dictionaries: Record<Lang, Record<TKey, string>> = { en, zh }

export type Translator = (key: TKey) => string

interface I18nContextValue {
  lang: Lang
  /**
   * Switch language in place, without a navigation. Whoever calls this owns
   * the URL: on the shipping pages the localized path is rewritten with
   * `replaceState`, in the lab its own `?lang=` query is. Both go through
   * `styles/useStyleSelection.ts`, which also carries the current style over.
   */
  setLang: (next: Lang) => void
  t: Translator
  locale: string
}

const I18nContext = createContext<I18nContextValue | null>(null)

function getDocumentLang(): Lang {
  return typeof document !== 'undefined' &&
    document.documentElement.lang.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en'
}

interface I18nProviderProps {
  children: ReactNode
  initialLang?: Lang
}

export function I18nProvider({ children, initialLang }: I18nProviderProps) {
  // Each localized document declares its language before hydration. Passing a
  // build-time initialLang keeps SSR and client hydration identical; switching
  // happens after mount, from the header's language control.
  const [lang, setLangState] = useState<Lang>(
    () => initialLang ?? getDocumentLang(),
  )

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    // Keep the document honest for assistive tech and :lang() selectors. On
    // the shipping pages the prerendered value already matches, so this is a
    // no-op until the visitor actually switches.
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en'
  }, [])

  const getTranslation = dictionaries[lang]
  const t: Translator = (key) => getTranslation[key]

  return (
    <I18nContext.Provider
      value={{ lang, setLang, t, locale: lang === 'zh' ? 'zh-CN' : 'en-US' }}
    >
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
