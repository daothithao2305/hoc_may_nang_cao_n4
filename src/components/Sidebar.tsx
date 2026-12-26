import {
  Zap,
  LayoutGrid,
  LineChart,
  BarChart3,
  Timer,
  Info,
  GraduationCap
} from 'lucide-react'

export type Page =
  | 'overview'
  | 'forecast'
  | 'comparison'
  | 'peak'
  | 'about'

const menuItems = [
  {
    id: 'overview',
    label: 'Tổng quan',
    icon: LayoutGrid
  },
  {
    id: 'forecast',
    label: 'Dự báo 168 giờ',
    icon: LineChart
  },
  {
    id: 'comparison',
    label: 'So sánh mô hình',
    icon: BarChart3
  },
  {
    id: 'peak',
    label: 'Cảnh báo cao điểm',
    icon: Timer
  },
  {
    id: 'about',
    label: 'Thông tin đề tài',
    icon: Info
  }
] as const

type SidebarProps = {
  activePage: Page
  onChange: (page: Page) => void
}

export default function Sidebar({
  activePage,
  onChange
}: SidebarProps) {
  return (
    <aside className="w-full lg:w-[248px] lg:min-h-screen
                      lg:fixed lg:left-0 lg:top-0 lg:bottom-0
                      bg-navy text-white flex flex-col">

      {/* Logo */}
      <div className="flex items-center gap-3
                      px-6 py-6 border-b border-white/10">

        <div className="bg-brand p-3 rounded-xl">
          <Zap size={24} />
        </div>

        <div>
          <h1 className="text-xl font-extrabold">
  NHÓM <span className="text-blue-400">4</span>
</h1>

<p className="text-xs text-slate-300 mt-1">
  Dự báo phụ tải điện
</p>
        </div>

      </div>

      {/* Menu */}
      <nav className="px-3 py-6">

        <p className="text-xs uppercase tracking-wider
                      text-slate-400 font-semibold
                      px-3 mb-3">
          Không gian phân tích
        </p>

        <div className="space-y-2">

          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id

            return (
              <button
                key={item.id}
                onClick={() => onChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3
                  w-full px-4 py-3 rounded-lg text-left
                  transition-colors duration-200
                  ${
                    isActive
                      ? 'bg-[#213d73] text-white font-semibold'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
              >
                <Icon size={20} />

                <span>{item.label}</span>
              </button>
            )
          })}

        </div>

      </nav>

      {/* Thông tin học phần */}
      <div className="mt-auto p-4">
        <div className="flex items-center gap-3
                        bg-[#192c4e] border border-white/10
                        rounded-xl p-4">

          <GraduationCap
            size={24}
            className="text-blue-300"
          />

          <div>
            <p className="font-semibold">
              Học máy nâng cao
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Nhóm 04
            </p>
          </div>

        </div>
      </div>

    </aside>
  )
}