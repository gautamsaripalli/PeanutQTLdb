import { FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BarChart3, Check, Copy, Dna, Download, Flame, Map as MapIcon, Search, Sprout } from 'lucide-react'
import { dataUrl } from '../lib/dataUrl'
import CountUp from '../components/CountUp'
import NewsList from '../components/NewsList'
import { useNews } from '../lib/news'
import { TRAIT_COLORS } from '../lib/map'

const BASE = import.meta.env.BASE_URL

// What people come to do, in their words, each with a worked example.
const TASKS = [
  { icon: Sprout, title: 'Find QTL for a trait', text: 'All QTL and GWAS hits for a trait, on a chromosome if you like.', to: '/search?trait=Fungal%20disease%20resistance', example: 'fungal disease resistance' },
  { icon: Dna, title: 'Look up a gene or region', text: 'What maps to a gene or interval, and which genes sit inside.', to: '/search?q=A05%3A107-108%20Mb', example: 'A05, 107 to 108 Mb' },
  { icon: BarChart3, title: 'Rank candidate genes', text: 'Genes of a QTL ranked by expression in the right tissue and annotation.', to: '/expression?region=A05%3A107000000-108000000&label=A05%20hotspot&trait=Yield%20and%20pod%20traits', example: 'the A05 hotspot' },
  { icon: Flame, title: 'See QTL hotspots', text: 'Regions where more independent studies found QTL than chance would give.', to: '/hotspots', example: 'open the hotspot' },
  { icon: MapIcon, title: 'Browse the genome map', text: 'Every QTL drawn on the 20 chromosomes, coloured by trait.', to: '/map', example: 'ideogram, circos, landscape' },
  { icon: Download, title: 'Download the data', text: 'Every table as a CSV file for Excel, R or Python.', to: '/downloads', example: 'QTL, meta-QTL, genes, hotspots' },
]

const EXAMPLES = ['Late leaf spot', 'Oleic acid', 'IPAHM103', 'A05:107-108 Mb', 'Ah05g391100', 'Aflatoxin']

const CITATION = 'PeanutQTLdb v1.0: a curated database of peanut QTL, GWAS associations and meta-QTL on the Tifrunner gnm2 genome, part of the PlantQTLdb consortium. https://chibba.agtec.uga.edu/PlantQTLdb (manuscript in preparation; until it appears, please cite the original studies and PeanutBase).'

type Stats = { qtl: number; gwas: number; mqtl: number; placed: number; studies: number; traits: [string, number][] }
const EMPTY: Stats = { qtl: 0, gwas: 0, mqtl: 0, placed: 0, studies: 0, traits: [] }

