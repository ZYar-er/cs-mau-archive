export interface MAURecord {
  date: string
  mau: number
  game_version: string
  source: string
  api_timestamp?: string
  wayback_timestamp?: string
}

export interface YearlySummary {
  year: number
  months: number
  avgMau: number
  peakMau: number
  peakMonth: string
  minMau: number
  yoyAvgGrowth: string | null
  versions: string[]
}

export interface MonthlyTableRow {
  date: string
  mau: number
  game_version: string
  source: string
  momGrowth: string | null
  yoyGrowth: string | null
}
