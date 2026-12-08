
import Sidebar from '../components/Sidebar'

export default function DashboardLayout({ children }) {

  return (

    <div className="min-h-screen bg-[#080b14] text-white">

      <div className="flex flex-col lg:flex-row">

        <Sidebar />

        <main className="min-w-0 flex-1 p-5 md:p-8">

          {children}

        </main>

      </div>

    </div>

  )

}
