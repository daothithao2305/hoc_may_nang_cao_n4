
import {
  GraduationCap,
  Database,
  CalendarDays,
  Clock,
  BrainCircuit,
  BarChart3,
  Zap,
  Layers3,
  Activity,
  ShieldCheck,
  Code2,
  ExternalLink,
  FileText,
  Target,
  Filter,
  ArrowRight,
  AlertCircle
} from 'lucide-react'

const cardClass =
  'rounded-2xl border border-line bg-white shadow-sm'

const dataSplits = [
  {
    name: 'Train',
    description: 'Huấn luyện',
    hours: 35112,
    weeks: 209,
    start: '03/01/2015',
    end: '05/01/2019',
    color: '#2563eb'
  },
  {
    name: 'Validation',
    description: 'Kiểm định',
    hours: 4368,
    weeks: 26,
    start: '05/01/2019',
    end: '06/07/2019',
    color: '#14b8a6'
  },
  {
    name: 'Test A',
    description: 'Trước phong tỏa',
    hours: 6216,
    weeks: 37,
    start: '06/07/2019',
    end: '21/03/2020',
    color: '#8b5cf6'
  },
  {
    name: 'Test B',
    description: 'Trong phong tỏa',
    hours: 2352,
    weeks: 14,
    start: '21/03/2020',
    end: '27/06/2020',
    color: '#f59e0b'
  }
]

const workflow = [
  {
    title: 'Thu thập dữ liệu',
    description:
      'Sử dụng dữ liệu phụ tải điện, lịch và thời tiết của hệ thống điện Panama.',
    icon: Database,
    color: 'bg-blue-50 text-blue-600'
  },
  {
    title: 'Tiền xử lý dữ liệu',
    description:
      'Kiểm tra thời gian, giá trị thiếu, dữ liệu trùng lặp và phân chia theo thời gian.',
    icon: Filter,
    color: 'bg-cyan-50 text-cyan-600'
  },
  {
    title: 'Xây dựng đặc trưng',
    description:
      'Tạo đặc trưng trễ, đặc trưng lịch, kết hợp PCA, LDA và lựa chọn đặc trưng.',
    icon: Layers3,
    color: 'bg-violet-50 text-violet-600'
  },
  {
    title: 'Huấn luyện mô hình',
    description:
      'Cài đặt hồi quy tuyến tính, các thuật toán tối ưu, PLA, Pocket và MLP.',
    icon: BrainCircuit,
    color: 'bg-indigo-50 text-indigo-600'
  },
  {
    title: 'Đánh giá thực nghiệm',
    description:
      'Lựa chọn cấu hình trên Validation và đánh giá riêng trên Test A, Test B.',
    icon: Target,
    color: 'bg-amber-50 text-amber-600'
  },
  {
    title: 'Trực quan hóa kết quả',
    description:
      'Hiển thị dự báo 168 giờ, sai số, so sánh mô hình và cảnh báo cao điểm.',
    icon: BarChart3,
    color: 'bg-emerald-50 text-emerald-600'
  }
]

const methods = [
  {
    name: 'Hồi quy tuyến tính',
    description:
      'Dự báo phụ tải bằng mô hình tuyến tính có chính quy hóa L2.',
    tags: ['GD', 'SGD', 'Mini-batch', 'Momentum'],
    icon: Activity,
    color: 'bg-blue-50 text-blue-600'
  },
  {
    name: 'Perceptron',
    description:
      'Nhận diện giờ cao điểm theo ngưỡng phân vị 90% của tập huấn luyện.',
    tags: ['PLA', 'Pocket'],
    icon: ShieldCheck,
    color: 'bg-amber-50 text-amber-600'
  },
  {
    name: 'Mạng neural nhiều lớp',
    description:
      'Khai thác quan hệ phi tuyến giữa các đặc trưng và phụ tải điện.',
    tags: ['MLP', 'Backpropagation', 'L2'],
    icon: BrainCircuit,
    color: 'bg-violet-50 text-violet-600'
  },
  {
    name: 'Xử lý và lựa chọn đặc trưng',
    description:
      'Đánh giá khả năng biểu diễn và mức đóng góp của các biến đầu vào.',
    tags: ['PCA', 'LDA', 'Fisher', 'Lasso'],
    icon: Layers3,
    color: 'bg-emerald-50 text-emerald-600'
  }
]

