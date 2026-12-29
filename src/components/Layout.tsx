import { FormEvent, ReactNode, useEffect, useState } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, Search, X } from 'lucide-react'
import { ExprDialogHost } from './ExprProfile'
import Consortium from './Consortium'

const BASE = import.meta.env.BASE_URL

// Sections as tabs; every page of the open section stands in the row under them.
const NAV: { title: string; items: [string, string][] }[] = [
  { title: 'Genome', items: [['/map', 'Genome map'], ['/hotspots', 'Hotspots'], ['/manhattan', 'Manhattan plot'], ['/expression', 'Genes and expression'], ['/synteny', 'Synteny'], ['/pangenome', 'Pangenome']] },
  { title: 'Loci', items: [['/search', 'Search all'], ['/data/qtl', 'QTL and GWAS'], ['/data/metaqtl', 'Meta-QTL'], ['/data/multi-trait', 'Multi-trait loci'], ['/data/cloned-genes', 'Cloned genes']] },
  { title: 'Breeding', items: [['/pedigree', 'Pedigrees'], ['/data/linkage-maps', 'Genetic maps'], ['/data/markers', 'PCR markers'], ['/publications', 'Publications']] },
  { title: 'Tools', items: [['/downloads', 'Downloads'], ['/convert', 'Convert coordinates'], ['/statistics', 'Statistics']] },
  { title: 'Help', items: [['/tutorial', 'Tutorial'], ['/faq', 'Methods'], ['/about', 'About'], ['/team', 'Team'], ['/news', 'News'], ['/links', 'Related resources'], ['/credits', 'How to cite'], ['/contact', 'Contact']] },
]
const sectionOf = (path: string) => Math.max(0, NAV.findIndex((g) => g.items.some(([to]) => path === to || path.startsWith(to + '/'))))

function TopSearch({ onDone }: { onDone?: () => void }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const go = (e: FormEvent) => { e.preventDefault(); navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search'); setQ(''); onDone?.() }
  return (
    <form onSubmit={go} className="flex h-11 w-full max-w-sm items-center gap-2 border-b-2 border-wheat-300 px-1 focus-within:border-green-600">
      <Search className="h-5 w-5 flex-shrink-0 text-wheat-500" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Trait, gene, marker" aria-label="Quick search" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-wheat-500" />
    </form>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  const path = useLocation().pathname
  const [open, setOpen] = useState(false)
  const [sec, setSec] = useState(sectionOf(path))
  useEffect(() => { window.scrollTo(0, 0); setOpen(false); setSec(sectionOf(path)) }, [path])

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 bg-white">
        <div className="flex h-16 items-center gap-6 px-4 lg:h-[72px] lg:px-12">
          <Link to="/" aria-label="PeanutQTLdb home" className="flex-shrink-0"><img src={`${BASE}images/logos/peanutqtldb-logo.png`} alt="PeanutQTLdb" className="h-11 w-auto object-contain lg:h-[52px]" /></Link>
          <div className="hidden flex-1 justify-center md:flex">{path !== '/' && <TopSearch />}</div>
          <a href="https://chibba.agtec.uga.edu/PlantQTLdb" target="_blank" rel="noopener" className="hidden items-center gap-2 text-sm text-wheat-600 hover:text-wheat-900 md:flex">
            <img src={`${BASE}images/logos/plantqtldb-mark.png`} alt="" className="h-7 w-auto" /><span>Part of <b>PlantQTLdb</b></span>
          </a>
          <button className="ml-auto grid h-11 w-11 place-items-center text-wheat-900 md:ml-0 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">{open ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}</button>
        </div>
        <nav aria-label="Main" className="hidden lg:block">
          <div className="flex items-end gap-1 bg-green-900 px-10 pt-2" role="tablist" aria-label="Sections">
            {NAV.map((g, i) => (
              <button key={g.title} role="tab" aria-selected={i === sec} onClick={() => setSec(i)} onMouseEnter={() => setSec(i)}
                className={`h-10 rounded-t-md px-5 font-serif text-[17px] font-bold ${i === sec ? 'bg-green-50 text-green-900' : 'text-white/85 hover:text-white'}`}>{g.title}</button>
            ))}
          </div>
          <div className="flex h-11 items-center gap-7 border-b border-green-100 bg-green-50 px-12" onMouseLeave={() => setSec(sectionOf(path))}>
            {NAV[sec].items.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `flex h-full items-center border-b-[3px] pt-[3px] text-[15px] font-medium ${isActive ? 'border-green-600 text-green-800' : 'border-transparent text-wheat-700 hover:border-green-300 hover:text-wheat-900'}`}>{label}</NavLink>
            ))}
          </div>
        </nav>
        {open && (
          <nav aria-label="Menu" className="absolute inset-x-0 top-full h-[calc(100vh-4rem)] overflow-y-auto bg-white px-5 pb-10 pt-2 lg:hidden">
            <TopSearch onDone={() => setOpen(false)} />
            {NAV.map((g) => (
              <section key={g.title} className="mt-6"><h2 className="border-b-2 border-green-900 pb-1 font-serif text-xl font-bold text-green-900">{g.title}</h2>
                <ul className="grid grid-cols-2 gap-x-5">{g.items.map(([to, label]) => <li key={to}><Link to={to} onClick={() => setOpen(false)} className="flex min-h-[46px] items-center border-b border-wheat-200 py-1">{label}</Link></li>)}</ul></section>
            ))}
          </nav>
        )}
      </header>

      <div className="flex flex-col">
          <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8 2xl:px-14">{children}</main>
          <Consortium />
          <footer className="bg-green-950 px-4 py-10 text-sm text-wheat-200 sm:px-6 lg:px-10">
            <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-lg font-extrabold text-white">PeanutQTLdb</p>
                <p className="mt-2 max-w-xs">Please cite the original studies along with this database.</p>
              </div>
              {([
                ['Explore', [['/search', 'Search'], ['/map', 'Genome map'], ['/hotspots', 'QTL hotspots'], ['/pedigree', 'Pedigrees']]],
                ['Data', [['/data/qtl', 'QTL and GWAS'], ['/data/metaqtl', 'Meta-QTL'], ['/publications', 'Publications'], ['/downloads', 'Downloads']]],
                ['Help', [['/tutorial', 'Tutorial'], ['/faq', 'Methods'], ['/credits', 'How to cite'], ['/contact', 'Contact']]],
              ] as [string, [string, string][]][]).map(([t, l]) => (
                <div key={t}>
                  <p className="font-bold text-white">{t}</p>
                  <ul className="mt-2">{l.map(([to, label]) => <li key={to}><Link to={to} className="inline-block py-1 underline-offset-4 hover:text-white hover:underline">{label}</Link></li>)}</ul>
                </div>
              ))}
            </div>
            <p className="mx-auto mt-8 max-w-7xl text-wheat-300">© {new Date().getFullYear()} Ankush Sharma</p>
          </footer>
      </div>
      <ExprDialogHost />
    </div>
  )
}
