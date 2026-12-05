import type { MAURecord } from '../types'
import {
  getCount,
  getLatest,
  getPeak,
  getVersionAvgMAU,
  getVersionCount,
  getVersionMinRecord,
  getVersionPeakRecord,
} from '../lib/data'
import { fmtMonth, fmtNum } from '../lib/format'
import { useI18n } from '../lib/i18n'

// Historical fixed event dates — keep in sync with MAUChart EVENTS (AGENTS.md
// 统计口径: fixed values allowed as constants, never used for dynamic stats).
const MILESTONES = [
  { date: '2012-08-21', labelKey: 'tCsgoLaunch' },
  { date: '2018-12-06', labelKey: 'tF2p' },
  { date: '2023-03-22', labelKey: 'tCs2Ann' },
  { date: '2023-09-27', labelKey: 'tCs2Launch' },
] as const

export default function InfoSection({ records }: { records: MAURecord[] }) {
  const { t, locale } = useI18n()
  const zh = locale.startsWith('zh')
  const latest = getLatest()
  const peak = getPeak()
  const csgoPeak = getVersionPeakRecord('csgo')
  const cs2Peak = getVersionPeakRecord('cs2')
  const cs2Min = getVersionMinRecord('cs2')
  const csgoAvg = getVersionAvgMAU('csgo')
  const cs2Avg = getVersionAvgMAU('cs2')
  const csgoMonths = getVersionCount('csgo')
  const cs2Months = getVersionCount('cs2')
  const count = getCount()
  const firstRecord = records[0] ?? null
  const first = firstRecord?.date.slice(0, 7) ?? ''
  const last = records[records.length - 1]?.date.slice(0, 7) ?? ''
  const range = first && last ? `${first} → ${last}` : ''

  const fill = (s: string, vars: Record<string, string | number>) =>
    Object.entries(vars).reduce(
      (acc, [k, v]) => acc.split(`{${k}}`).join(String(v)),
      s,
    )

  const latestMonth = latest ? fmtMonth(latest.date, locale) : ''
  const peakMonth = peak ? fmtMonth(peak.date, locale) : ''
  const csgoPeakMonth = csgoPeak ? fmtMonth(csgoPeak.date, locale) : ''
  const cs2PeakMonth = cs2Peak ? fmtMonth(cs2Peak.date, locale) : ''
  const cs2MinMonth = cs2Min ? fmtMonth(cs2Min.date, locale) : ''
  const eraVars = {
    firstMau: firstRecord ? fmtNum(firstRecord.mau) : '—',
    csgoMonths,
    cs2Months,
    csgoAvg: csgoAvg != null ? fmtNum(csgoAvg) : '—',
    cs2Avg: cs2Avg != null ? fmtNum(cs2Avg) : '—',
    csgoPeak: csgoPeak ? fmtNum(csgoPeak.mau) : '—',
    csgoPeakMonth,
    cs2Peak: cs2Peak ? fmtNum(cs2Peak.mau) : '—',
    cs2PeakMonth,
    cs2Min: cs2Min ? fmtNum(cs2Min.mau) : '—',
    cs2MinMonth,
  }

  return (
    <section id="about" className="mx-auto mt-3 max-w-7xl px-4 sm:px-6">
      <div className="rounded-sm bg-steam-card px-5 py-4 shadow-steam ring-1 ring-steam-border/50 sm:px-6">
        <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-steam-text sm:text-base">
          {t('aboutTitle')}
        </h2>

        <h3 className="mt-4 text-sm font-semibold text-steam-blue-bright">
          {t('methodTitle')}
        </h3>
        <div className="mt-1.5 space-y-2 text-sm leading-relaxed text-steam-muted [overflow-wrap:anywhere]">
          <p>{t('methodP1')}</p>
          <p>{t('methodP2')}</p>
          <p>{fill(t('methodP3'), { count, range })}</p>
          <p>
            <a
              href="/data/all.json"
              className="text-steam-blue-bright underline decoration-steam-blue/40 underline-offset-2 transition-colors hover:decoration-steam-blue-bright"
            >
              {t('datasetDownload')}
            </a>
          </p>
        </div>

        <h3 className="mt-5 text-sm font-semibold text-steam-blue-bright">
          {t('mauVsConcurrentTitle')}
        </h3>
        <div className="mt-1.5 space-y-2 text-sm leading-relaxed text-steam-muted [overflow-wrap:anywhere]">
          <p>{t('mauVsConcurrentP1')}</p>
          <p>{t('mauVsConcurrentP2')}</p>
        </div>

        <h3 className="mt-5 text-sm font-semibold text-steam-blue-bright">
          {t('eraCompareTitle')}
        </h3>
        <div className="mt-1.5 space-y-2 text-sm leading-relaxed text-steam-muted [overflow-wrap:anywhere] tabular-nums">
          <p>{fill(t('eraCompareP1'), eraVars)}</p>
          <p>{fill(t('eraCompareP2'), eraVars)}</p>
        </div>

        <h3 className="mt-5 text-sm font-semibold text-steam-blue-bright">
          {t('timelineTitle')}
        </h3>
        <ol className="mt-1.5 space-y-1.5 text-sm text-steam-muted">
          {MILESTONES.map((m) => (
            <li key={m.date} className="flex flex-wrap gap-x-2 tabular-nums">
              <span className="text-steam-blue/80">
                {zh ? m.date.slice(0, 7) : fmtMonth(m.date, 'en-US')}
              </span>
              <span>{t(m.labelKey)}</span>
            </li>
          ))}
          {csgoPeak && (
            <li className="flex flex-wrap gap-x-2 tabular-nums">
              <span className="text-steam-blue/80">{csgoPeakMonth}</span>
              <span>
                {fill(t('tCsgoPeak'), {
                  mau: fmtNum(csgoPeak.mau),
                  month: csgoPeakMonth,
                })}
              </span>
            </li>
          )}
          {peak && (
            <li className="flex flex-wrap gap-x-2 tabular-nums">
              <span className="text-steam-blue/80">{peakMonth}</span>
              <span>
                {fill(t('tAllPeak'), {
                  mau: fmtNum(peak.mau),
                  month: peakMonth,
                })}
              </span>
            </li>
          )}
          {latest && (
            <li className="flex flex-wrap gap-x-2 tabular-nums">
              <span className="text-steam-blue/80">{latestMonth}</span>
              <span>
                {fill(t('tLatest'), {
                  mau: fmtNum(latest.mau),
                  month: latestMonth,
                })}
              </span>
            </li>
          )}
        </ol>

        <h3 className="mt-5 text-sm font-semibold text-steam-blue-bright">
          {t('faqTitle')}
        </h3>
        <div className="mt-1.5 space-y-2">
          {(
            [
              [
                'faq1q',
                'faq1a',
                { date: latestMonth, mau: latest ? fmtNum(latest.mau) : '—' },
              ],
              [
                'faq2q',
                'faq2a',
                {
                  peak: peak ? fmtNum(peak.mau) : '—',
                  peakMonth,
                  csgoPeak: csgoPeak ? fmtNum(csgoPeak.mau) : '—',
                  csgoPeakMonth,
                },
              ],
              ['faq3q', 'faq3a', {}],
              ['faq4q', 'faq4a', {}],
              ['faq5q', 'faq5a', {}],
              ['faq6q', 'faq6a', eraVars],
            ] as const
          ).map(([q, a, vars]) => (
            // Plain block, not <details>: the FAQ is read, not folded away.
            // It also keeps the answers visible rather than behind a closed
            // disclosure, which is what the FAQPage JSON-LD in gen-seo.mjs
            // describes for crawlers.
            <div
              key={q}
              className="rounded-sm bg-steam-elevated px-4 py-3 ring-1 ring-steam-border/50"
            >
              <p className="text-sm font-medium text-steam-text">{t(q)}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-steam-muted [overflow-wrap:anywhere] tabular-nums">
                {fill(t(a), vars as Record<string, string | number>)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
