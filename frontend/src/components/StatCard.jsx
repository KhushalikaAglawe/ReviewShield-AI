
import { motion } from 'framer-motion'

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color = '#a78bfa'
}) {

  return (

    <motion.div

      initial={{ opacity: 0, y: 15 }}

      animate={{ opacity: 1, y: 0 }}

      whileHover={{ y: -4 }}

      className="rounded-2xl border border-white/10 bg-[#111624] p-5"

    >

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm text-slate-400">
          {title}
        </p>

        <div
          className="rounded-xl p-3"
          style={{
            backgroundColor: `${color}15`
          }}
        >

          <Icon
            size={23}
            style={{ color }}
          />

        </div>

      </div>

      <h2 className="mt-4 text-3xl font-bold tracking-tight">

        {value}

      </h2>

      <p className="mt-2 text-xs leading-relaxed text-slate-500">

        {description}

      </p>

    </motion.div>

  )

}
