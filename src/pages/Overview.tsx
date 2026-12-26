import {
  CalendarDays,
  Clock,
  BarChart3
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import {
  calculateMetrics,
  formatNumber,
  formatDate,
  getBlockDay,
  shortDate,
  getWeeks,
  getWeekRows
} from '../forecast-data.ts'

import type {
  ForecastPageProps
} from '../forecast-data.ts'

import {
  ForecastFilters,
  ForecastChart,
  MetricCards
} from './Forecast168.tsx'

export default function Overview(
  props: ForecastPageProps
) {

  const { data, test, model, week } = props

  const weeks = getWeeks(data, test)

  const selectedWeek = weeks.includes(week)
    ? week
    : weeks[0] ?? ''

  const rows = getWeekRows(
    data,
    test,
    selectedWeek
  )

  const selectedModel = data.models.find(
    m => m.id === model
  )

  const metrics = calculateMetrics(rows, model)

  const cnd = calculateMetrics(rows, 'cnd')

  const difference =
    metrics.mape !== null && cnd.mape !== null
      ? metrics.mape - cnd.mape
      : null

  const days = [...new Set(
    rows.map(r => getBlockDay(r.datetime))
  )]

  const dailyData = days.map(day => {

    const dayRows = rows.filter(
      r => getBlockDay(r.datetime) === day
    )

    return {
      day: shortDate(day),
      hours: dayRows.length,
      ...calculateMetrics(dayRows, model)
    }

  })

  const panel =
    'bg-white border border-line rounded-2xl shadow-sm'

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

              Phân tích phụ tải theo tuần

            </h2>

            <p className="mt-3 text-blue-100">
              {selectedModel?.name}
            </p>

            {rows.length > 0 && (

              <p className="flex items-center gap-2
                mt-5 text-sm">

                <CalendarDays size={18} />

                {formatDate(rows[0].datetime)}

                {' – '}

                {formatDate(
                  rows[rows.length - 1].datetime
                )}

              </p>

            )}

          </div>

          <div className="bg-white/10 backdrop-blur-md
            border border-white/20 p-6 rounded-2xl
            min-w-[170px]">

            <Clock size={26} className="text-blue-200" />

            <p className="text-5xl font-bold mt-3">
              {rows.length}
            </p>

            <p className="mt-2 text-blue-100">
              Giờ đánh giá
            </p>

          </div>

        </div>

      </section>

      {/* Bộ lọc */}

      <ForecastFilters {...props} />

      {/* Thẻ KPI */}

      <MetricCards
        rows={rows}
        model={model}
      />

      {/* Biểu đồ chính */}

      <section className={`${panel} p-6`}>

        <div className="flex flex-wrap
          items-center justify-between gap-4 mb-5">

          <div>

            <h2 className="text-lg font-bold text-navy">

              Phụ tải thực tế và dự báo

            </h2>

            <p className="text-muted mt-2">

              Kết quả dự báo trong {rows.length} giờ

            </p>

          </div>

          {difference !== null && (

            <div className={`rounded-xl px-4 py-3
              ${
                difference <= 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-orange-50 text-orange-700'
              }`}>

              <p className="text-xs font-medium">
                Chênh lệch MAPE so với CND
              </p>

              <p className="font-bold text-lg mt-1">

                {difference > 0 ? '+' : ''}

                {formatNumber(difference)} điểm %

              </p>

            </div>

          )}

        </div>

        <ForecastChart
          rows={rows}
          model={model}
          gradientId="overviewFill"
        />

      </section>

      {/* Phân tích theo ngày */}

      <section className="grid grid-cols-1
        xl:grid-cols-5 gap-5">

        {/* Biểu đồ MAE */}

        <div className={`${panel} xl:col-span-2 p-5`}>

          <h2 className="text-lg font-bold text-navy
            flex items-center gap-2">

            <BarChart3
              size={20}
              className="text-brand"
            />

            Sai số theo ngày

          </h2>

          <p className="text-muted mt-2 text-sm mb-4">

            MAE (MWh) của từng khối 24 giờ

          </p>

          <div className="h-[270px]">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={dailyData}>

                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11 }}
                />

                <YAxis tick={{ fontSize: 11 }} />

                <Tooltip
                  formatter={value =>
                    formatNumber(Number(value)) + ' MWh'
                  }
                />

                <Bar
                  dataKey="mae"
                  name="MAE"
                  fill="#3268ec"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* Bảng tổng hợp */}

        <div className={`${panel} xl:col-span-3 p-5`}>

          <h2 className="text-lg font-bold text-navy">

            Tổng hợp kết quả theo ngày

          </h2>

          <div className="overflow-x-auto mt-4">

            <table className="w-full text-sm text-left
              tabular-nums">

              <thead className="bg-slate-50 text-muted">

                <tr>

                  <th className="p-3">Ngày</th>

                  <th className="p-3">Số giờ</th>

                  <th className="p-3">MAE</th>

                  <th className="p-3">RMSE</th>

                  <th className="p-3">MAPE (%)</th>

                </tr>

              </thead>

              <tbody className="divide-y divide-line">

                {dailyData.map(d => (

                  <tr
                    key={d.day}
                    className="hover:bg-blue-50"
                  >

                    <td className="p-3 font-semibold">
                      {d.day}
                    </td>

                    <td className="p-3">
                      {d.hours}
                    </td>

                    <td className="p-3">
                      {formatNumber(d.mae)}
                    </td>

                    <td className="p-3">
                      {formatNumber(d.rmse)}
                    </td>

                    <td className="p-3 text-emerald-700
                      font-medium">

                      {formatNumber(d.mape)}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          <p className="text-xs text-muted mt-4">
            MAE, RMSE tính theo MWh. Khối ngày
            gồm 01:00 – 00:00 ngày kế tiếp.
          </p>

        </div>

      </section>

    </div>
  )
}