const sources = [
  {
    file: 'test_hourly75.csv',
    description: 'Phụ tải thực tế và dự báo từng giờ'
  },
  {
    file: 'test_weekly75.csv',
    description: 'Các chỉ số sai số theo từng tuần'
  },
  {
    file: 'test_summary75.csv',
    description: 'Kết quả tổng hợp Test A và Test B'
  },
  {
    file: 'validation_summary73.csv',
    description: 'Kết quả trên tập kiểm định'
  },
  {
    file: 'classification_comparison72.csv',
    description: 'Kết quả so sánh phân loại hai đặc trưng'
  },
  {
    file: 'split_summary.csv',
    description: 'Thông tin phân chia dữ liệu'
  }
]

function formatNumber(value: number) {
  return value.toLocaleString('vi-VN')
}

export default function About() {

  return (

    <div className="mt-7 space-y-6">

      {/* Giới thiệu đề tài */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#10233f] via-[#1c4484] to-[#147e99] p-8 text-white lg:p-10">

        <div className="absolute -right-20 -top-28 h-96 w-96 rounded-full border-[45px] border-white/5" />

        <div className="absolute -bottom-32 right-20 h-72 w-72 rounded-full border-[30px] border-white/5" />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_220px]">

          <div>

            <div className="mb-6 flex flex-wrap items-center gap-3">

              <span className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold">
                <GraduationCap size={16} />
                Học máy nâng cao
              </span>

              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold">
                Đề tài số 03
              </span>

            </div>

            <p className="text-sm font-medium tracking-wide text-blue-200">
              TRƯỜNG ĐẠI HỌC ĐIỆN LỰC
            </p>

            <p className="mt-1 text-sm text-blue-200">
               KHOA ĐIỆN TOÁN VÀ CÔNG NGHỆ SỐ NĂNG LƯỢNG
            </p>

            <h2 className="mt-5 max-w-3xl text-3xl font-extrabold leading-tight lg:text-4xl">
              Dự báo phụ tải điện hệ thống
              theo giờ cho tuần tới
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-blue-100">

              Nghiên cứu và ứng dụng các phương pháp học máy
              trong bài toán dự báo ngắn hạn phụ tải điện,
              sử dụng dữ liệu thực nghiệm của hệ thống điện
              Panama để đánh giá hiệu quả các mô hình.

            </p>

            <div className="mt-7 flex flex-wrap gap-5 border-t border-white/15 pt-6">

              <div>
                <p className="text-xs text-blue-200">
                  Nhóm thực hiện
                </p>
                <p className="mt-1 text-xl font-bold">
                  Nhóm 04
                </p>
              </div>

              <div className="border-l border-white/20 pl-5">
                <p className="text-xs text-blue-200">
                  Seed thực nghiệm
                </p>
                <p className="mt-1 text-xl font-bold">
                  2030
                </p>
              </div>

              <div className="border-l border-white/20 pl-5">
                <p className="text-xs text-blue-200">
                  Phạm vi dự báo
                </p>
                <p className="mt-1 text-xl font-bold">
                  168 giờ
                </p>
              </div>

            </div>

          </div>

          <div className="hidden flex-col items-center justify-center rounded-3xl border border-white/15 bg-white/10 p-8 text-center backdrop-blur-sm lg:flex">

            <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-white/15">

              <Zap size={65} strokeWidth={1.6} />

            </div>

            <h3 className="mt-6 text-3xl font-extrabold">
              NHÓM 4
            </h3>

            <p className="mt-3 text-sm text-blue-200">
              Dự báo phụ tải điện
            </p>

          </div>

        </div>

      </section>

      {/* Thông tin tổng quan */}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {[
          {
            title: 'Tổng số bản ghi',
            value: '48.048',
            description: 'Dữ liệu phụ tải theo giờ',
            icon: Database,
            color: 'bg-blue-50 text-blue-600'
          },
          {
            title: 'Chu kỳ dự báo',
            value: '168 giờ',
            description: '7 ngày trong mỗi tuần',
            icon: Clock,
            color: 'bg-cyan-50 text-cyan-600'
          },
          {
            title: 'Số tuần kiểm tra',
            value: '51 tuần',
            description: '37 tuần A và 14 tuần B',
            icon: CalendarDays,
            color: 'bg-violet-50 text-violet-600'
          },
          {
            title: 'Phương án dự báo',
            value: '15',
            description: 'Bao gồm CND và Baseline',
            icon: BarChart3,
            color: 'bg-emerald-50 text-emerald-600'
          }
        ].map(item => {

          const Icon = item.icon

          return (

            <div
              key={item.title}
              className={`${cardClass} p-6 transition hover:-translate-y-1 hover:shadow-md`}
            >

              <div className={`mb-4 inline-flex rounded-xl p-3 ${item.color}`}>
                <Icon size={23} />
              </div>

              <p className="text-sm font-medium text-muted">
                {item.title}
              </p>

              <h3 className="mt-3 text-3xl font-extrabold text-navy">
                {item.value}
              </h3>

              <p className="mt-3 text-xs leading-5 text-muted">
                {item.description}
              </p>

            </div>

          )

        })}

      </section>

      {/* Mục tiêu nghiên cứu */}

      <section className="grid gap-5 lg:grid-cols-2">

        <div className={`${cardClass} p-6`}>

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-50 p-3 text-brand">
              <Target size={24} />
            </div>

            <h2 className="text-lg font-bold text-navy">
              Mục tiêu nghiên cứu
            </h2>

          </div>

          <ul className="mt-5 space-y-4">

            {[
              'Dự báo phụ tải điện theo từng giờ trong tuần tiếp theo.',
              'Xây dựng và đánh giá các mô hình học máy thuộc nội dung học phần.',
              'So sánh hiệu quả của các phương pháp tối ưu và xây dựng đặc trưng.',
              'Đánh giá khả năng thích ứng trước sự thay đổi nhu cầu điện trong giai đoạn phong tỏa.',
              'Trực quan hóa kết quả dự báo và nhận diện các giờ cao điểm.'
            ].map(text => (

              <li key={text} className="flex items-start gap-3 text-sm leading-6 text-muted">

                <div className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-brand" />

                {text}

              </li>

            ))}

          </ul>

        </div>

        <div className={`${cardClass} p-6`}>

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Database size={24} />
            </div>

            <h2 className="text-lg font-bold text-navy">
              Nguồn dữ liệu
            </h2>

          </div>

          <h3 className="mt-5 font-bold leading-7 text-navy">
            Short-term electricity load forecasting
            (Panama case study)
          </h3>

          <div className="mt-5 space-y-3 text-sm">

            {[
              ['Tác giả', 'E. Aguilar Madrid'],
              ['Nền tảng', 'Mendeley Data'],
              ['Phiên bản', 'Version 1 — 2021'],
              ['Thời gian dữ liệu', '2015 – 2020'],
              ['Múi giờ', 'Panama UTC−05:00'],
              ['Đơn vị phụ tải', 'MWh'],
              ['Giấy phép', 'CC BY 4.0']
            ].map(([label, value]) => (

              <div
                key={label}
                className="flex justify-between gap-4 border-b border-slate-100 pb-3"
              >

                <span className="text-muted">
                  {label}
                </span>

                <span className="text-right font-semibold text-navy">
                  {value}
                </span>

              </div>

            ))}

          </div>

          <a
            href="https://doi.org/10.17632/byx7sztj59.1"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-brand transition hover:bg-blue-100"
          >
            Xem nguồn dữ liệu gốc
            <ExternalLink size={16} />
          </a>

        </div>

      </section>

      {/* Phân chia dữ liệu */}

      <section className={`${cardClass} p-6 lg:p-8`}>

        <h2 className="text-lg font-bold text-navy">
          Phân chia dữ liệu thực nghiệm
        </h2>

        <p className="mt-2 text-sm text-muted">
          Dữ liệu được phân chia theo thứ tự thời gian,
          không xáo trộn giữa các tập.
        </p>

        <div className="mt-7 flex h-5 overflow-hidden rounded-full">

          {dataSplits.map(split => (

            <div
              key={split.name}
              title={`${split.name}: ${formatNumber(split.hours)} giờ`}
              style={{
                backgroundColor: split.color,
                width: `${split.hours / 48048 * 100}%`
              }}
            />

          ))}

        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {dataSplits.map(split => (

            <div
              key={split.name}
              className="rounded-xl border border-line bg-slate-50/50 p-5"
            >

              <div className="flex items-center gap-2">

                <span
                  className="h-3 w-3 rounded-full"
                  style={{
                    backgroundColor: split.color
                  }}
                />

                <h3 className="font-bold text-navy">
                  {split.name}
                </h3>

              </div>

              <p className="mt-3 text-xs text-muted">
                {split.description}
              </p>

              <p
                className="mt-2 text-2xl font-extrabold"
                style={{
                  color: split.color
                }}
              >
                {formatNumber(split.hours)}
              </p>

              <p className="mt-1 text-sm text-muted">
                giờ · {split.weeks} tuần
              </p>

              <p className="mt-4 border-t border-slate-200 pt-3 text-xs leading-6 text-muted">
                {split.start} – {split.end}
              </p>

            </div>

          ))}

        </div>

        <p className="mt-5 text-xs leading-6 text-muted">

          Các khoảng thời gian bắt đầu lúc 01:00,
          gồm mốc đầu và không gồm mốc cuối.
          Sau khi tạo đặc trưng trễ và áp dụng mốc
          thông tin, tập huấn luyện cố định còn
          34.368 mẫu hợp lệ.

        </p>

      </section>

      {/* Quy trình thực hiện */}

      <section className={`${cardClass} p-6 lg:p-8`}>

        <h2 className="text-lg font-bold text-navy">
          Quy trình thực hiện đề tài
        </h2>

        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">

          {workflow.map((step, index) => {

            const Icon = step.icon

            return (

              <div
                key={step.title}
                className="relative rounded-2xl border border-line p-5 transition hover:border-blue-200 hover:bg-blue-50/20"
              >

                <div className="flex items-center justify-between">

                  <div className={`rounded-xl p-3 ${step.color}`}>
                    <Icon size={24} />
                  </div>

                  <span className="text-sm font-bold text-slate-400">
                    Bước {index + 1}
                  </span>

                </div>

                <h3 className="mt-5 font-bold text-navy">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-muted">
                  {step.description}
                </p>

                {index < workflow.length - 1 && (

                  <ArrowRight
                    size={17}
                    className="absolute bottom-5 right-5 text-slate-300"
                  />

                )}

              </div>

            )

          })}

        </div>

      </section>

      {/* Phương pháp học máy */}

      <section>

        <div className="mb-5">

          <h2 className="text-xl font-bold text-navy">
            Các phương pháp được triển khai
          </h2>

        </div>

        <div className="grid gap-5 md:grid-cols-2">

          {methods.map(method => {

            const Icon = method.icon

            return (

              <div
                key={method.name}
                className={`${cardClass} p-6`}
              >

                <div className="flex items-start gap-4">

                  <div className={`shrink-0 rounded-2xl p-4 ${method.color}`}>
                    <Icon size={26} />
                  </div>

                  <div>

                    <h3 className="font-bold text-navy">
                      {method.name}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-muted">
                      {method.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">

                      {method.tags.map(tag => (

                        <span
                          key={tag}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${method.color}`}
                        >
                          {tag}
                        </span>

                      ))}

                    </div>

                  </div>

                </div>

              </div>

            )

          })}

        </div>

      </section>

      {/* Quy tắc đánh giá */}

      <section className="grid gap-5 lg:grid-cols-2">

        <div className={`${cardClass} p-6`}>

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-50 p-3 text-brand">
              <ShieldCheck size={24} />
            </div>

            <h2 className="text-lg font-bold text-navy">
              Quy tắc thực nghiệm
            </h2>

          </div>

          <div className="mt-5 rounded-xl bg-[#f0f5ff] p-5">

            <p className="text-xs font-semibold text-brand">
              Mốc thông tin cho phép
            </p>

            <p className="mt-3 text-center text-2xl font-bold text-navy">
              c = s − 72 giờ
            </p>

            <p className="mt-3 text-sm leading-6 text-muted">
              Với s là thời điểm bắt đầu tuần dự báo,
              chỉ được sử dụng phụ tải có thời điểm
              nguồn nhỏ hơn c.
            </p>

          </div>

          <ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-6 text-muted">

            <li>
              Chuẩn hóa dữ liệu dựa trên tập huấn luyện.
            </li>

            <li>
              Lựa chọn tham số bằng tập Validation.
            </li>

            <li>
              Đánh giá riêng biệt Test A và Test B.
            </li>

            <li>
              Không lựa chọn lại mô hình dựa trên
              kết quả tập kiểm tra cuối.
            </li>

          </ul>

        </div>

        <div className={`${cardClass} p-6`}>

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <BarChart3 size={24} />
            </div>

            <h2 className="text-lg font-bold text-navy">
              Các chỉ số đánh giá
            </h2>

          </div>

          <div className="mt-6 space-y-4">

            {[
              ['MAPE', 'Sai số phần trăm tuyệt đối trung bình', 'Hồi quy'],
              ['MAE', 'Sai số tuyệt đối trung bình', 'Hồi quy'],
              ['RMSE', 'Căn sai số bình phương trung bình', 'Hồi quy'],
              ['F1-score', 'Trung bình điều hòa của Precision và Recall', 'Phân loại'],
              ['Accuracy', 'Tỷ lệ dự báo đúng trên tổng số mẫu', 'Phân loại']
            ].map(([name, description, type]) => (

              <div
                key={name}
                className="flex items-center gap-3 border-b border-slate-100 pb-4"
              >

                <span className="min-w-[85px] rounded-lg bg-blue-50 p-2 text-center text-xs font-bold text-brand">
                  {name}
                </span>

                <div className="flex-1">

                  <p className="text-sm font-medium text-navy">
                    {description}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {type}
                  </p>

                </div>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* Công nghệ */}

      <section className={`${cardClass} p-6`}>

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-blue-50 p-3 text-brand">
            <Code2 size={24} />
          </div>

          <h2 className="text-lg font-bold text-navy">
            Công nghệ sử dụng
          </h2>

        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">

          {[
            ['Python', 'Xử lý và thực nghiệm'],
            ['NumPy', 'Cài đặt thuật toán'],
            ['Pandas', 'Xử lý dữ liệu'],
            ['Scikit-learn', 'Đối chiếu và xử lý đặc trưng'],
            ['PyTorch', 'Đối chứng mạng MLP'],
            ['React + TypeScript', 'Giao diện hệ thống'],
            ['Tailwind CSS', 'Thiết kế giao diện'],
            ['Recharts', 'Trực quan hóa kết quả']
          ].map(([name, desc]) => (

            <div
              key={name}
              className="rounded-xl border border-line bg-slate-50/60 p-4"
            >

              <h3 className="font-bold text-navy">
                {name}
              </h3>

              <p className="mt-2 text-xs leading-5 text-muted">
                {desc}
              </p>

            </div>

          ))}

        </div>

      </section>

      {/* Dữ liệu dùng trong demo */}

      <section className={`${cardClass} p-6`}>

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <FileText size={24} />
          </div>

          <div>

            <h2 className="text-lg font-bold text-navy">
              Nguồn kết quả trên giao diện
            </h2>

            <p className="mt-1 text-sm text-muted">
              Các bảng được xuất từ notebook HMNC_De3.ipynb
            </p>

          </div>

        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">

          {sources.map(source => (

            <div
              key={source.file}
              className="flex items-start gap-3 rounded-xl border border-line p-4"
            >

              <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
                <FileText size={20} />
              </div>

              <div className="min-w-0">

                <p className="break-all text-sm font-semibold text-navy">
                  {source.file}
                </p>

                <p className="mt-2 text-xs leading-5 text-muted">
                  {source.description}
                </p>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* Phạm vi và giới hạn */}

      <section className="rounded-2xl border border-amber-100 bg-amber-50/70 p-6">

        <div className="flex items-start gap-4">

          <AlertCircle
            size={24}
            className="mt-0.5 shrink-0 text-amber-600"
          />

          <div>

            <h2 className="font-bold text-navy">
              Phạm vi ứng dụng và giới hạn
            </h2>

            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">

              <li>
                Giao diện trực quan hóa kết quả đã xuất từ
                notebook, không thực hiện huấn luyện lại
                mô hình khi người dùng chọn xem kết quả.
              </li>

              <li>
                Các phương án sử dụng thời tiết hoàn hảo
                thuộc kịch bản giả định.
              </li>

              <li>
                Hiệu quả dự báo có thể thay đổi khi nhu cầu
                điện biến động bất thường.
              </li>

              <li>
                Báo cáo nguồn chưa xác nhận việc chạy lại
                toàn bộ notebook từ đầu trong thời gian
                dưới 60 phút.
              </li>

              <li>
                Hệ thống được xây dựng phục vụ mục đích
                học tập và đánh giá thực nghiệm.
              </li>

            </ul>

          </div>

        </div>

      </section>

      {/* Footer */}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-5 text-xs text-muted">

        <p>
          Nhóm 04 · Học máy nâng cao · Đề tài số 03
        </p>

        <p>
           KHOA ĐIỆN TOÁN VÀ CÔNG NGHỆ SỐ NĂNG LƯỢNG — Đại học Điện lực
        </p>

      </footer>

    </div>

  )
}
