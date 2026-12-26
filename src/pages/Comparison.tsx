
import { useEffect, useState } from 'react'
import Papa from 'papaparse'

import {
  BarChart3,
  Trophy,
  Target,
  Layers3,
  Search,
  Info,
  CloudSun,
  ListFilter
} from 'lucide-react'

import type { Dataset } from '../forecast-data'

type Group = 'validation' | 'test_a' | 'test_b'
type Metric = 'MAPE_pct' | 'MAE_MWh' | 'RMSE_MWh'
type Scenario = 'all' | 'normal' | 'weather'

type Filters = {
  group: Group
  week: string
  metric: Metric
  scenario: Scenario
}

type Score = {
  group: Group
  week: string
  modelId: string
  MAPE_pct: number
  MAE_MWh: number
  RMSE_MWh: number
  Peak_APE_pct: number
  Valley_APE_pct: number
  Energy_APE_pct: number
}

type CsvRow = Record<string, string>

const groupLabels: Record<Group, string> = {
  validation: 'Validation',
  test_a: 'Test A',
  test_b: 'Test B'
}

const groupDescriptions: Record<Group, string> = {
  validation: 'Tập kiểm định · 26 tuần',
  test_a: 'Trước phong tỏa · 37 tuần',
  test_b: 'Trong giai đoạn phong tỏa · 14 tuần'
}

const metricLabels: Record<Metric, string> = {
  MAPE_pct: 'MAPE',
  MAE_MWh: 'MAE',
  RMSE_MWh: 'RMSE'
}

const initialFilters: Filters = {
  group: 'test_a',
  week: 'all',
  metric: 'MAPE_pct',
  scenario: 'all'
}

const cardClass =
  'bg-white rounded-2xl border border-line shadow-sm'

const selectClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-navy outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

