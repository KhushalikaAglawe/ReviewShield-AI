
import { NavLink, Link } from 'react-router-dom'

import {
  ShieldCheck,
  LayoutDashboard,
  ScanSearch,
  UploadCloud,
  ShieldAlert,
  ChartNoAxesCombined,
  FileText,
  ArrowLeft
} from 'lucide-react'

const navigation = [
  {
    name: 'Overview',
    icon: LayoutDashboard,
    path: '/dashboard',
    ready: true
  },
  {
    name: 'Review Analyzer',
    icon: ScanSearch,
    path: '/analyze',
    ready: true
  },
  {
    name: 'Bulk Analysis',
    icon: UploadCloud,
    path: '/bulk',
    ready: true
  },
  {
    name: 'Risk Intelligence',
    icon: ShieldAlert,
    path: '/risk',
    ready: true
  },
  {
    name: 'Product Insights',
    icon: ChartNoAxesCombined,
    path: '/insights',
    ready: true
  },
  {
    name: 'Reports',
    icon: FileText,
    path: '/reports',
    ready: true
  }
]

export default function Sidebar() {

  return (

    <aside className="flex w-full shrink-0 flex-col border-r border-white/10 bg-[#101522] p-5 lg:sticky lg:top-0 lg:h-screen lg:w-64">

      <Link
        to="/"
        className="mb-10 flex items-center gap-3"
      >

        <div className="rounded-xl bg-violet-500/15 p-2.5">

          <ShieldCheck
            size={28}
            className="text-violet-400"
          />

        </div>

        <div>

          <h1 className="font-bold">
            ReviewShield AI
          </h1>

          <p className="text-xs text-slate-500">
            Intelligence Platform
          </p>

        </div>

      </Link>

      <p className="mb-4 px-3 text-xs font-semibold tracking-widest text-slate-500">

        WORKSPACE

      </p>

      <nav className="space-y-2">

        {navigation.map((item) => {

          const Icon = item.icon

          if (!item.ready) {

            return (

              <div
                key={item.name}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-500"
              >

                <Icon size={19} />

                {item.name}

                <span className="ml-auto text-[10px]">
                  Soon
                </span>

              </div>

            )

          }

          return (

            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-violet-500/15 text-violet-300'
                    : 'text-slate-400 hover:bg-white/5'
                }`
              }
            >

              <Icon size={19} />

              {item.name}

            </NavLink>

          )

        })}

      </nav>

      <div className="mt-auto pt-10">

        <div className="rounded-xl border border-white/10 bg-white/5 p-4">

          <p className="text-sm font-medium">
            ReviewShield AI
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Intelligence Engine v1.0
          </p>

        </div>

        <Link
          to="/"
          className="mt-5 flex items-center gap-3 px-3 text-sm text-slate-400 hover:text-white"
        >

          <ArrowLeft size={18} />

          Back to Home

        </Link>

      </div>

    </aside>

  )

}
