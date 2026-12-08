import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

import {
  ShieldCheck,
  ShieldAlert,
  BrainCircuit,
  ScanSearch,
  ChartNoAxesCombined,
  Copy,
  Star,
  ArrowRight,
  Sparkles,
  MessageSquare,
  UploadCloud
} from 'lucide-react'

const features = [
  {
    icon: BrainCircuit,
    title: 'AI Review Classification',
    description:
      'Identify original-like and generated-like review patterns using machine learning.'
  },
  {
    icon: MessageSquare,
    title: 'Sentiment Intelligence',
    description:
      'Understand positive, negative and neutral customer opinions.'
  },
  {
    icon: ScanSearch,
    title: 'Explainable AI',
    description:
      'Explore the words and patterns influencing model predictions.'
  },
  {
    icon: Copy,
    title: 'Duplicate Detection',
    description:
      'Discover identical and highly similar reviews across datasets.'
  },
  {
    icon: ShieldAlert,
    title: 'Risk Intelligence',
    description:
      'Combine multiple review signals to prioritize manual investigation.'
  },
  {
    icon: ChartNoAxesCombined,
    title: 'Product Pain Points',
    description:
      'Uncover recurring complaints and product improvement opportunities.'
  },
  {
    icon: Star,
    title: 'Rating Impact Analysis',
    description:
      'Explore how downweighting flagged reviews affects average ratings.'
  },
  {
    icon: UploadCloud,
    title: 'Bulk CSV Analytics',
    description:
      'Process multiple reviews and generate comprehensive intelligence reports.'
  }
]


