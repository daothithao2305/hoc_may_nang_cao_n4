import { useState } from 'react'
import Papa from 'papaparse'

import {
  CalendarDays,
  Clock,
  Download,
  SlidersHorizontal,
  Target,
  Activity,
  Percent,
  AlertTriangle,
  Mountain,
  ChevronLeft,
  ChevronRight,
  Play
} from 'lucide-react'

import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

import {
  calculateMetrics,
  formatDate,
  formatNumber,
  getBlockDay,
  shortDate,
  getWeeks,
  getWeekRows
} from '../forecast-data.ts'

import type {
  ForecastPageProps,
  ForecastRow,
  TestSet
} from '../forecast-data.ts'

const panel =
  'bg-white border border-line rounded-2xl shadow-sm'

const selectStyle =
  'w-full mt-2 border border-line bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-blue-100'

// =====================================
// BỘ LỌC DÙNG CHUNG
// =====================================

export function ForecastFilters({
  data,
  test,
  model,
  week,
  setTest,
  setModel,
  setWeek,
  onApply
}: ForecastPageProps & {
  onApply?: () => void
}) {

  const [draftTest, setDraftTest] = useState(test)
  const [draftModel, setDraftModel] = useState(model)
  const [draftWeek, setDraftWeek] = useState(week)

  const weeks = getWeeks(data, draftTest)

  const selectedWeek = weeks.includes(draftWeek)
    ? draftWeek
    : weeks[0] ?? ''

  const benchmarks = data.models.filter(m =>
    m.id.startsWith('baseline_') || m.id === 'cnd'
  )

  const normalModels = data.models.filter(m =>
    !m.perfectWeather &&
    !m.id.startsWith('baseline_') &&
    m.id !== 'cnd'
  )

  const weatherModels = data.models.filter(
    m => m.perfectWeather
  )

  const appliedModel = data.models.find(
    m => m.id === model
  )

  return (
    <section className={`${panel} p-5`}>

      <h2 className="flex items-center gap-2
        font-bold text-lg text-navy mb-5">

        <SlidersHorizontal
          size={21}
          className="text-brand"
        />

        Thiết lập đánh giá

      </h2>

      <form
        onSubmit={e => {
          e.preventDefault()

          if (!selectedWeek) return

          setTest(draftTest)
          setModel(draftModel)
          setWeek(selectedWeek)

          onApply?.()
        }}

        className="grid grid-cols-1 md:grid-cols-2
          xl:grid-cols-[1fr_1.4fr_1fr_auto]
          items-end gap-4"
      >

        <label className="min-w-0 font-semibold">

          Tập đánh giá

          <select
            value={draftTest}
            className={selectStyle}
            onChange={e => {
              setDraftTest(e.target.value as TestSet)
              setDraftWeek('')
            }}
          >

            <option value="test_a">
              Test A - Trước phong tỏa
            </option>

            <option value="test_b">
              Test B - Trong phong tỏa
            </option>

          </select>

        </label>

        <label className="min-w-0 font-semibold">

          Mô hình dự báo

          <select
            value={draftModel}
            className={selectStyle}
            onChange={e =>
              setDraftModel(e.target.value)
            }
          >

            <optgroup label="Mô hình cơ sở">

              {normalModels.map(m => (
                <option
                  key={m.id}
                  value={m.id}
                  title={m.sourceName}
                >
                  {m.name}
                </option>
              ))}

            </optgroup>

            <optgroup label="Giả định thời tiết hoàn hảo">

              {weatherModels.map(m => (
                <option
                  key={m.id}
                  value={m.id}
                  title={m.sourceName}
                >
                  {m.name}
                </option>
              ))}

            </optgroup>

            <optgroup label="Mốc so sánh">

              {benchmarks.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}

            </optgroup>

          </select>

        </label>

        <label className="min-w-0 font-semibold">

          Tuần đánh giá

          <select
            value={selectedWeek}
            className={selectStyle}
            onChange={e =>
              setDraftWeek(e.target.value)
            }
          >

            {weeks.map(w => (
              <option key={w} value={w}>
                {formatDate(w)}
              </option>
            ))}

          </select>

        </label>

        <button
          type="submit"
          disabled={!selectedWeek}
          className="flex items-center justify-center
            gap-2 px-5 py-3 rounded-xl bg-brand
            text-white font-semibold whitespace-nowrap
            hover:bg-blue-700 hover:shadow-md
            transition disabled:opacity-50"
        >

          <Play size={17} />

          Xem kết quả

        </button>

      </form>

      {appliedModel?.perfectWeather && (
        <p className="flex items-center gap-2 mt-4 p-3
          rounded-xl bg-amber-50 text-amber-800">

          <AlertTriangle size={18} />

          Kết quả đang hiển thị sử dụng giả định
          dự báo thời tiết hoàn hảo.

        </p>
      )}

    </section>
  )
}

