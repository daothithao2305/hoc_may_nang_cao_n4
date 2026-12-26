import Papa from 'papaparse'

type CsvRow = Record<string, string>

export type TestSet = 'test_a' | 'test_b'

export type Model = {
  id: string
  name: string
  sourceName: string
  perfectWeather: boolean
}

export type ForecastRow = {
  test: TestSet
  datetime: string
  week: string
  actual: number
  predictions: Record<string, number>
}

export type Dataset = {
  rows: ForecastRow[]
  models: Model[]
}

export type ForecastPageProps = {
  data: Dataset
  test: TestSet
  model: string
  week: string
  setTest: (value: TestSet) => void
  setModel: (value: string) => void
  setWeek: (value: string) => void
}

// Tên hiển thị của các phương án dự báo
const MODEL_LABELS: Record<string, string> = {
  linear__base12: 'Hồi quy tuyến tính L2 - 12 đặc trưng',
  mlp__base12: 'MLP - 12 đặc trưng',

  linear__aug17: 'Hồi quy tuyến tính L2 - 17 đặc trưng',
  mlp__aug17: 'MLP - 17 đặc trưng',

  linear__weather24: 'Hồi quy tuyến tính L2 - 24 đặc trưng',
  mlp__weather24: 'MLP - 24 đặc trưng',

  linear__weather_pca: 'Hồi quy tuyến tính + PCA',
  mlp__weather_pca: 'MLP + PCA',

  linear__fisher: 'Hồi quy tuyến tính + Fisher',
  mlp__fisher: 'MLP + Fisher',

  linear__lasso: 'Hồi quy tuyến tính + Lasso',
  mlp__lasso: 'MLP + Lasso',

  baseline_336: 'Baseline - Cùng giờ cách 2 tuần',
  baseline_mean_234: 'Baseline - Trung bình tuần 2, 3, 4',

  cnd: 'Dự báo CND'
}

// Đọc file CSV
async function readCSV(fileName: string): Promise<CsvRow[]> {

  const response = await fetch(
    `${import.meta.env.BASE_URL}data/${fileName}`
  )

  if (!response.ok) {
    throw new Error(`Không tìm thấy ${fileName}`)
  }

  const result = Papa.parse<CsvRow>(
    await response.text(),
    {
      header: true,
      skipEmptyLines: 'greedy'
    }
  )

  if (result.errors.length > 0) {
    throw new Error(`Lỗi đọc file ${fileName}`)
  }

  return result.data
}

// Kiểm tra và chuyển đổi dữ liệu số
function toNumber(value: string): number {

  if (
    !value?.trim() ||
    !Number.isFinite(Number(value))
  ) {
    throw new Error('Dữ liệu số không hợp lệ')
  }

  return Number(value)
}

// Đọc dữ liệu thực nghiệm
export async function loadForecastData(): Promise<Dataset> {

  const [hourly, summary] = await Promise.all([
    readCSV('test_hourly75.csv'),
    readCSV('test_summary75.csv')
  ])

  const models: Model[] = summary
    .filter(r => r.tap === 'test_a')
    .map(r => ({
      id: r.model_id,

      name: MODEL_LABELS[r.model_id] ?? r.model,

      sourceName: r.model,

      perfectWeather:
        r.gia_dinh_thoi_tiet_hoan_hao.toLowerCase() === 'true'
    }))

  if (!models.length || !hourly.length) {
    throw new Error('Không có dữ liệu thực nghiệm')
  }

  const rows: ForecastRow[] = hourly.map(r => {

    if (r.tap !== 'test_a' && r.tap !== 'test_b') {
      throw new Error('Tập kiểm tra không hợp lệ')
    }

    const predictions: Record<string, number> = {}

    models.forEach(m => {
      predictions[m.id] =
        toNumber(r[`pred__${m.id}`])
    })

    return {
      test: r.tap,
      datetime: r.datetime,
      week: r.week_start,
      actual: toNumber(r.nat_demand),
      predictions
    }

  })

  return { rows, models }
}

// Danh sách tuần theo tập kiểm tra
export function getWeeks(
  data: Dataset,
  test: TestSet
) {

  return [...new Set(
    data.rows
      .filter(r => r.test === test)
      .map(r => r.week)
  )].sort()

}

// Lấy dữ liệu của tuần đánh giá
export function getWeekRows(
  data: Dataset,
  test: TestSet,
  week: string
) {

  return data.rows
    .filter(r => r.test === test && r.week === week)
    .sort((a, b) =>
      a.datetime.localeCompare(b.datetime)
    )

}

// Các chỉ số đánh giá
export function calculateMetrics(
  rows: ForecastRow[],
  modelId: string
) {

  if (!rows.length) {
    return {
      mae: null,
      rmse: null,
      mape: null,
      peak: null
    }
  }

  const errors = rows.map(r =>
    Math.abs(r.actual - r.predictions[modelId])
  )

  const nonzero = rows.filter(
    r => r.actual !== 0
  )

  return {

    mae:
      errors.reduce((s, e) => s + e, 0)
      / rows.length,

    rmse: Math.sqrt(
      errors.reduce((s, e) => s + e ** 2, 0)
      / rows.length
    ),

    mape: nonzero.length
      ? nonzero.reduce((s, r) =>
          s + Math.abs(
            (r.actual - r.predictions[modelId])
            / r.actual
          ), 0) / nonzero.length * 100
      : null,

    peak: Math.max(
      ...rows.map(r => r.predictions[modelId])
    )

  }
}

// Xác định khối ngày từ 01:00 đến 00:00 hôm sau
export function getBlockDay(datetime: string) {

  const time = Date.parse(
    datetime.replace(' ', 'T') + 'Z'
  )

  return new Date(time - 3600000)
    .toISOString()
    .slice(0, 10)
}

export function shortDate(date: string) {

  return date.slice(8, 10) + '/' + date.slice(5, 7)

}

// Định dạng ngày giờ
export function formatDate(datetime: string) {

  return shortDate(datetime)
    + '/'
    + datetime.slice(0, 4)
    + ' '
    + datetime.slice(11, 16)

}

// Định dạng số
export function formatNumber(value: number | null) {

  return value === null
    ? '—'
    : value.toLocaleString('vi-VN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })

}