export default function Landing() {

  return (

    <div className="min-h-screen overflow-hidden bg-[#080b14] text-white">

      {/* NAVIGATION */}

      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#080b14]/80 backdrop-blur-xl">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link to="/" className="flex items-center gap-3">

            <div className="rounded-xl bg-violet-500/15 p-2.5">

              <ShieldCheck
                size={26}
                className="text-violet-400"
              />

            </div>

            <span className="text-xl font-bold tracking-tight">

              ReviewShield
              <span className="text-violet-400"> AI</span>

            </span>

          </Link>

          <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex">

            <a href="#features" className="hover:text-white">
              Features
            </a>

            <a href="#how-it-works" className="hover:text-white">
              How it works
            </a>

          </div>

          <Link
            to="/dashboard"
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold transition hover:bg-violet-500"
          >

            Launch App
            <ArrowRight size={16} />

          </Link>

        </div>

      </nav>


      {/* HERO SECTION */}

      <section className="relative mx-auto max-w-7xl px-6 pb-24 pt-24 text-center md:pt-32">

        {/* Background glow */}

        <div className="pointer-events-none absolute left-1/2 top-10 h-[450px] w-[450px] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[120px]" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >

          <div className="mb-10 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-xs font-medium tracking-wider text-violet-300">

            <Sparkles size={15} />

            NEXT-GENERATION REVIEW INTELLIGENCE

          </div>


          {/* Animated shield */}

          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            className="relative mx-auto mb-12 flex h-40 w-40 items-center justify-center"
          >

            <div className="absolute inset-0 rounded-full border border-violet-500/20" />

            <div className="absolute -inset-5 rounded-full border border-dashed border-violet-500/20" />

            <div className="absolute inset-5 rounded-3xl bg-violet-600/20 blur-xl" />

            <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-violet-400/30 bg-[#181329] shadow-2xl shadow-violet-600/20">

              <ShieldCheck
                size={65}
                strokeWidth={1.5}
                className="text-violet-300"
              />

            </div>

          </motion.div>


          <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl lg:text-8xl">

            See beyond the stars.

            <span className="mt-2 block bg-gradient-to-r from-violet-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">

              Discover the signals.

            </span>

          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-slate-400">

            AI-powered review analysis, explainable risk
            detection and actionable product intelligence.
            Understand what your customer reviews are
            really telling you.

          </p>


          <div className="mt-10 flex flex-wrap justify-center gap-4">

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-3 rounded-xl bg-violet-600 px-7 py-4 font-semibold shadow-lg shadow-violet-600/20 transition hover:bg-violet-500"
            >

              Launch Dashboard
              <ArrowRight size={20} />

            </Link>

            <a
              href="#features"
              className="rounded-xl border border-white/15 bg-white/5 px-7 py-4 font-medium transition hover:bg-white/10"
            >

              Explore Features

            </a>

          </div>

        </motion.div>

      </section>


      {/* PLATFORM STATISTICS */}

      <section className="border-y border-white/10 bg-white/[0.02]">

        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-12 text-center sm:grid-cols-3">

          {[
            {
              value: '8',
              label: 'Intelligence Modules'
            },
            {
              value: '1,000',
              label: 'Reviews Per Batch'
            },
            {
              value: 'XAI',
              label: 'Explainable Insights'
            }
          ].map((item) => (

            <div key={item.label}>

              <h2 className="text-4xl font-bold text-violet-300">
                {item.value}
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                {item.label}
              </p>

            </div>

          ))}

        </div>

      </section>


      {/* FEATURES SECTION */}

      <section
        id="features"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-24"
      >

        <div className="mb-14 text-center">

          <p className="mb-4 text-sm font-semibold tracking-widest text-violet-400">

            PLATFORM CAPABILITIES

          </p>

          <h2 className="text-4xl font-bold md:text-5xl">

            Intelligence at every layer.

          </h2>

          <p className="mt-5 text-slate-400">

            One platform. Multiple intelligence engines.

          </p>

        </div>


        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {features.map((feature, index) => (

            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -6 }}
              className="group rounded-2xl border border-white/10 bg-[#111624] p-6 transition hover:border-violet-500/40"
            >

              <div className="mb-6 inline-flex rounded-xl bg-violet-500/10 p-3">

                <feature.icon
                  size={27}
                  className="text-violet-400"
                />

              </div>

              <h3 className="mb-3 text-lg font-semibold">

                {feature.title}

              </h3>

              <p className="text-sm leading-relaxed text-slate-400">

                {feature.description}

              </p>

            </motion.div>

          ))}

        </div>

      </section>


      {/* HOW IT WORKS */}

      <section
        id="how-it-works"
        className="scroll-mt-24 border-y border-white/10 bg-[#0d111e] px-6 py-24"
      >

        <div className="mx-auto max-w-6xl">

          <div className="mb-14 text-center">

            <p className="mb-4 text-sm font-semibold tracking-widest text-violet-400">

              SIMPLE WORKFLOW

            </p>

            <h2 className="text-4xl font-bold">

              From reviews to intelligence.

            </h2>

          </div>

          <div className="grid gap-6 md:grid-cols-3">

            {[
              {
                number: '01',
                icon: UploadCloud,
                title: 'Submit Reviews',
                description:
                  'Enter an individual review or upload a CSV dataset.'
              },
              {
                number: '02',
                icon: BrainCircuit,
                title: 'AI Analysis',
                description:
                  'Our ML and NLP engines extract review intelligence.'
              },
              {
                number: '03',
                icon: ChartNoAxesCombined,
                title: 'Explore Insights',
                description:
                  'Investigate risk indicators, customer sentiment and product complaints.'
              }
            ].map((step) => (

              <div
                key={step.number}
                className="rounded-2xl border border-white/10 bg-[#111624] p-8"
              >

                <span className="text-4xl font-bold text-violet-500/40">

                  {step.number}

                </span>

                <step.icon
                  size={32}
                  className="my-6 text-violet-400"
                />

                <h3 className="mb-3 text-xl font-semibold">

                  {step.title}

                </h3>

                <p className="text-sm leading-relaxed text-slate-400">

                  {step.description}

                </p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* CALL TO ACTION */}

      <section className="mx-auto max-w-6xl px-6 py-24">

        <div className="rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-950/50 to-[#111624] px-8 py-16 text-center">

          <ShieldCheck
            size={48}
            className="mx-auto mb-6 text-violet-400"
          />

          <h2 className="text-4xl font-bold">

            Make every review count.

          </h2>

          <p className="mx-auto mt-5 max-w-xl text-slate-400">

            Explore review patterns and turn customer
            feedback into actionable insights.

          </p>

          <Link
            to="/dashboard"
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-violet-600 px-7 py-4 font-semibold transition hover:bg-violet-500"
          >

            Get Started
            <ArrowRight size={20} />

          </Link>

        </div>

      </section>


      {/* FOOTER */}

      <footer className="border-t border-white/10 px-6 py-10">

        <div className="mx-auto max-w-7xl">

          <div className="flex flex-wrap items-center justify-between gap-5">

            <div className="flex items-center gap-3">

              <ShieldCheck
                size={25}
                className="text-violet-400"
              />

              <span className="font-semibold">

                ReviewShield AI

              </span>

            </div>

            <p className="text-sm text-slate-500">

              Built with React, FastAPI and Machine Learning.

            </p>

          </div>

          <p className="mt-6 text-xs leading-relaxed text-slate-500">

            ReviewShield AI provides heuristic risk indicators
            for investigation support. Its predictions do not
            establish that a review is fraudulent.

          </p>

        </div>

      </footer>

    </div>

  )
}