export default function Home() {
  const news = useNews()
  const [loaded, setStats] = useState<Stats | null>(null)
  const stats = loaded ?? EMPTY
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [copied, setCopied] = useState(false)
  const [hs, setHs] = useState<{ n_hotspots: number; by_chromosome: Record<string, number> } | null>(null)
  useEffect(() => { fetch(dataUrl('home_stats.json')).then((r) => r.json()).then(setStats).catch(() => {}) }, [])
  useEffect(() => { fetch(`${BASE}data/hotspots_summary.json`).then((r) => r.json()).then(setHs).catch(() => {}) }, [])

  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search')
  }
  const copyCitation = async () => {
    try { await navigator.clipboard.writeText(CITATION); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch {}
  }
  const n = (v: number) => (!loaded ? '…' : v.toLocaleString())

  return (
    <div className="space-y-14">
      {/* SEARCH FIRST */}
      <section className="relative overflow-hidden rounded-2xl px-4 shadow-sm sm:px-6">
        <img src={`${BASE}images/peanut-field.jpg`} alt="Harvested peanut plants with pods" className="hero-drift absolute inset-0 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-green-950/85 via-green-900/70 to-green-950/85" />
        <a href="https://commons.wikimedia.org/wiki/File:Peanut_Plant_Harvest_-_49234850307.jpg" target="_blank" rel="noreferrer"
          className="absolute bottom-2 right-3 z-10 text-[11px] text-white/70 hover:text-white">Photo: Alabama Extension, Wikimedia Commons (CC0)</a>
        <div className="relative mx-auto max-w-4xl py-14 text-center sm:py-20 2xl:py-24">
          <h1 className="hero-rise text-4xl font-extrabold tracking-tight text-white drop-shadow sm:text-5xl xl:text-6xl">
            Oil, pods and leaf spot <span className="text-green-300">across two peanut subgenomes</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-white/90">
            {n(stats.qtl + stats.gwas)} published loci, {n(stats.placed)} of them placed on the Tifrunner genome, from high-oleic seed to resistance against leaf spot and rust.
          </p>
          <form onSubmit={onSearch} className="mx-auto mt-8 flex max-w-2xl items-center gap-2 rounded-xl border-2 border-wheat-200 bg-white p-2 shadow-lg shadow-wheat-900/5 transition focus-within:border-green-500">
            <Search className="ml-2 h-5 w-5 flex-shrink-0 text-wheat-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} autoFocus
              placeholder="Type a trait, gene, marker or region…"
              className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-base outline-none placeholder:text-wheat-400" aria-label="Search PeanutQTLdb" />
            <button type="submit" className="btn-primary px-5 py-2.5 text-base">Search</button>
          </form>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
            <span className="py-1 text-white/80">Try:</span>
            {EXAMPLES.map((t) => (
              <button key={t} onClick={() => navigate(`/search?q=${encodeURIComponent(t)}`)}
                className="rounded-full border border-white/30 bg-white/15 px-3 py-1 font-medium text-white backdrop-blur transition hover:bg-white hover:text-green-800">{t}</button>
            ))}
          </div>
        </div>
      </section>

      {/* COUNTS */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {([
          ['QTL', stats.qtl, '/search?type=QTL'],
          ['GWAS associations', stats.gwas, '/search?type=GWAS'],
          ['Meta-QTL', stats.mqtl, '/data/metaqtl'],
          ['On the genome', stats.placed, '/map'],
          ['Studies', stats.studies, '/publications'],
        ] as [string, number, string][]).filter(([, v]) => !loaded || v > 0).map(([label, v, to]) => (
          <Link key={label} to={to} className="card card-hover p-4 text-center">
            <div className="text-3xl font-extrabold tabular-nums text-wheat-900 xl:text-4xl">{!loaded ? '…' : <CountUp value={v} />}</div>
            <div className="mt-0.5 text-sm text-wheat-500">{label}</div>
          </Link>
        ))}
      </section>

      {/* TASKS */}
      <section>
        <h2 className="text-2xl font-bold text-wheat-900">Start from the peanut plant</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 min-[2400px]:grid-cols-6">
          {TASKS.map(({ icon: Icon, title, text, to, example }) => (
            <Link key={title} to={to} className="card card-hover group flex gap-4">
              <span className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-xl bg-green-50 text-green-600"><Icon className="h-5 w-5" /></span>
              <div>
                <h3 className="font-bold text-wheat-900 group-hover:text-green-700">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-wheat-600">{text}</p>
                <p className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-green-700">{to === '/hotspots' && hs ? `${hs.n_hotspots} hotspot${hs.n_hotspots === 1 ? '' : 's'}, on ${Object.keys(hs.by_chromosome).join(', ')}` : example} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* TRAITS */}
      <section>
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold text-wheat-900">What peanut studies mapped</h2>
          <Link to="/statistics" className="text-sm font-semibold text-green-700 hover:underline">All statistics</Link>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {stats.traits.map(([name, count]) => (
            <Link key={name} to={`/search?trait=${encodeURIComponent(name)}`}
              className="flex items-center gap-3 rounded-xl border border-wheat-200 bg-white px-4 py-3 transition hover:border-green-400 hover:bg-green-50/40">
              <span className="h-3 w-3 flex-shrink-0 rounded-full" style={{ background: TRAIT_COLORS[name as keyof typeof TRAIT_COLORS] ?? '#888' }} />
              <span className="flex-1 font-medium text-wheat-800">{name}</span>
              <span className="text-sm tabular-nums text-wheat-500">{count.toLocaleString()}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* PGDD */}
      <section className="flex flex-col items-start gap-5 rounded-2xl border border-green-200 bg-green-50 p-6 sm:flex-row sm:items-center">
        <img src={`${BASE}images/logos/pgdd.png`} alt="PGDD 2.0" className="h-14 w-auto rounded-lg bg-white p-2" loading="lazy" />
        <div className="flex-1">
          <h2 className="text-lg font-bold text-wheat-900">An A copy and a B copy</h2>
          <p className="mt-1 text-sm leading-relaxed text-wheat-700">
            Cultivated peanut joined two wild species, so most genes come as an A and a B copy. Gene cards show where each sits in the wild progenitors and other Arachis genomes in PGDD 2.0.
          </p>
        </div>
        <a className="btn" href="https://chibba.agtec.uga.edu/" target="_blank" rel="noreferrer">Visit PGDD 2.0</a>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        {news.items.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-wheat-900">News</h2>
            <div className="card mt-4 px-5 py-1"><NewsList items={news.items.slice(0, 3)} /></div>
          </section>
        )}
        <section>
          <h2 className="text-xl font-bold text-wheat-900">How to cite</h2>
          <div className="card mt-4">
            <p className="text-sm leading-relaxed text-wheat-700">{CITATION}</p>
            <button className="btn-primary mt-4" onClick={copyCitation}>
              {copied ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> Copy citation</>}
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
