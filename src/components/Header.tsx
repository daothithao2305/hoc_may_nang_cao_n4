import { ChevronRight, Database } from 'lucide-react'

type HeaderProps = {
  title: string
  dataLoaded: boolean
}

export default function Header({
  title,
  dataLoaded
}: HeaderProps) {

  return (
    <header className="min-h-[65px] bg-white
                       border-b border-line
                       flex flex-wrap items-center
                       justify-between gap-3 px-8 py-3">

      <div className="flex items-center gap-3">

        <span className="text-muted">
          Không gian phân tích
        </span>

        <ChevronRight
          size={16}
          className="text-slate-400"
        />

        <span className="font-semibold text-ink">
          {title}
        </span>

      </div>

      <div className={`flex items-center gap-2
                      rounded-full px-4 py-2
                      ${
                        dataLoaded
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}>

        <Database size={15} />

        <span className="text-xs font-semibold">
          {
            dataLoaded
              ? 'Dữ liệu thực nghiệm'
              : 'Chưa kết nối dữ liệu'
          }
        </span>

      </div>

    </header>
  )
}