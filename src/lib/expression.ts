import { ASSEMBLIES, DEFAULT_ASSEMBLY } from './assemblies'
import { dataUrl } from './dataUrl'

/**
 * Gene expression across peanut organs (scripts/peanut/build_expression.py): Arahy.gnm2 atlas, 22 tissues.
 *
 * Source: Clevenger et al. (2016) Arahy.gnm2 expression atlas (LIS datastore), 199 samples of Tifrunner,
 * published TPM on gnm2.ann2 gene models. One file per chromosome is fetched only when a view needs it.
 * `grainPref` / `n_grain_preferential` hold the seed-preferential call (field names shared with WheatQTLdb).
 */

export type ExprMeta = {
  tissues: string[]
  tissue_group: string[]
  groups: string[]
  samples_per_tissue: number[]
  n_samples: number
  n_genes: number
  n_expressed: number
  n_grain_preferential: number
  assembly: string
  source: string
  doi: string
  project: string
}

export type GeneExpr = {
  id: string
  chr: string
  start: number
  end: number
  strand: string
  /** Tissue specificity 0-1 (null when not expressed anywhere). */
  tau: number | null
  /** Tissue group with the highest mean TPM, or null when max TPM < 1. */
  peak: string | null
  grainPref: boolean
  tpm: number[]
  max: number
}

type Row = [string, number, number, string, number, number, number, ...number[]]

const cache = new Map<string, Promise<unknown>>()
function getJSON<T>(name: string): Promise<T> {
  if (!cache.has(name)) {
    const p = fetch(dataUrl(`expression/${name}`)).then((r) => {
      if (!r.ok) throw new Error(`Could not load expression data (${name}, HTTP ${r.status})`)
      return r.json()
    })
    p.catch(() => cache.delete(name))
    cache.set(name, p)
  }
  return cache.get(name) as Promise<T>
}

export const exprMeta = () => getJSON<ExprMeta>('meta.json')

export const CHROMOSOMES = [...Array.from({ length: 10 }, (_, i) => `A${String(i + 1).padStart(2, '0')}`), ...Array.from({ length: 10 }, (_, i) => `B${String(i + 1).padStart(2, '0')}`)]

/** "A05", "a5", "B09", "5" (= A05), "15" (= B05), "Arahy.15" -> canonical A01-A10 / B01-B10. */
export function normChr(x: string): string | null {
  const m = String(x || '').trim().match(/^(?:arahy\.|chr)?([ab])?0?(\d{1,2})$/i)
  if (!m) return null
  const n = +m[2]
  if (m[1]) return n >= 1 && n <= 10 ? `${m[1].toUpperCase()}${String(n).padStart(2, '0')}` : null
  return n >= 1 && n <= 10 ? `A${String(n).padStart(2, '0')}` : n <= 20 ? `B${String(n - 10).padStart(2, '0')}` : null
}

export async function genesOn(chr: string): Promise<GeneExpr[]> {
  const [rows, meta] = await Promise.all([getJSON<Row[]>(`${chr}.json`), exprMeta()])
  return rows.map(([id, start, end, strand, tau, peak, gp, ...tpm]) => ({
    id, chr, start, end, strand,
    tau: tau < 0 ? null : tau / 100,
    peak: peak < 0 ? null : meta.groups[peak],
    grainPref: gp === 1,
    tpm,
    max: Math.max(...tpm),
  }))
}

/** Genes whose midpoint lies in [start, end). */
export async function genesIn(chr: string, start: number, end: number): Promise<GeneExpr[]> {
  const genes = await genesOn(chr)
  return genes.filter((g) => { const mid = (g.start + g.end) / 2; return mid >= start && mid < end })
}

/** Chromosome encoded in a Arahy.gnm2 gene id: Ah19g524400 -> B09. */
export function chrOfGene(id: string): string | null {
  const m = id.trim().replace(/^AhypTifrunner2_/, '').replace(/^arahy\.Tifrunner\.gnm2\.ann2\./, '').match(/^Ah(\d{2})g\d{6}/i)
  return m ? normChr(m[1]) : null
}

export type GeneHit = { query: string; gene: GeneExpr | null; note?: string }

/** Look up Arahy.gnm2 gene ids (Ah19g524400, with or without a transcript suffix or the .gnm2.ann2 tag). */
export async function findGenes(ids: string[]): Promise<GeneHit[]> {
  const out: GeneHit[] = []
  for (const raw of ids) {
    const q = raw.trim().replace(/^AhypTifrunner2_/, '').replace(/^arahy\.Tifrunner\.gnm2\.ann2\./, '').replace(/\.\d+(\.p)?$/, '')
    const chr = chrOfGene(q)
    if (!chr) { out.push({ query: raw, gene: null, note: 'not a Tifrunner gnm2.ann2 gene id (Ah05g123400)' }); continue }
    const genes = await genesOn(chr)
    const g = genes.find((x) => x.id.toLowerCase() === q.toLowerCase()) ?? null
    out.push({ query: raw, gene: g, note: !g ? 'no gene with this id in the Arahy.gnm2 expression atlas' : undefined })
  }
  return out
}

export type Region = { chr: string; start: number; end: number }

