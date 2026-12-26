
import { useEffect, useState } from 'react'
import Papa from 'papaparse'

import {
  AlertTriangle,
  Bell,
  Clock,
  Target,
  ShieldCheck,
  Search,
  Info,
  Activity,
  CheckCircle2
} from 'lucide-react'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts'

import type {
  Dataset,
  TestSet
} from '../forecast-data'

const THRESHOLD = 1451.8174

type Classification = {
  model: string
  accuracy: number
  precision: number
  recall: number
  f1: number
  balanced: number
}

type Filters = {
  test: TestSet
  week: string
  model: string
}

type CsvRow = Record<string, string>

const cardClass =
  'rounded-2xl border border-line bg-white shadow-sm'

const selectClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-navy outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

function formatNumber(value: number, digits = 2) {
  return value.toLocaleString('vi-VN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  })
}

function formatDate(value: string) {

  const date = `${value.slice(8, 10)}/${value.slice(5, 7)}/${value.slice(0, 4)}`

  return value.length >= 16
    ? `${date} ${value.slice(11, 16)}`
    : date

}

function readNumber(row: CsvRow, key: string) {

  const value = row[key]

  if (!value?.trim() || !Number.isFinite(Number(value))) {
    throw new Error(`Dữ liệu không hợp lệ: ${key}`)
  }

  return Number(value)

}

export default function PeakAlert({
  data
}: {
  data: Dataset
}) {

  const [classification, setClassification] =
    useState<Classification[] | null>(null)

  const [error, setError] = useState('')

  function getWeeks(test: TestSet) {

    return Array.from(
      new Set(
        data.rows
          .filter(row => row.test === test)
          .map(row => row.week)
      )
    ).sort()

  }

  const initialFilters: Filters = {
    test: 'test_a',
    model: 'mlp__base12',
    week: getWeeks('test_a')[0] ?? ''
  }

  const [draft, setDraft] =
    useState<Filters>(initialFilters)

  const [applied, setApplied] =
    useState<Filters>(initialFilters)

  const [onlyWarnings, setOnlyWarnings] =
    useState(true)

  useEffect(() => {

    let cancelled = false

    async function loadClassification() {

      try {

        const response = await fetch(
          `${import.meta.env.BASE_URL}data/classification_comparison72.csv`
        )

        if (!response.ok) {
          throw new Error(
            'Không tìm thấy classification_comparison72.csv'
          )
        }

        const result = Papa.parse<CsvRow>(
          await response.text(),
          {
            header: true,
            skipEmptyLines: 'greedy'
          }
        )

        if (result.errors.length > 0) {
          throw new Error('Lỗi đọc dữ liệu phân loại')
        }

        const values = result.data.map(row => ({
          model: row.mo_hinh_2D,
          accuracy: readNumber(row, 'Accuracy_pct'),
          precision: readNumber(row, 'Precision_pct'),
          recall: readNumber(row, 'Recall_pct'),
          f1: readNumber(row, 'F1_pct'),
          balanced: readNumber(row, 'Balanced_accuracy_pct')
        }))

        if (!cancelled) {
          setClassification(values)
        }

      } catch (err) {

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Không thể đọc kết quả phân loại'
          )
        }

      }

    }

    loadClassification()

    return () => {
      cancelled = true
    }

  }, [])

  const ranked = [...(classification ?? [])]
    .sort((a, b) => b.f1 - a.f1)

  const best = ranked[0]

  const selectedModel = data.models.find(
    model => model.id === applied.model
  )

  const weekRows = data.rows
    .filter(row =>
      row.test === applied.test &&
      row.week === applied.week
    )
    .sort((a, b) =>
      a.datetime.localeCompare(b.datetime)
    )

  const hourlyRows = weekRows
    .filter(row =>
      Number.isFinite(row.actual) &&
      Number.isFinite(row.predictions[applied.model])
    )
    .map(row => {

      const predicted =
        row.predictions[applied.model]

      return {
        datetime: row.datetime,
        label: formatDate(row.datetime),
        actual: row.actual,
        predicted,
        actualPeak: row.actual > THRESHOLD,
        predictedPeak: predicted > THRESHOLD
      }

    })

  const validWeek = hourlyRows.length === 168

  const actualCount = hourlyRows.filter(
    row => row.actualPeak
  ).length

  const predictedCount = hourlyRows.filter(
    row => row.predictedPeak
  ).length

  const correctCount = hourlyRows.filter(
    row => row.actualPeak && row.predictedPeak
  ).length

  const missedCount = hourlyRows.filter(
    row => row.actualPeak && !row.predictedPeak
  ).length

  const falseCount = hourlyRows.filter(
    row => !row.actualPeak && row.predictedPeak
  ).length

  const displayRows = onlyWarnings
    ? hourlyRows.filter(
        row => row.actualPeak || row.predictedPeak
      )
    : hourlyRows

  return (

    <div className="mt-7 space-y-6">

      {/* Banner */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#132b50] via-[#204d94] to-[#147e99] p-7 text-white lg:p-9">

        <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />

        <div className="relative flex items-center justify-between gap-5">

          <div>

            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-200">
              <Bell size={18} />
              Nhận diện phụ tải cao điểm
            </div>

            <h2 className="text-3xl font-bold">
              Theo dõi và cảnh báo phụ tải điện
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-100">
              Phân tích các giờ có phụ tải vượt ngưỡng
              cao điểm và đánh giá khả năng nhận diện
              của các mô hình học máy.
            </p>

          </div>

          <div className="hidden shrink-0 rounded-3xl bg-white/10 p-7 md:block">
            <Bell size={65} strokeWidth={1.4} />
          </div>

        </div>

      </section>

      {/* Tổng quan bài toán phân loại */}

      <section className="grid gap-5 md:grid-cols-3">

        <div className={`${cardClass} p-6`}>

          <div className="flex items-center justify-between">

            <p className="font-medium text-muted">
              Ngưỡng cao điểm P90
            </p>

            <div className="rounded-xl bg-blue-50 p-3 text-brand">
              <Target size={23} />
            </div>

          </div>

          <h3 className="mt-4 text-3xl font-extrabold text-navy">
            {formatNumber(THRESHOLD, 4)}
          </h3>

          <p className="mt-2 font-medium text-brand">
            MWh
          </p>

          <p className="mt-3 text-xs leading-5 text-muted">
            Phân vị 90% của phụ tải tập huấn luyện hợp lệ
          </p>

        </div>

        <div className={`${cardClass} p-6`}>

          <div className="flex items-center justify-between">

            <p className="font-medium text-muted">
              Số giờ cao điểm Validation
            </p>

            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock size={23} />
            </div>

          </div>

          <h3 className="mt-4 text-3xl font-extrabold text-amber-600">
            764
            <span className="ml-2 text-lg text-slate-400">
              / 4.368
            </span>
          </h3>

          <p className="mt-3 font-semibold text-navy">
            17,49% số mẫu
          </p>

          <p className="mt-2 text-xs text-muted">
            Số liệu từ bước 36 của notebook
          </p>

        </div>

        <div className={`${cardClass} p-6`}>

          <div className="flex items-center justify-between">

            <p className="font-medium text-muted">
              F1 cao nhất trong thí nghiệm 2D
            </p>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <ShieldCheck size={23} />
            </div>

          </div>

          <h3 className="mt-4 text-3xl font-extrabold text-emerald-600">
            {best ? `${formatNumber(best.f1)}%` : '—'}
          </h3>

          <p className="mt-3 font-semibold text-navy">
            {best?.model ?? 'Đang tải dữ liệu'}
          </p>

          <p className="mt-2 text-xs text-muted">
            Kết quả trên tập kiểm định
          </p>

        </div>

      </section>

      {/* Đánh giá phân loại */}

      <section className={`${cardClass} p-6`}>

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-blue-50 p-3 text-brand">
            <Activity size={23} />
          </div>

          <div>

            <h2 className="text-lg font-bold text-navy">
              Đánh giá các mô hình phân loại
            </h2>

            <p className="mt-1 text-sm text-muted">
              Validation · So sánh trên cùng hai đặc trưng
            </p>

          </div>

        </div>

        {error ? (

          <div className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">
            {error}
          </div>

        ) : !classification ? (

          <p className="mt-5 text-muted">
            Đang tải kết quả phân loại...
          </p>

        ) : (

          <>

            <div className="mt-7 grid gap-4 md:grid-cols-2">

              {ranked.map((row, index) => (

                <div
                  key={row.model}
                  className={`rounded-2xl border p-5 ${
                    index === 0
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-line bg-[#f8fafc]'
                  }`}
                >

                  <div className="flex items-center justify-between gap-3">

                    <h3 className="font-bold text-navy">
                      {row.model}
                    </h3>

                    {index === 0 && (

                      <span className="rounded-lg bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">
                        F1 cao nhất
                      </span>

                    )}

                  </div>

                  <div className="mt-5 flex items-end justify-between">

                    <span className="text-sm text-muted">
                      F1-score
                    </span>

                    <span className={`text-2xl font-bold ${
                      index === 0
                        ? 'text-emerald-600'
                        : 'text-brand'
                    }`}>
                      {formatNumber(row.f1)}%
                    </span>

                  </div>

                  <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">

                    <div
                      className={`h-full rounded-full ${
                        index === 0
                          ? 'bg-emerald-500'
                          : 'bg-blue-500'
                      }`}
                      style={{
                        width: `${row.f1}%`
                      }}
                    />

                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-200 pt-4">

                    <div>
                      <p className="text-xs text-muted">Accuracy</p>
                      <p className="mt-1 font-bold text-navy">
                        {formatNumber(row.accuracy)}%
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted">Precision</p>
                      <p className="mt-1 font-bold text-navy">
                        {formatNumber(row.precision)}%
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted">Recall</p>
                      <p className="mt-1 font-bold text-navy">
                        {formatNumber(row.recall)}%
                      </p>
                    </div>

                  </div>

                </div>

              ))}

            </div>

            <div className="mt-6 overflow-x-auto">

              <table className="w-full min-w-[750px] text-sm">

                <thead className="bg-slate-50 text-xs text-muted">
                  <tr>
                    <th className="p-4 text-left">Mô hình</th>
                    <th className="p-4 text-right">Accuracy (%)</th>
                    <th className="p-4 text-right">Precision (%)</th>
                    <th className="p-4 text-right">Recall (%)</th>
                    <th className="p-4 text-right">F1 (%)</th>
                    <th className="p-4 text-right">Balanced Accuracy (%)</th>
                  </tr>
                </thead>

                <tbody>

                  {ranked.map((row, index) => (

                    <tr
                      key={row.model}
                      className={`border-t border-slate-100 ${
                        index === 0
                          ? 'bg-emerald-50/50'
                          : ''
                      }`}
                    >

                      <td className="p-4 font-semibold text-navy">
                        {row.model}
                      </td>

                      <td className="p-4 text-right">
                        {formatNumber(row.accuracy, 4)}
                      </td>

                      <td className="p-4 text-right">
                        {formatNumber(row.precision, 4)}
                      </td>

                      <td className="p-4 text-right">
                        {formatNumber(row.recall, 4)}
                      </td>

                      <td className="p-4 text-right font-bold text-brand">
                        {formatNumber(row.f1, 4)}
                      </td>

                      <td className="p-4 text-right">
                        {formatNumber(row.balanced, 4)}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            <p className="mt-4 text-xs text-muted">
              Nguồn: classification_comparison72.csv
            </p>

          </>

        )}

      </section>

      {/* Theo dõi cảnh báo từng tuần */}

      <section className={`${cardClass} p-6`}>

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <AlertTriangle size={23} />
          </div>

          <div>

            <h2 className="text-lg font-bold text-navy">
              Theo dõi cảnh báo theo tuần
            </h2>

            <p className="mt-1 text-sm text-muted">
              Đối chiếu phụ tải dự báo và ngưỡng cao điểm
            </p>

          </div>

        </div>

        <div className="grid gap-4 md:grid-cols-3">

          <div>

            <label className="mb-2 block text-sm font-semibold text-navy">
              Tập kiểm tra
            </label>

            <select
              className={selectClass}
              value={draft.test}
              onChange={e => {

                const test = e.target.value as TestSet

                setDraft({
                  ...draft,
                  test,
                  week: getWeeks(test)[0] ?? ''
                })

              }}
            >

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
              Mô hình dự báo
            </label>

            <select
              className={selectClass}
              value={draft.model}
              onChange={e =>
                setDraft({
                  ...draft,
                  model: e.target.value
                })
              }
            >

              {data.models.map(model => (

                <option
                  key={model.id}
                  value={model.id}
                >
                  {model.name}
                </option>

              ))}

            </select>

          </div>

          <div>

            <label className="mb-2 block text-sm font-semibold text-navy">
              Tuần dự báo
            </label>

            <select
              className={selectClass}
              value={draft.week}
              onChange={e =>
                setDraft({
                  ...draft,
                  week: e.target.value
                })
              }
            >

              {getWeeks(draft.test).map(week => (

                <option key={week} value={week}>
                  {formatDate(week)}
                </option>

              ))}

            </select>

          </div>

        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">

          <div className="text-sm text-muted">

            Đang hiển thị:

            <span className="ml-2 font-semibold text-navy">
              {selectedModel?.name}
              {' · '}
              {formatDate(applied.week)}
            </span>

          </div>

          <button
            type="button"
            onClick={() => setApplied({ ...draft })}
            className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700"
          >
            <Search size={18} />
            Xem kết quả
          </button>

        </div>

        {selectedModel?.perfectWeather && (

          <div className="mt-4 rounded-xl border border-violet-100 bg-violet-50 p-4 text-sm text-violet-700">
            Phương án đang chọn sử dụng giả định thời tiết
            hoàn hảo. Kết quả chỉ mang tính đánh giá
            thực nghiệm trong điều kiện giả định.
          </div>

        )}

      </section>

      {!validWeek ? (

        <div className="rounded-2xl bg-red-50 p-6 text-red-700">
          Dữ liệu tuần không đủ 168 giờ hợp lệ.
        </div>

      ) : (

        <>

          {/* Chỉ số cảnh báo */}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

            {[
              {
                title: 'Cao điểm thực tế',
                value: actualCount,
                color: 'text-navy',
                background: 'bg-slate-100',
                icon: Activity
              },
              {
                title: 'Cảnh báo dự báo',
                value: predictedCount,
                color: 'text-amber-600',
                background: 'bg-amber-50',
                icon: Bell
              },
              {
                title: 'Cảnh báo đúng',
                value: correctCount,
                color: 'text-emerald-600',
                background: 'bg-emerald-50',
                icon: CheckCircle2
              },
              {
                title: 'Bỏ sót cao điểm',
                value: missedCount,
                color: 'text-red-600',
                background: 'bg-red-50',
                icon: AlertTriangle
              },
              {
                title: 'Cảnh báo nhầm',
                value: falseCount,
                color: 'text-orange-600',
                background: 'bg-orange-50',
                icon: Target
              }
            ].map(item => {

              const Icon = item.icon

              return (

                <div
                  key={item.title}
                  className={`${cardClass} p-5`}
                >

                  <div className={`mb-4 inline-flex rounded-xl p-3 ${item.color} ${item.background}`}>
                    <Icon size={21} />
                  </div>

                  <p className="text-sm font-medium text-muted">
                    {item.title}
                  </p>

                  <p className={`mt-2 text-3xl font-extrabold ${item.color}`}>
                    {item.value}
                    <span className="ml-2 text-sm font-medium text-muted">
                      giờ
                    </span>
                  </p>

                </div>

              )

            })}

          </section>

          {/* Biểu đồ */}

          <section className={`${cardClass} p-6`}>

            <h2 className="text-lg font-bold text-navy">
              Phụ tải điện và ngưỡng cảnh báo
            </h2>

            <p className="mt-1 text-sm text-muted">
              Theo dõi phụ tải thực tế và phụ tải dự báo
              trong 168 giờ
            </p>

            <div className="mt-6 h-[360px]">

              <ResponsiveContainer width="100%" height="100%">

                <LineChart
                  data={hourlyRows}
                  margin={{
                    top: 25,
                    right: 25,
                    bottom: 10,
                    left: 10
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    dataKey="label"
                    interval={23}
                    tickFormatter={value =>
                      value.slice(0, 5)
                    }
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 11 }}
                    unit=" MWh"
                    width={90}
                  />

                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #e2e8f0'
                    }}
                    formatter={value =>
                      `${formatNumber(Number(value))} MWh`
                    }
                  />

                  <Legend />

                  <ReferenceLine
                    y={THRESHOLD}
                    stroke="#f59e0b"
                    strokeWidth={2}
                    strokeDasharray="6 5"
                    ifOverflow="extendDomain"
                    label={{
                      value: 'Ngưỡng cao điểm P90',
                      fill: '#d97706',
                      fontSize: 12,
                      position: 'insideTopRight'
                    }}
                  />

                  <Line
                    type="linear"
                    dataKey="actual"
                    name="Phụ tải thực tế"
                    stroke="#1d4ed8"
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />

                  <Line
                    type="linear"
                    dataKey="predicted"
                    name="Phụ tải dự báo"
                    stroke="#14b8a6"
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />

                </LineChart>

              </ResponsiveContainer>

            </div>

          </section>

          {/* Chi tiết cảnh báo */}

          <section className={cardClass}>

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-6">

              <div>

                <h2 className="text-lg font-bold text-navy">
                  Chi tiết cảnh báo từng giờ
                </h2>

                <p className="mt-1 text-sm text-muted">
                  Đối chiếu nhãn cao điểm thực tế và dự báo
                </p>

              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-navy">

                <input
                  type="checkbox"
                  checked={onlyWarnings}
                  onChange={e =>
                    setOnlyWarnings(e.target.checked)
                  }
                  className="h-4 w-4 accent-blue-600"
                />

                Chỉ hiện giờ liên quan đến cảnh báo

              </label>

            </div>

            <div className="max-h-[550px] overflow-auto">

              <table className="w-full min-w-[850px] text-sm">

                <thead className="sticky top-0 bg-[#f8fafc] text-xs text-muted">

                  <tr>
                    <th className="p-4 text-left">Thời điểm</th>
                    <th className="p-4 text-right">Thực tế (MWh)</th>
                    <th className="p-4 text-right">Dự báo (MWh)</th>
                    <th className="p-4 text-center">Nhãn thực tế</th>
                    <th className="p-4 text-center">Nhãn dự báo</th>
                    <th className="p-4 text-center">Kết quả</th>
                  </tr>

                </thead>

                <tbody>

                  {displayRows.map(row => {

                    const status =
                      row.actualPeak && row.predictedPeak
                        ? {
                            text: 'Cảnh báo đúng',
                            style: 'bg-emerald-50 text-emerald-700'
                          }
                        : row.actualPeak
                          ? {
                              text: 'Bỏ sót cao điểm',
                              style: 'bg-red-50 text-red-700'
                            }
                          : row.predictedPeak
                            ? {
                                text: 'Cảnh báo nhầm',
                                style: 'bg-amber-50 text-amber-700'
                              }
                            : {
                                text: 'Bình thường',
                                style: 'bg-slate-100 text-slate-600'
                              }

                    return (

                      <tr
                        key={row.datetime}
                        className="border-t border-slate-100 hover:bg-slate-50"
                      >

                        <td className="p-4 font-medium text-navy">
                          {row.label}
                        </td>

                        <td className="p-4 text-right">
                          {formatNumber(row.actual, 4)}
                        </td>

                        <td className="p-4 text-right">
                          {formatNumber(row.predicted, 4)}
                        </td>

                        <td className="p-4 text-center">

                          <span className={row.actualPeak
                            ? 'font-semibold text-amber-600'
                            : 'text-muted'
                          }>
                            {row.actualPeak ? '+1' : '−1'}
                          </span>

                        </td>

                        <td className="p-4 text-center">

                          <span className={row.predictedPeak
                            ? 'font-semibold text-amber-600'
                            : 'text-muted'
                          }>
                            {row.predictedPeak ? '+1' : '−1'}
                          </span>

                        </td>

                        <td className="p-4 text-center">

                          <span className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${status.style}`}>
                            {status.text}
                          </span>

                        </td>

                      </tr>

                    )

                  })}

                  {!displayRows.length && (

                    <tr>

                      <td
                        colSpan={6}
                        className="p-8 text-center text-muted"
                      >
                        Không có giờ liên quan đến cảnh báo
                        trong tuần đã chọn.
                      </td>

                    </tr>

                  )}

                </tbody>

              </table>

            </div>

            <div className="border-t border-line p-5 text-xs text-muted">

              Hiển thị {displayRows.length}/168 giờ
              · Nguồn: test_hourly75.csv

            </div>

          </section>

        </>

      )}

      {/* Lưu ý */}

      <section className="flex items-start gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">

        <Info
          size={23}
          className="shrink-0 text-brand"
        />

        <div>

          <h3 className="font-bold text-navy">
            Quy tắc xác định cao điểm
          </h3>

          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted">

            <li>
              Nhãn +1: phụ tải lớn hơn ngưỡng P90.
              Nhãn −1: phụ tải không vượt ngưỡng.
            </li>

            <li>
              Ngưỡng hiển thị lấy từ notebook và được
              làm tròn đến 4 chữ số thập phân.
            </li>

            <li>
              Phần cảnh báo từng giờ sử dụng kết quả
              hồi quy kết hợp ngưỡng, không phải
              dự báo trực tiếp của PLA hoặc Pocket.
            </li>

            <li>
              Cao điểm là định nghĩa thống kê trong
              đề tài, không phải khung giờ tính giá điện.
            </li>

          </ul>

        </div>

      </section>

    </div>

  )
}