// =====================================
// THẺ CHỈ SỐ DÙNG CHUNG
// =====================================

export function MetricCards({
  rows,
  model,
  detailed = false
}: {
  rows: ForecastRow[]
  model: string
  detailed?: boolean
}) {

  const metrics = calculateMetrics(rows, model)

  const maxError = rows.length
    ? Math.max(...rows.map(r =>
        Math.abs(r.actual - r.predictions[model])
      ))
    : null

  const cards = [
    {
      title: 'MAE',
      value: metrics.mae,
      unit: 'MWh',
      icon: Target,
      color: 'bg-blue-50 text-blue-600',
      description: 'Sai số tuyệt đối trung bình'
    },
    {
      title: 'RMSE',
      value: metrics.rmse,
      unit: 'MWh',
      icon: Activity,
      color: 'bg-violet-50 text-violet-600',
      description: 'Căn sai số bình phương TB'
    },
    {
      title: 'MAPE',
      value: metrics.mape,
      unit: '%',
      icon: Percent,
      color: 'bg-emerald-50 text-emerald-600',
      description: 'Sai số phần trăm trung bình'
    },
    {
      title: detailed
        ? 'Sai số lớn nhất'
        : 'Đỉnh phụ tải dự báo',

      value: detailed
        ? maxError
        : metrics.peak,

      unit: 'MWh',

      icon: detailed ? AlertTriangle : Mountain,

      color: 'bg-orange-50 text-orange-600',

      description: detailed
        ? 'Sai số tuyệt đối lớn nhất'
        : 'Phụ tải dự báo lớn nhất'
    }
  ]

  return (
    <section className="grid grid-cols-1
      sm:grid-cols-2 xl:grid-cols-4 gap-4">

      {cards.map(card => {

        const Icon = card.icon

        return (
          <article
            key={card.title}
            className={`${panel} p-5 min-w-0
              hover:-translate-y-1 hover:shadow-lg
              transition-all`}
          >

            <div className="flex items-center
              justify-between gap-2">

              <p className="font-medium text-muted">
                {card.title}
              </p>

              <div className={`rounded-xl p-3 ${card.color}`}>
                <Icon size={22} />
              </div>

            </div>

            <div className="flex flex-wrap
              items-baseline gap-1 mt-4">

              <span className="text-[28px]
                font-extrabold tracking-tight text-navy">

                {formatNumber(card.value)}

              </span>

              <span className="text-sm text-muted">
                {card.unit}
              </span>

            </div>

            <p className="text-xs text-muted mt-3">
              {card.description}
            </p>

          </article>
        )
      })}

    </section>
  )
}

// =====================================
// BIỂU ĐỒ DÙNG CHUNG
// =====================================

export function ForecastChart({
  rows,
  model,
  daily = false,
  gradientId
}: {
  rows: ForecastRow[]
  model: string
  daily?: boolean
  gradientId: string
}) {

  const chartData = rows.map(r => ({
    time: formatDate(r.datetime),
    actual: r.actual,
    predicted: r.predictions[model]
  }))

  const ticks = chartData
    .filter((_, i) => i % (daily ? 4 : 24) === 0)
    .map(r => r.time)

  return (
    <div className="h-[380px] w-full">

      <ResponsiveContainer width="100%" height="100%">

        <ComposedChart data={chartData}>

          <defs>

            <linearGradient
              id={gradientId}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >

              <stop
                offset="0%"
                stopColor="#3268ec"
                stopOpacity={0.25}
              />

              <stop
                offset="100%"
                stopColor="#3268ec"
                stopOpacity={0.01}
              />

            </linearGradient>

          </defs>

          <CartesianGrid
            vertical={false}
            strokeDasharray="4 4"
            stroke="#e1e8f1"
          />

          <XAxis
            dataKey="time"
            ticks={ticks}
            tick={{ fontSize: 11 }}
            tickLine={false}
            tickFormatter={(v: string) =>
              daily
                ? v.slice(11, 16)
                : v.slice(0, 5)
            }
          />

          <YAxis
            width={90}
            unit=" MWh"
            domain={['auto', 'auto']}
            tick={{ fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            formatter={value =>
              `${formatNumber(Number(value))} MWh`
            }
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #e1e8f1'
            }}
          />

          <Legend />

          <Area
            type="linear"
            dataKey="actual"
            name="Phụ tải thực tế"
            stroke="#3268ec"
            strokeWidth={2.5}
            fill={`url(#${gradientId})`}
            dot={false}
          />

          <Line
            type="linear"
            dataKey="predicted"
            name="Phụ tải dự báo"
            stroke="#0d9488"
            strokeWidth={2.5}
            strokeDasharray="5 3"
            dot={false}
          />

        </ComposedChart>

      </ResponsiveContainer>

    </div>
  )
}

