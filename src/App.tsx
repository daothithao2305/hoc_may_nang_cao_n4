
import { useEffect, useState } from 'react'

import Sidebar from './components/Sidebar'
import type { Page } from './components/Sidebar'
import Header from './components/Header'

import Overview from './pages/Overview'
import Forecast168 from './pages/Forecast168'
import Comparison from './pages/Comparison'
import PeakAlert from './pages/PeakAlert'
import About from './pages/About'

import { loadForecastData } from './forecast-data'
import type { Dataset, TestSet } from './forecast-data'

const pageTitles: Record<Page, string> = {
  overview: 'Tổng quan',
  forecast: 'Dự báo 168 giờ',
  comparison: 'So sánh mô hình',
  peak: 'Cảnh báo cao điểm',
  about: 'Thông tin đề tài'
}

const pageDescriptions: Record<Page, string> = {
  overview:
    'Phân tích và đánh giá dự báo phụ tải điện theo giờ trong 7 ngày.',

  forecast:
    'Theo dõi kết quả dự báo phụ tải điện và sai số của từng giờ trong tuần.',

  comparison:
    'Đánh giá và so sánh hiệu quả của các mô hình học máy.',

  peak:
    'Phân tích và nhận diện các khung giờ có phụ tải điện cao.',

  about:
    'Tổng quan bài toán, dữ liệu và phương pháp thực hiện.'
}

export default function App() {

  const [activePage, setActivePage] =
    useState<Page>('overview')

  const [data, setData] =
    useState<Dataset | null>(null)

  const [error, setError] =
    useState<string | null>(null)

  const [test, setTest] =
    useState<TestSet>('test_a')

  const [model, setModel] =
    useState('mlp__base12')

  const [week, setWeek] =
    useState('')

  const filters = {
    test,
    model,
    week,
    setTest,
    setModel,
    setWeek
  }

  useEffect(() => {

    let cancelled = false

    loadForecastData()
      .then(result => {

        if (!cancelled) {
          setData(result)
        }

      })
      .catch(err => {

        if (!cancelled) {

          setError(
            err instanceof Error
              ? err.message
              : 'Không thể đọc dữ liệu'
          )

        }

      })

    return () => {
      cancelled = true
    }

  }, [])

  function changePage(page: Page) {

    setActivePage(page)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })

  }

  return (

    <div className="min-h-screen bg-[#f4f7fb]">

      <Sidebar
        activePage={activePage}
        onChange={changePage}
      />

      <div className="lg:ml-[248px] min-h-screen">

        <Header
          title={pageTitles[activePage]}
          dataLoaded={data !== null}
        />

        <main className="max-w-[1700px] mx-auto p-6 lg:p-8">

          <h1 className="text-3xl font-extrabold tracking-tight text-navy">

            {activePage === 'overview'
              ? 'Dự báo phụ tải điện'
              : pageTitles[activePage]}

          </h1>

          <p className="text-muted mt-2">

            {pageDescriptions[activePage]}

          </p>

          {activePage === 'about' ? (

            <About />

          ) : error ? (

            <div className="mt-6 rounded-xl bg-red-50 p-5 text-red-700">

              Lỗi kết nối dữ liệu: {error}

            </div>

          ) : !data ? (

            <div className="mt-6 rounded-xl border border-line bg-white p-8">

              Đang tải dữ liệu thực nghiệm...

            </div>

          ) : activePage === 'overview' ? (

            <Overview
              data={data}
              {...filters}
            />

          ) : activePage === 'forecast' ? (

            <Forecast168
              data={data}
              {...filters}
            />

          ) : activePage === 'comparison' ? (

            <Comparison data={data} />

          ) : activePage === 'peak' ? (

            <PeakAlert data={data} />

          ) : null}

        </main>

      </div>

    </div>

  )
}