const numberFormat = (value: number, digits = 2) =>
  value.toLocaleString('vi-VN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  })

function dateLabel(date: string) {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}`
}

async function readCSV(file: string) {
  const response = await fetch(
    `${import.meta.env.BASE_URL}data/${file}`
  )

  if (!response.ok) {
    throw new Error(`Không tìm thấy ${file}`)
  }

  const result = Papa.parse<CsvRow>(
    await response.text(),
    {
      header: true,
      skipEmptyLines: 'greedy'
    }
  )

  if (result.errors.length > 0) {
    throw new Error(`Không thể đọc ${file}`)
  }

  return result.data
}

function numeric(row: CsvRow, key: string) {
  const value = row[key]

  if (!value?.trim() || !Number.isFinite(Number(value))) {
    throw new Error(`Dữ liệu không hợp lệ tại cột ${key}`)
  }

  return Number(value)
}

function mapScore(
  row: CsvRow,
  group: Group,
  week = 'all'
): Score {
  return {
    group,
    week,
    modelId: row.model_id,
    MAPE_pct: numeric(row, 'MAPE_pct'),
    MAE_MWh: numeric(row, 'MAE_MWh'),
    RMSE_MWh: numeric(row, 'RMSE_MWh'),
    Peak_APE_pct: numeric(row, 'Peak_APE_pct'),
    Valley_APE_pct: numeric(row, 'Valley_APE_pct'),
    Energy_APE_pct: numeric(row, 'Energy_APE_pct')
  }
}

export default function Comparison({
  data
}: {
  data: Dataset
}) {

  const [draft, setDraft] =
    useState<Filters>(initialFilters)

  const [applied, setApplied] =
    useState<Filters>(initialFilters)

  const [scores, setScores] =
    useState<Score[] | null>(null)

  const [error, setError] =
    useState('')

  useEffect(() => {

    let cancelled = false

    async function loadResults() {

      try {

        const [validation, summary, weekly] =
          await Promise.all([
            readCSV('validation_summary73.csv'),
            readCSV('test_summary75.csv'),
            readCSV('test_weekly75.csv')
          ])

        const result: Score[] = [
          ...validation.map(row =>
            mapScore(row, 'validation')
          ),

          ...summary.map(row =>
            mapScore(row, row.tap as Group)
          ),

          ...weekly.map(row =>
            mapScore(
              row,
              row.tap as Group,
              row.week_start
            )
          )
        ]

        if (!cancelled) {
          setScores(result)
        }

      } catch (err) {

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Không thể tải kết quả'
          )
        }

      }
    }

    loadResults()

    return () => {
      cancelled = true
    }

  }, [])

  function getModel(modelId: string) {
    return data.models.find(
      model => model.id === modelId
    )
  }

  function getModelName(modelId: string) {
    return getModel(modelId)?.name ?? modelId
  }

  const weeks = Array.from(
    new Set(
      (scores ?? [])
        .filter(row =>
          row.group === draft.group &&
          row.week !== 'all'
        )
        .map(row => row.week)
    )
  ).sort()

  const groupRows = (scores ?? []).filter(
    row =>
      row.group === applied.group &&
      row.week === applied.week
  )

  const ranked = groupRows
    .filter(row => {

      const weather =
        getModel(row.modelId)?.perfectWeather

      if (applied.scenario === 'normal') {
        return weather === false
      }

      if (applied.scenario === 'weather') {
        return weather === true
      }

      return true

    })
    .sort((a, b) =>
      a[applied.metric] - b[applied.metric]
    )

  const best = ranked[0]

  const cnd = groupRows.find(
    row => row.modelId === 'cnd'
  )

  const maximum = Math.max(
    1,
    ...ranked.map(row => row[applied.metric])
  )

  const unit =
    applied.metric === 'MAPE_pct'
      ? '%'
      : ' MWh'

  function metricValue(row: Score) {
    return numberFormat(row[applied.metric]) + unit
  }

  function barColor(row: Score, index: number) {

    if (row.modelId === 'cnd') {
      return 'bg-amber-500'
    }

    if (index === 0) {
      return 'bg-emerald-500'
    }

    if (getModel(row.modelId)?.perfectWeather) {
      return 'bg-violet-500'
    }

    return 'bg-blue-500'
  }

  if (error) {
    return (
      <div className="mt-6 rounded-2xl bg-red-50 p-6 text-red-700">
        {error}
      </div>
    )
  }

  if (!scores) {
    return (
      <div className={`${cardClass} mt-6 p-8`}>
        Đang tải kết quả so sánh mô hình...
      </div>
    )
  }

  return (

    <div className="mt-7 space-y-6">

      {/* Banner */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#132b50] via-[#204d94] to-[#147e99] p-7 text-white lg:p-9">

        <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />

        <div className="relative flex items-center justify-between gap-6">

          <div>

            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-200">
              <BarChart3 size={18} />
              Đánh giá thực nghiệm
            </div>

            <h2 className="text-3xl font-bold">
              Hiệu quả các mô hình dự báo
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-100">
              Phân tích sai số của các mô hình học máy,
              phương pháp xây dựng đặc trưng và các
              phương án dự báo tham chiếu CND, Baseline.
            </p>

          </div>

          <div className="hidden shrink-0 rounded-3xl bg-white/10 p-7 md:block">
            <BarChart3 size={65} strokeWidth={1.4} />
          </div>

        </div>

      </section>

      {/* Bộ lọc */}

      <section className={`${cardClass} p-6`}>

        <div className="mb-5 flex items-center gap-3">

          <div className="rounded-xl bg-blue-50 p-3 text-brand">
            <ListFilter size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-navy">
              Thiết lập so sánh
            </h2>

            <p className="mt-1 text-sm text-muted">
              Lựa chọn phạm vi và tiêu chí đánh giá
            </p>
          </div>

        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div>
            <label className="mb-2 block text-sm font-semibold text-navy">
              Tập dữ liệu
            </label>

            <select
              className={selectClass}
              value={draft.group}
              onChange={e =>
                setDraft({
                  ...draft,
                  group: e.target.value as Group,
                  week: 'all'
                })
              }
            >
              <option value="validation">
                Validation - Kiểm định
              </option>

              <option value="test_a">
                Test A - Trước phong tỏa
              </option>

              <option value="test_b">
                Test B - Trong phong tỏa
              </option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-navy">
              Phạm vi đánh giá
            </label>

            <select
              className={selectClass}
              value={draft.week}
              disabled={draft.group === 'validation'}
              onChange={e =>
                setDraft({
                  ...draft,
                  week: e.target.value
                })
              }
            >
              <option value="all">
                Toàn bộ tập dữ liệu
              </option>

              {weeks.map(week => (
                <option key={week} value={week}>
                  Tuần {dateLabel(week)}
                </option>
              ))}

            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-navy">
              Chỉ số so sánh
            </label>

            <select
              className={selectClass}
              value={draft.metric}
              onChange={e =>
                setDraft({
                  ...draft,
                  metric: e.target.value as Metric
                })
              }
            >
              <option value="MAPE_pct">MAPE (%)</option>
              <option value="MAE_MWh">MAE (MWh)</option>
              <option value="RMSE_MWh">RMSE (MWh)</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-navy">
              Kịch bản dự báo
            </label>

            <select
              className={selectClass}
              value={draft.scenario}
              onChange={e =>
                setDraft({
                  ...draft,
                  scenario: e.target.value as Scenario
                })
              }
            >
              <option value="all">
                Tất cả phương án
              </option>

              <option value="normal">
                Không giả định thời tiết hoàn hảo
              </option>

              <option value="weather">
                Giả định thời tiết hoàn hảo
              </option>

            </select>
          </div>

        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">

          <p className="text-sm text-muted">
            Đang hiển thị:
            <span className="ml-2 font-semibold text-navy">
              {groupLabels[applied.group]}
              {' · '}
              {applied.week === 'all'
                ? 'Toàn bộ tập'
                : dateLabel(applied.week)}
              {' · '}
              {metricLabels[applied.metric]}
            </span>
          </p>

          <button
            type="button"
            onClick={() => setApplied({ ...draft })}
            className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700"
          >
            <Search size={18} />
            Xem kết quả
          </button>

        </div>

      </section>

      {/* Các thẻ chỉ số */}

      <section className="grid gap-5 md:grid-cols-3">

        <div className={`${cardClass} p-6`}>

          <div className="flex items-center justify-between">

            <p className="font-medium text-muted">
              {metricLabels[applied.metric]} thấp nhất
            </p>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Trophy size={23} />
            </div>

          </div>

          <h3 className="mt-4 text-3xl font-extrabold text-emerald-600">
            {best ? metricValue(best) : '—'}
          </h3>

          <p className="mt-3 font-semibold text-navy">
            {best
              ? getModelName(best.modelId)
              : 'Không có dữ liệu'}
          </p>

          <p className="mt-2 text-xs leading-5 text-muted">
            Thấp nhất trong các phương án đang hiển thị
          </p>

        </div>

        <div className={`${cardClass} p-6`}>

          <div className="flex items-center justify-between">

            <p className="font-medium text-muted">
              Sai số dự báo CND
            </p>

            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Target size={23} />
            </div>

          </div>

          <h3 className="mt-4 text-3xl font-extrabold text-amber-600">
            {cnd ? metricValue(cnd) : '—'}
          </h3>

          <p className="mt-3 font-semibold text-navy">
            Dự báo tham chiếu
          </p>

          <p className="mt-2 text-xs leading-5 text-muted">
            Trung tâm điều độ quốc gia Panama
          </p>

        </div>

        <div className={`${cardClass} p-6`}>

          <div className="flex items-center justify-between">

            <p className="font-medium text-muted">
              Phương án so sánh
            </p>

            <div className="rounded-xl bg-blue-50 p-3 text-brand">
              <Layers3 size={23} />
            </div>

          </div>

          <h3 className="mt-4 text-3xl font-extrabold text-navy">
            {ranked.length}
          </h3>

          <p className="mt-3 font-semibold text-brand">
            {groupLabels[applied.group]}
          </p>

          <p className="mt-2 text-xs leading-5 text-muted">
            {applied.week === 'all'
              ? groupDescriptions[applied.group]
              : `Tuần ${dateLabel(applied.week)} · 168 giờ`}
          </p>

        </div>

      </section>

      {/* Biểu đồ xếp hạng */}

      <section className={`${cardClass} p-6 lg:p-8`}>

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <h2 className="text-lg font-bold text-navy">
              Xếp hạng theo {metricLabels[applied.metric]}
            </h2>

            <p className="mt-1 text-sm text-muted">
              Sai số càng thấp, kết quả dự báo càng tốt
            </p>

          </div>

          <div className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-brand">
            {groupLabels[applied.group]}
          </div>

        </div>

        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-xs text-muted">

          {[
            ['bg-emerald-500', 'Sai số thấp nhất ngoài màu CND'],
            ['bg-blue-500', 'Không giả định thời tiết hoàn hảo'],
            ['bg-violet-500', 'Giả định thời tiết hoàn hảo'],
            ['bg-amber-500', 'CND']
          ].map(([color, label]) => (

            <span key={label} className="flex items-center gap-2">
              <span className={`h-3 w-3 rounded-sm ${color}`} />
              {label}
            </span>

          ))}

        </div>

        <div className="mt-7 space-y-4">

          {ranked.map((row, index) => (

            <div
              key={row.modelId}
              className="grid items-center gap-3 sm:grid-cols-[30px_240px_1fr_95px]"
            >

              <span className="hidden text-sm font-semibold text-slate-400 sm:block">
                {String(index + 1).padStart(2, '0')}
              </span>

              <span
                title={getModel(row.modelId)?.sourceName}
                className="text-sm font-medium text-navy"
              >
                {getModelName(row.modelId)}
              </span>

              <div className="h-7 overflow-hidden rounded-lg bg-slate-100">

                <div
                  className={`h-full rounded-lg transition-all duration-500 ${barColor(row, index)}`}
                  style={{
                    width: `${row[applied.metric] / maximum * 100}%`
                  }}
                />

              </div>

              <span className="text-right text-sm font-bold text-navy">
                {metricValue(row)}
              </span>

            </div>

          ))}

          {!ranked.length && (
            <p className="py-8 text-center text-muted">
              Không có phương án phù hợp.
            </p>
          )}

        </div>

      </section>

      {/* Bảng kết quả */}

      <section className={cardClass}>

        <div className="border-b border-line p-6">

          <h2 className="text-lg font-bold text-navy">
            Bảng kết quả so sánh chi tiết
          </h2>

          <p className="mt-1 text-sm text-muted">
            Số liệu được lấy trực tiếp từ kết quả thực nghiệm
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[1050px] text-sm">

            <thead className="bg-[#f8fafc] text-xs font-semibold text-muted">

              <tr>
                <th className="p-4 text-center">Hạng</th>
                <th className="p-4 text-left">Mô hình</th>
                <th className="p-4 text-left">Kịch bản</th>
                <th className="p-4 text-right">MAPE (%)</th>
                <th className="p-4 text-right">MAE (MWh)</th>
                <th className="p-4 text-right">RMSE (MWh)</th>
                <th className="p-4 text-right">Peak APE (%)</th>
                <th className="p-4 text-right">Valley APE (%)</th>
                <th className="p-4 text-right">Energy APE (%)</th>
              </tr>

            </thead>

            <tbody>

              {ranked.map((row, index) => (

                <tr
                  key={row.modelId}
                  className={`border-t border-slate-100 transition hover:bg-blue-50/40 ${
                    index === 0
                      ? 'bg-emerald-50/50'
                      : row.modelId === 'cnd'
                        ? 'bg-amber-50/40'
                        : ''
                  }`}
                >

                  <td className="p-4 text-center">

                    <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg font-bold ${
                      index === 0
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}>
                      {index + 1}
                    </span>

                  </td>

                  <td className="p-4 font-semibold text-navy">
                    {getModelName(row.modelId)}
                  </td>

                  <td className="p-4">

                    {getModel(row.modelId)?.perfectWeather ? (

                      <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-1 text-xs text-violet-700">
                        <CloudSun size={14} />
                        Thời tiết hoàn hảo
                      </span>

                    ) : (

                      <span className="rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700">
                        Không giả định
                      </span>

                    )}

                  </td>

                  <td className={`p-4 text-right ${
                    applied.metric === 'MAPE_pct'
                      ? 'font-bold text-brand'
                      : ''
                  }`}>
                    {numberFormat(row.MAPE_pct, 4)}
                  </td>

                  <td className={`p-4 text-right ${
                    applied.metric === 'MAE_MWh'
                      ? 'font-bold text-brand'
                      : ''
                  }`}>
                    {numberFormat(row.MAE_MWh, 4)}
                  </td>

                  <td className={`p-4 text-right ${
                    applied.metric === 'RMSE_MWh'
                      ? 'font-bold text-brand'
                      : ''
                  }`}>
                    {numberFormat(row.RMSE_MWh, 4)}
                  </td>

                  <td className="p-4 text-right">
                    {numberFormat(row.Peak_APE_pct, 4)}
                  </td>

                  <td className="p-4 text-right">
                    {numberFormat(row.Valley_APE_pct, 4)}
                  </td>

                  <td className="p-4 text-right">
                    {numberFormat(row.Energy_APE_pct, 4)}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-5 text-xs text-muted">

          <span>
            Hiển thị {ranked.length} phương án dự báo
          </span>

          <span>
            Nguồn:
            {' '}
            {applied.group === 'validation'
              ? 'validation_summary73.csv'
              : applied.week === 'all'
                ? 'test_summary75.csv'
                : 'test_weekly75.csv'}
          </span>

        </div>

      </section>

      {/* Lưu ý đánh giá */}

      <section className="flex items-start gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">

        <Info
          size={23}
          className="mt-0.5 shrink-0 text-brand"
        />

        <div>

          <h3 className="font-bold text-navy">
            Lưu ý khi đánh giá kết quả
          </h3>

          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted">

            <li>
              Sai số tổng hợp được lấy từ kết quả
              trung bình theo tuần trong notebook.
            </li>

            <li>
              Các phương án sử dụng thời tiết hoàn hảo
              chỉ mang tính đánh giá trong điều kiện
              giả định.
            </li>

            <li>
              Tham số mô hình được lựa chọn trên tập
              Validation. Test A và Test B chỉ dùng
              để đánh giá kết quả cuối cùng.
            </li>

          </ul>

        </div>

      </section>

    </div>

  )
}