// =====================================
// TRANG DỰ BÁO 168 GIỜ
// =====================================

export default function Forecast168(
  props: ForecastPageProps
) {

  const { data, test, model, week } = props

  const [selectedDay, setSelectedDay] = useState('all')
  const [tablePage, setTablePage] = useState(0)

  const weeks = getWeeks(data, test)

  const selectedWeek = weeks.includes(week)
    ? week
    : weeks[0] ?? ''

  const selectedModel = data.models.find(
    m => m.id === model
  )

  const weekRows = getWeekRows(
    data,
    test,
    selectedWeek
  )

  const days = [...new Set(
    weekRows.map(r => getBlockDay(r.datetime))
  )]

  const activeDay = days.includes(selectedDay)
    ? selectedDay
    : 'all'

  const rows = activeDay === 'all'
    ? weekRows
    : weekRows.filter(
        r => getBlockDay(r.datetime) === activeDay
      )

  const pageSize = 24

  const pageCount = Math.max(
    1,
    Math.ceil(rows.length / pageSize)
  )

  const currentPage = Math.min(
    tablePage,
    pageCount - 1
  )

  const visibleRows = rows.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize
  )

  function changeDay(day: string) {

    setSelectedDay(day)
    setTablePage(0)

  }

  // Xuất CSV
  function downloadCSV() {

    const csv = Papa.unparse(rows.map(r => {

      const predicted = r.predictions[model]

      const error = Math.abs(
        r.actual - predicted
      )

      return {
        tap: r.test,
        model_id: model,
        week_start: r.week,
        datetime: r.datetime,
        nat_demand: r.actual,
        predicted,
        absolute_error: error,
        ape_pct: r.actual !== 0
          ? error / Math.abs(r.actual) * 100
          : null,
        unit: 'MWh'
      }

    }))

    const url = URL.createObjectURL(
      new Blob(
        ['\uFEFF', csv],
        { type: 'text/csv;charset=utf-8;' }
      )
    )

    const link = document.createElement('a')

    link.href = url

    link.download =
      `${test}_${model}_${selectedWeek.slice(0, 10)}_${activeDay}.csv`

    document.body.appendChild(link)
    link.click()
    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="mt-6 space-y-6">

      {/* Banner */}

      <section className="relative overflow-hidden
        rounded-2xl p-7 lg:p-9 text-white
        bg-gradient-to-br from-[#101f3b]
        via-[#214c99] to-[#3268ec]">

        <div className="absolute -right-20 -top-20
          w-80 h-80 rounded-full bg-white/5" />

        <div className="relative flex flex-wrap
          items-center justify-between gap-6">

          <div>

            <p className="text-blue-200 text-xs
              font-bold tracking-wider">

              PANAMA · {test === 'test_a'
                ? 'TEST A'
                : 'TEST B'}

            </p>

            <h2 className="mt-3 text-3xl font-extrabold">
              Dự báo phụ tải theo giờ
            </h2>

            <p className="mt-3 text-blue-100">
              {selectedModel?.name}
            </p>

            {weekRows.length > 0 && (

              <p className="flex items-center gap-2
                mt-5 text-sm">

                <CalendarDays size={18} />

                {formatDate(weekRows[0].datetime)}

                {' – '}

                {formatDate(
                  weekRows[weekRows.length - 1].datetime
                )}

              </p>

            )}

          </div>

          <div className="bg-white/10 backdrop-blur-md
            border border-white/20 p-6 rounded-2xl
            min-w-[170px]">

            <Clock size={26} className="text-blue-200" />

            <p className="text-5xl font-bold mt-3">
              {weekRows.length}
            </p>

            <p className="mt-2 text-blue-100">
              Giờ dự báo trong tuần
            </p>

          </div>

        </div>

      </section>

      {/* Bộ lọc */}

      <ForecastFilters
        {...props}
        onApply={() => changeDay('all')}
      />

      {/* Chọn ngày */}

      <section className={`${panel} p-5`}>

        <h2 className="font-bold text-navy mb-4">
          Phạm vi hiển thị
        </h2>

        <div className="flex flex-wrap gap-2">

          {['all', ...days].map(day => (

            <button
              key={day}
              aria-pressed={activeDay === day}
              onClick={() => changeDay(day)}
              className={`rounded-xl px-4 py-3
                font-semibold transition-colors
                ${
                  activeDay === day
                    ? 'bg-brand text-white'
                    : 'bg-slate-100 text-muted hover:bg-blue-100'
                }`}
            >

              {day === 'all'
                ? 'Cả tuần'
                : shortDate(day)}

            </button>

          ))}

        </div>

        <p className="text-xs text-muted mt-4">
          Mỗi ngày gồm 24 nhãn giờ từ 01:00
          đến 00:00 ngày kế tiếp.
        </p>

      </section>

      {/* KPI */}

      <MetricCards
        rows={rows}
        model={model}
        detailed
      />

      {/* Biểu đồ */}

      <section className={`${panel} p-6`}>

        <div className="flex flex-wrap items-center
          justify-between gap-4 mb-5">

          <div>

            <h2 className="text-lg font-bold text-navy">
              Phụ tải thực tế và dự báo
            </h2>

            <p className="text-muted mt-2">

              {activeDay === 'all'
                ? 'Cả tuần'
                : `Ngày ${shortDate(activeDay)}`}

              {' · '}

              {rows.length} giờ

            </p>

          </div>

          <button
            onClick={downloadCSV}
            disabled={!rows.length}
            className="flex items-center gap-2
              bg-brand hover:bg-blue-700 text-white
              px-5 py-3 rounded-xl font-semibold
              disabled:opacity-50"
          >

            <Download size={18} />

            Tải CSV

          </button>

        </div>

        <ForecastChart
          rows={rows}
          model={model}
          daily={activeDay !== 'all'}
          gradientId="forecastFill"
        />

      </section>

      {/* Bảng chi tiết */}

      <section className={`${panel} p-6`}>

        <h2 className="text-lg font-bold text-navy">
          Chi tiết kết quả dự báo
        </h2>

        <p className="text-muted mb-5 mt-2">
          Đối chiếu giá trị thực tế, dự báo
          và sai số từng giờ.
        </p>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left
            whitespace-nowrap tabular-nums">

            <thead className="bg-slate-50 text-muted">

              <tr>

                <th className="p-4">STT</th>

                <th className="p-4">Thời gian</th>

                <th className="p-4 text-right">
                  Thực tế (MWh)
                </th>

                <th className="p-4 text-right">
                  Dự báo (MWh)
                </th>

                <th className="p-4 text-right">
                  Sai số tuyệt đối (MWh)
                </th>

                <th className="p-4 text-right">
                  APE (%)
                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-line">

              {visibleRows.map((r, i) => {

                const predicted = r.predictions[model]

                const error = Math.abs(
                  r.actual - predicted
                )

                const ape = r.actual !== 0
                  ? error / Math.abs(r.actual) * 100
                  : null

                return (

                  <tr
                    key={r.datetime}
                    className="hover:bg-blue-50"
                  >

                    <td className="p-4 text-muted">
                      {currentPage * pageSize + i + 1}
                    </td>

                    <td className="p-4 font-medium">
                      {formatDate(r.datetime)}
                    </td>

                    <td className="p-4 text-right">
                      {formatNumber(r.actual)}
                    </td>

                    <td className="p-4 text-right
                      text-emerald-700 font-medium">

                      {formatNumber(predicted)}

                    </td>

                    <td className="p-4 text-right">
                      {formatNumber(error)}
                    </td>

                    <td className="p-4 text-right">
                      {formatNumber(ape)}
                    </td>

                  </tr>
                )
              })}

            </tbody>

          </table>

        </div>

        {/* Phân trang */}

        <div className="flex flex-wrap items-center
          justify-between gap-4 mt-5 border-t
          border-line pt-5">

          <p className="text-sm text-muted">

            Hiển thị {rows.length
              ? currentPage * pageSize + 1
              : 0}

            {' – '}

            {Math.min(
              (currentPage + 1) * pageSize,
              rows.length
            )}

            {' / '}

            {rows.length} dòng

          </p>

          <div className="flex items-center gap-3">

            <button
              disabled={currentPage === 0}
              onClick={() =>
                setTablePage(currentPage - 1)
              }
              className="p-2 border border-line rounded-lg
                hover:bg-blue-50 disabled:opacity-40"
              aria-label="Trang trước"
            >

              <ChevronLeft size={20} />

            </button>

            <span className="font-semibold">
              {currentPage + 1} / {pageCount}
            </span>

            <button
              disabled={currentPage >= pageCount - 1}
              onClick={() =>
                setTablePage(currentPage + 1)
              }
              className="p-2 border border-line rounded-lg
                hover:bg-blue-50 disabled:opacity-40"
              aria-label="Trang tiếp theo"
            >

              <ChevronRight size={20} />

            </button>

          </div>

        </div>

      </section>

    </div>
  )
}