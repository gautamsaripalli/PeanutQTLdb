import { FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Copy, Search } from 'lucide-react'
import { dataUrl } from '../lib/dataUrl'
import CountUp from '../components/CountUp'
import NewsList from '../components/NewsList'
import { useNews } from '../lib/news'
import PeanutPlant from '../components/PeanutPlant'
import SubgenomePairs from '../components/SubgenomePairs'

const BASE = import.meta.env.BASE_URL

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

  const below = (
    <>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
        {([['QTL', stats.qtl, '/search?type=QTL'], ['GWAS loci', stats.gwas, '/search?type=GWAS'], ['Meta-QTL', stats.mqtl, '/data/metaqtl'], ['Studies', stats.studies, '/publications']] as [string, number, string][]).map(([l, v, to]) => (
          <Link key={l} to={to} className="group"><dd className="font-serif text-3xl font-extrabold tabular-nums">{!loaded ? '…' : <CountUp value={v} />}</dd><dt className="text-[15px] text-white/80 group-hover:text-white group-hover:underline">{l}</dt></Link>
        ))}
      </dl>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]"><span className="text-white/75">Try</span>
        {EXAMPLES.map((t) => <button key={t} onClick={() => navigate(`/search?q=${encodeURIComponent(t)}`)} className="py-1.5 underline decoration-white/40 underline-offset-4 hover:decoration-white">{t}</button>)}
      </p>
    </>
  )

  return (
    <div className="-mx-4 -mt-6 sm:-mx-6 lg:-mx-10 lg:-mt-8 2xl:-mx-14">
      {/* the plant, cut at the soil line; every part opens its own loci */}
      <section className="soil-line">
        <div className="mx-auto grid max-w-[1500px] lg:h-[720px] lg:grid-cols-[minmax(0,1fr)_minmax(0,760px)]">
          <div className="bg-[#e6eff0] px-5 pb-8 pt-10 sm:px-8 lg:grid lg:grid-rows-[400px_320px] lg:bg-transparent lg:p-0 lg:pl-12 lg:pr-4">
            <div className="flex flex-col justify-center">
              <h1 className="font-serif text-4xl font-extrabold leading-[1.05] text-wheat-900 sm:text-5xl xl:text-[3.6rem]">Peanut loci, above and below ground</h1>
              <p className="mt-4 max-w-xl text-lg text-wheat-700">Flowers open in the air and pods fill in the soil. Choose a part of the plant, or search {n(stats.qtl + stats.gwas)} published loci.</p>
              <form onSubmit={onSearch} className="mt-6 flex max-w-xl border-b-[3px] border-wheat-900 bg-white">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Trait, gene, marker or region" aria-label="Search PeanutQTLdb" className="h-14 min-w-0 flex-1 bg-transparent px-4 text-lg outline-none" />
                <button type="submit" className="flex w-16 items-center justify-center bg-green-600 text-white hover:bg-green-700" aria-label="Search"><Search className="h-6 w-6" /></button>
              </form>
            </div>
            <div className="hidden flex-col justify-center gap-6 text-white lg:flex">{below}</div>
          </div>
          <PeanutPlant counts={Object.fromEntries(stats.traits)} />
          <div className="space-y-6 bg-green-900 px-5 pb-10 pt-4 text-white sm:px-8 lg:hidden">{below}</div>
        </div>
      </section>

      <div className="mx-auto max-w-[1500px] space-y-16 px-5 py-14 sm:px-8 lg:px-12">
      <section>
        <h2 className="font-serif text-3xl font-extrabold text-wheat-900">Two genomes, back to back</h2>
        <p className="mb-6 mt-2 max-w-3xl text-lg text-wheat-600">Cultivated peanut carries the A and B chromosomes of two wild species. Bars count the studies that map a trait to each stretch. Select one to open its loci.</p>
        <SubgenomePairs />
      </section>

      <section className="grid gap-x-12 gap-y-8 border-t-[3px] border-wheat-900 pt-8 md:grid-cols-3">
        {([
          ['Who are its parents?', 'Trace a cultivar through its crosses, from the Georgia releases to the ICRISAT lines.', '/pedigree', 'Open the pedigrees'],
          ['Which gene is it?', 'Rank the genes under a QTL by where they are expressed and what they are annotated to do.', '/expression?region=B09%3A155000000-156000000&label=B09%20hotspot&trait=Oil%20and%20fatty%20acids', 'Rank the B09 hotspot'],
          ['Where do studies agree?', hs ? `${hs.n_hotspots} regions are reported by more independent studies than chance allows.` : 'Regions reported by more studies than chance allows.', '/hotspots', 'See the hotspots'],
        ] as [string, string, string, string][]).map(([t, d, to, l]) => (
          <div key={t}><h3 className="font-serif text-xl font-bold text-wheat-900">{t}</h3><p className="mt-1 text-wheat-600">{d}</p><Link to={to} className="mt-3 inline-block py-1 font-semibold text-green-700 underline underline-offset-4 hover:text-green-900">{l}</Link></div>
        ))}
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
    </div>
  )
}
