import {
  getCount,
  getMonthlyTableRows,
  getYearlySummaries,
} from '../lib/data'
import {
  fmtGameVersion,
  fmtGrowth,
  fmtMonth,
  fmtNum,
  fmtSource,
} from '../lib/format'
import { useI18n } from '../lib/i18n'

function fill(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.split(`{${k}}`).join(String(v)),
    template,
  )
}

function growthClass(value: string | null): string {
  if (value == null) return 'text-steam-muted'
  return Number(value) >= 0 ? 'text-steam-green' : 'text-steam-red'
}

export default function DataTablesSection() {
  const { t, locale } = useI18n()
  const yearly = getYearlySummaries()
  const monthly = getMonthlyTableRows()
  const count = getCount()

  if (yearly.length === 0 || monthly.length === 0) return null

  const firstYear = yearly[yearly.length - 1].year
  const lastYear = yearly[0].year
  const firstMonth = monthly[monthly.length - 1].date.slice(0, 7)
  const lastMonth = monthly[0].date.slice(0, 7)
  const range = `${firstMonth} → ${lastMonth}`

  return (
    <section
      id="data-tables"
      aria-labelledby="data-tables-heading"
      className="mx-auto mt-3 max-w-7xl px-4 sm:px-6"
    >
      <div className="rounded-sm bg-steam-card px-5 py-4 shadow-steam ring-1 ring-steam-border/50 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="data-tables-heading"
            className="text-sm font-semibold uppercase tracking-[0.2em] text-steam-text sm:text-base"
          >
            {t('tablesTitle')}
          </h2>
          <a
            href="/data/all.json"
            className="text-xs text-steam-blue-bright underline decoration-steam-blue/40 underline-offset-2 transition-colors hover:decoration-steam-blue-bright sm:text-sm"
          >
            {t('datasetDownload')}
          </a>
        </div>

        {/* Yearly summary table */}
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-steam-blue-bright">
            {t('yearlyTableTitle')}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-steam-muted sm:text-sm">
            {fill(t('yearlyTableDesc'), { firstYear, lastYear })}
          </p>
          <div className="mt-2.5 overflow-x-auto rounded-sm ring-1 ring-steam-border/50">
            <table className="w-full border-collapse text-left text-xs tabular-nums sm:text-sm">
              <thead className="bg-steam-elevated text-steam-text">
                <tr className="border-b border-steam-border/50">
                  <th scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">
                    {t('colYear')}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">
                    {t('colVersion')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                    {t('colAvgMau')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                    {t('colPeakMau')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                    {t('colMinMau')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                    {t('colYoy')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                    {t('colMonths')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steam-border/30 bg-steam-card text-steam-muted">
                {yearly.map((row) => (
                  <tr
                    key={row.year}
                    className="transition-colors hover:bg-steam-elevated/60"
                  >
                    <th scope="row" className="px-3 py-2 font-semibold text-steam-text whitespace-nowrap">
                      {row.year}
                    </th>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {row.versions.map(fmtGameVersion).join(' / ')}
                    </td>
                    <td className="px-3 py-2 text-right font-medium text-steam-text whitespace-nowrap">
                      {fmtNum(row.avgMau)}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      <span className="text-steam-text">{fmtNum(row.peakMau)}</span>{' '}
                      <span className="text-[11px] text-steam-muted">
                        ({fmtMonth(`${row.peakMonth}-01`, locale)})
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      {fmtNum(row.minMau)}
                    </td>
                    <td
                      className={`px-3 py-2 text-right font-medium whitespace-nowrap ${growthClass(row.yoyAvgGrowth)}`}
                    >
                      {fmtGrowth(row.yoyAvgGrowth)}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      {row.months}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Complete monthly archive table (all rows rendered in SSR HTML) */}
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-steam-blue-bright">
            {fill(t('monthlyTableTitle'), { count })}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-steam-muted sm:text-sm">
            {fill(t('monthlyTableDesc'), { range })}
          </p>
          <div
            tabIndex={0}
            role="region"
            aria-label={fill(t('monthlyTableTitle'), { count })}
            className="mt-2.5 max-h-[26rem] overflow-auto rounded-sm ring-1 ring-steam-border/50 focus-visible:outline-2 focus-visible:outline-steam-blue-bright"
          >
            <table className="w-full border-collapse text-left text-xs tabular-nums sm:text-sm">
              <thead className="sticky top-0 z-10 bg-steam-elevated text-steam-text">
                <tr className="border-b border-steam-border/50">
                  <th scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">
                    {t('colMonth')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                    {t('colMau')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                    {t('colMom')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">
                    {t('colYoy')}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">
                    {t('colVersion')}
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">
                    {t('colSource')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steam-border/30 bg-steam-card text-steam-muted">
                {monthly.map((row) => (
                  <tr
                    key={row.date}
                    className="transition-colors hover:bg-steam-elevated/60"
                  >
                    <th scope="row" className="px-3 py-1.5 font-medium text-steam-text whitespace-nowrap">
                      {fmtMonth(row.date, locale)}
                    </th>
                    <td className="px-3 py-1.5 text-right font-medium text-steam-text whitespace-nowrap">
                      {fmtNum(row.mau)}
                    </td>
                    <td
                      className={`px-3 py-1.5 text-right font-medium whitespace-nowrap ${growthClass(row.momGrowth)}`}
                    >
                      {fmtGrowth(row.momGrowth)}
                    </td>
                    <td
                      className={`px-3 py-1.5 text-right font-medium whitespace-nowrap ${growthClass(row.yoyGrowth)}`}
                    >
                      {fmtGrowth(row.yoyGrowth)}
                    </td>
                    <td className="px-3 py-1.5 whitespace-nowrap">
                      {fmtGameVersion(row.game_version)}
                    </td>
                    <td className="px-3 py-1.5 whitespace-nowrap">
                      {fmtSource(row.source)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