export const MAX_REGION_BP = 30_000_000
const lengthOf = (chr: string) => ASSEMBLIES[DEFAULT_ASSEMBLY]?.lengths[chr] ?? Infinity

/** "A05:3600000-4800000", "A05:3.6-4.8 Mb", "A05 3.6 Mb". */
export function parseRegion(text: string): Region | null {
  const s = text.replace(/,/g, '').trim()
  const m = s.match(/^(?:chr|arahy\.)?\s*([ab]?\d{1,2})\s*[: ]\s*([\d.]+)\s*(?:[-–]\s*([\d.]+))?\s*(mb|kb|bp)?$/i)
  if (!m || !normChr(m[1])) return null
  const unit = (m[4] || '').toLowerCase()
  const f = unit === 'mb' ? 1e6 : unit === 'kb' ? 1e3 : 1
  const a = parseFloat(m[2]) * f
  const b = m[3] ? parseFloat(m[3]) * f : a
  return { chr: normChr(m[1])!, start: Math.max(0, Math.round(Math.min(a, b))), end: Math.round(Math.max(a, b)) }
}

/**
 * The physical interval of a QTL / MetaQTL record, if it has one: a base-pair
 * interval (or Mb interval) in the position field, else in the markers field.
 * A single position is widened to +/- 1 Mb. Positions past the end of the
 * chromosome on Arahy.gnm2 are rejected, as are intervals wider than 30 Mb
 * (too wide to point to genes). Returns null for cM positions.
 */
export function recordRegion(chromosome?: string, ...fields: (string | undefined)[]): Region | null {
  const cm = String(chromosome ?? '').match(/(\d{1,2})\s*$/)
  if (!cm || +cm[1] < 1 || +cm[1] > 20) return null
  const chr = normChr(cm[1])!
  for (const raw of fields) {
    const s = String(raw ?? '').replace(/,/g, '').trim()
    if (!s) continue
    let a: number | null = null, b: number | null = null
    const mb = s.match(/^[~≈\s]*([\d.]+)\s*(?:[-–]\s*([\d.]+))?\s*mb$/i)
    const bp = s.match(/^[~≈\s]*(\d{5,})\s*(?:[-–~]\s*(\d{5,}))?\s*(?:bp)?$/i)
    if (mb) { a = parseFloat(mb[1]) * 1e6; b = mb[2] ? parseFloat(mb[2]) * 1e6 : null }
    else if (bp) { a = +bp[1]; b = bp[2] ? +bp[2] : null }
    if (a === null) continue
    let start = b === null ? a - 1e6 : Math.min(a, b)
    let end = b === null ? a + 1e6 : Math.max(a, b)
    if (Math.max(a, b ?? a) > lengthOf(chr)) return null
    if (end - start > MAX_REGION_BP) return null
    start = Math.max(0, Math.round(start)); end = Math.round(end)
    return { chr, start, end }
  }
  return null
}

export const regionText = (r: Region) => `${r.chr}:${r.start}-${r.end}`

/** A reported candidate gene: [trait, QTL name, reference, doi, candidate-gene id, matched from v1.0 id 0/1]. */
export type CandidateEntry = [string, string, string, string, string, number]
export type CandidateIndex = { genes: Record<string, CandidateEntry[]>; summary: Record<string, number> }

export const candidateIndex = () => getJSON<CandidateIndex>('candidates.json')

/** Every candidate gene (optionally of one trait) with its expression. */
export async function candidateGenes(trait?: string): Promise<GeneExpr[]> {
  const idx = await candidateIndex()
  const ids = Object.entries(idx.genes)
    .filter(([, es]) => !trait || es.some((e) => e[0].split(/;\s*/).includes(trait)))
    .map(([id]) => id)
  const byChr = new Map<string, Set<string>>()
  ids.forEach((id) => {
    const c = chrOfGene(id)
    if (c) { if (!byChr.has(c)) byChr.set(c, new Set()); byChr.get(c)!.add(id) }
  })
  const parts = await Promise.all(Array.from(byChr.entries()).map(async ([c, set]) =>
    (await genesOn(c)).filter((g) => set.has(g.id))))
  return parts.flat()
}

/** Traits with their number of candidate genes, most first. */
export function candidateTraits(idx: CandidateIndex): [string, number][] {
  const m = new Map<string, Set<string>>()
  Object.entries(idx.genes).forEach(([id, es]) => es.forEach((e) => e[0].split(/;\s*/).forEach((t) => {
    if (!t) return
    if (!m.has(t)) m.set(t, new Set())
    m.get(t)!.add(id)
  })))
  return Array.from(m.entries()).map(([t, s]) => [t, s.size] as [string, number]).sort((a, b) => b[1] - a[1])
}

/** UniProt-based annotation of the genes on one chromosome (scripts/build_gene_annotation.py). */
export async function annotationOn(chr: string): Promise<Map<string, import('./prioritize').Annotation>> {
  const rows = await getJSON<Record<string, [string, string, string, string, number, string]>>(`annot/${chr}.json`)
  return new Map(Object.entries(rows).map(([id, [name, symbol, domains, go, rev, acc]]) =>
    [id, { name, symbol, domains, go, reviewed: rev === 1, acc }]))
}
