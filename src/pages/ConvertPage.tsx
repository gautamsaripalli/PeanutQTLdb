import { normChr } from '../lib/expression'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightLeft, Download } from 'lucide-react'
import PageHero from '../components/PageHero'
import { downloadCSV } from '../lib/csv'
import { LiftoverManifest, convertInterval, ensureChain, liftoverManifest } from '../lib/liftover'

type Out = { input: string; chromosome?: string; start?: number; end?: number; status: string; note?: string }

/** Parse "A05:1234-5678", "A05 1234 5678", "A05:12.5-13 Mb" or a single position. */
function parseLine(line: string): { chr: string; start: number; end: number } | null {
  const s = line.replace(/,/g, '').trim()
  const m = s.match(/^(?:arahy\.tifrunner\.gnm\d\.)?(?:chr|arahy\.)?\s*([ab]?\d{1,2})\s*[:\s]\s*([\d.]+)\s*(?:[-–\s]\s*([\d.]+))?\s*(mb|kb|bp)?$/i)
  if (!m || !normChr(m[1])) return null
  const f = /mb/i.test(m[4] || '') ? 1e6 : /kb/i.test(m[4] || '') ? 1e3 : 1
  const a = Math.round(parseFloat(m[2]) * f), b = m[3] ? Math.round(parseFloat(m[3]) * f) : a
  return { chr: normChr(m[1])!, start: Math.min(a, b), end: Math.max(a, b) }
}

/** Convert positions and intervals between peanut reference assemblies (Tifrunner gnm1 and gnm2). */
export default function ConvertPage() {
  const [manifest, setManifest] = useState<LiftoverManifest | null | undefined>(undefined)
  const [from, setFrom] = useState('Arahy.gnm1')
  const [to, setTo] = useState('Arahy.gnm2')
  const [text, setText] = useState('B09:154000000-156000000\nA05:106-108 Mb\nB03 142500000')
  const [rows, setRows] = useState<Out[]>([])
  const [busy, setBusy] = useState(false)
  useEffect(() => { liftoverManifest().then(setManifest) }, [])
  const assemblies = manifest ? Array.from(new Set(manifest.pairs.flatMap((p) => [p.from, p.to]))) : []

  const run = async () => {
    setBusy(true)
    const ok = await ensureChain(from, to)
    const out: Out[] = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 5000).map((line) => {
      const p = parseLine(line)
      if (!p) return { input: line, status: 'not understood (use A05:start-end, bp or Mb)' }
      if (!ok) return { input: line, status: `no correspondence published for ${from} → ${to}` }
      const c = convertInterval(p.chr, p.start, p.end, from, to)
      return c.ok
        ? { input: line, chromosome: c.chromosome, start: c.start, end: c.end, status: 'converted', note: c.note }
        : { input: line, status: 'not converted', note: c.reason }
    })
    setRows(out); setBusy(false)
  }

  return (
    <div>
      <PageHero
        eyebrow="Tools"
        title="Assembly conversion"
        subtitle="Convert peanut positions and QTL intervals between Tifrunner gnm1 and gnm2, in either direction, using markers placed on both assemblies."
        variant="side"
      />
      {manifest === null && (
        <p className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">The correspondence files are being built and are not published yet.</p>
      )}
      {manifest && (
        <>
          <div className="card mb-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <select className="input w-auto" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From assembly">
                {assemblies.map((a) => <option key={a}>{a}</option>)}
              </select>
              <button className="btn" onClick={() => { setFrom(to); setTo(from) }} title="Swap"><ArrowRightLeft className="h-4 w-4" /></button>
              <select className="input w-auto" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To assembly">
                {assemblies.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            <textarea className="input h-40 font-mono text-xs" value={text} onChange={(e) => setText(e.target.value)}
              aria-label="Positions or intervals, one per line" />
            <div className="flex items-center gap-2">
              <button className="btn" onClick={run} disabled={busy || from === to}>{busy ? 'Converting…' : 'Convert'}</button>
              <span className="text-xs text-wheat-600">One per line: <code>A05:106000000-108000000</code>, <code>B09:154-156 Mb</code> or a single position. Up to 5,000 lines.</span>
            </div>
          </div>
          {rows.length > 0 && (
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>{rows.filter((r) => r.status === 'converted').length} of {rows.length} converted</span>
                <button className="btn" onClick={() => downloadCSV('peanutqtldb_assembly_conversion.csv', rows.map((r) => ({ ...r, from, to })))}><Download className="h-4 w-4" />CSV</button>
              </div>
              <div className="overflow-x-auto rounded border border-wheat-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-wheat-100 text-left"><tr><th className="px-3 py-2">Input ({from})</th><th className="px-3">Result ({to})</th><th className="px-3">Status</th><th className="px-3">Note</th><th className="px-3" /></tr></thead>
                  <tbody className="divide-y divide-wheat-100">
                    {rows.map((r, i) => (
                      <tr key={i} className="align-top">
                        <td className="px-3 py-1.5 font-mono text-xs">{r.input}</td>
                        <td className="px-3 py-1.5 font-mono text-xs">{r.chromosome ? `${r.chromosome}:${r.start}-${r.end}` : '—'}</td>
                        <td className={`px-3 py-1.5 ${r.status === 'converted' ? 'text-green-800' : 'text-red-700'}`}>{r.status}</td>
                        <td className="px-3 py-1.5 text-xs text-wheat-600">{r.note}</td>
                        <td className="px-3 py-1.5 text-xs">
                          {r.chromosome && to === 'Arahy.gnm2' && (r.end! - r.start!) <= 10e6 && (
                            <Link className="underline" to={`/expression?region=${r.chromosome}:${r.start}-${r.end}&label=${encodeURIComponent(r.input)}`}>genes</Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <section className="text-sm leading-relaxed text-wheat-700">
            <h2 className="mb-1 font-semibold text-wheat-900">Method</h2>
            <p>
              Tifrunner gnm1 and gnm2 are tied together by markers placed at a single position on both assemblies (LIS Axiom and SSR
              marker sets). On each chromosome the longest collinear chain of these anchors is kept, and a position is moved by linear
              interpolation between its two flanking anchors; anchors more than 10 Mb apart are not bridged, so a position in such a gap is
              <strong> not converted</strong>. An interval is converted end by end and flagged if its length changes by more than 20%.
            </p>
            <p className="mt-2 text-xs text-wheat-600">
              Anchor blocks per chromosome:{' '}
              {Object.entries(manifest.stats).map(([a, st]) => `${a}: ${Object.values(st).reduce((n, x: any) => n + (x.blocks ?? 0), 0).toLocaleString()} blocks`).join(' · ')}.
            </p>
          </section>
        </>
      )}
    </div>
  )
}
