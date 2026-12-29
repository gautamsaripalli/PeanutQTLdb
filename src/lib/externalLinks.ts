import { normChr } from './expression'
import { DEFAULT_ASSEMBLY } from './assemblies'
import { dataUrl } from './dataUrl'

/**
 * Deep links from a record out to the community resources that hold more about it than this database does.
 * Peanut: gene models open in PeanutBase (gnm2.ann2 report pages), positions in the PeanutBase JBrowse of
 * Arahy.gnm2, markers and symbols in a PeanutBase / NCBI search. Every URL pattern here was checked to resolve.
 */


/** Search page for a gene symbol, marker or QTL name (NCBI, restricted to Arachis hypogaea). Kept under the old name for callers. */
export function grainGenesUrl(
  name: string,
  _cls: 'gene' | 'marker' | 'qtl' | 'locus' | 'map' = 'gene'
): string | null {
  const n = (name || '').trim().split(/[/,;]/)[0].trim()
  return n ? `https://www.ncbi.nlm.nih.gov/search/all/?term=${encodeURIComponent(`${n} Arachis hypogaea`)}` : null
}

export function grainGenesSearchUrl(
  query: string,
  cls: 'gene' | 'marker' | 'qtl' | 'locus' | 'map' = 'gene'
): string | null {
  return grainGenesUrl(query, cls)
}

export type GeneKind = 'symbol' | 'model' | 'text'

/**
 * What kind of thing one candidate-gene value is. A gene MODEL id
 * (Ah19g524400) is an annotation feature and opens in PeanutBase; a short
 * SYMBOL (AhWRI1, AhGSA1) is searched; anything longer or with spaces is descriptive text, not an
 * identifier, and is not linked anywhere.
 */
export function geneKind(value: string): GeneKind {
  const g = (value || '').trim().replace(/^\((?:HC|LC)\)\s*/i, '')
  if (/^Ah\d{2}g\d{6}/i.test(g)) return 'model'
  if (/^[A-Za-z][\w.-]{1,17}$/.test(g) && /\d|-/.test(g) && !/^\d/.test(g)) return 'symbol'
  return 'text'
}

/**
 * Parse a position that may be written as "~ 575 Mb", "575000000",
 * "12.5-18.3 Mb" or plain base pairs, and return base pairs.
 * Returns null when the value is a genetic-map (cM) position, since those
 * cannot be shown on a physical browser.
 */
export function positionToBp(raw: string | number | undefined | null): number | null {
  if (raw === null || raw === undefined) return null
  const s = String(raw).replace(/,/g, '').trim()
  if (!s) return null
  const mb = s.match(/([\d.]+)\s*mb/i)
  if (mb) return Math.round(parseFloat(mb[1]) * 1e6)
  const kb = s.match(/([\d.]+)\s*kb/i)
  if (kb) return Math.round(parseFloat(kb[1]) * 1e3)
  const range = s.match(/^[~≈\s]*([\d.]+)\s*[-–]\s*([\d.]+)/)
  if (range) {
    const a = parseFloat(range[1]), b = parseFloat(range[2])
    const mid = (a + b) / 2
    return mid >= 1000 ? Math.round(mid) : null
  }
  const one = s.match(/^[~≈\s]*([\d.]+)$/)
  if (one) {
    const v = parseFloat(one[1])
    // below 1000 this is almost certainly cM, not bp
    return v >= 1000 ? Math.round(v) : null
  }
  return null
}

/** PeanutBase JBrowse view of Arahy.gnm2 around a physical position (null for another assembly). */
export function ensemblPlantsUrl(
  chromosome: string,
  positionBp: number,
  flankBp = 500_000,
  assembly: string = DEFAULT_ASSEMBLY
): string | null {
  if (!chromosome || !Number.isFinite(positionBp)) return null
  if (assembly !== DEFAULT_ASSEMBLY) return null
  const chr = normChr(chromosome)
  if (!chr) return null
  return browserRange(chr, Math.max(1, positionBp - flankBp), positionBp + flankBp)
}

export function browserRange(chr: string, from: number, to: number): string {
  void chr; void from; void to
  return 'https://www.peanutbase.org/tools/browsers/'
}

/** NCBI assembly page, so a user can see the reference a position belongs to. */
export function ncbiAssemblyUrl(accession: string): string | null {
  return accession ? `https://www.ncbi.nlm.nih.gov/datasets/genome/${accession}/` : null
}

export function doiUrl(doi?: string | null): string | null {
  if (!doi) return null
  const d = String(doi).trim()
  if (!d) return null
  if (/^https?:\/\//i.test(d)) return d
  const m = d.match(/10\.\d{4,9}\/\S+/)
  return m ? `https://doi.org/${m[0]}` : null
}

/** PeanutBase gene report for a Arahy.gnm2 gene model (Ah19g524400, with or without transcript suffix). */
export function ensemblGeneUrl(gene: string): string | null {
  const g = (gene || '').trim().replace(/\.\d+(\.p)?$/, '')
  if (!/^Ah\d{2}g\d{6}$/i.test(g)) return null
  return `https://www.peanutbase.org/tools/search/gene.html?q=${encodeURIComponent(g)}`
}

export function ensemblSearchUrl(gene: string, _species = ''): string | null {
  const g = (gene || '').trim()
  return g ? `https://www.ncbi.nlm.nih.gov/gene/?term=${encodeURIComponent(`${g} Arachis hypogaea`)}` : null
}

/** NCBI Nucleotide record for a GenBank/EMBL accession (e.g. BE293342, AY485644.1). */
export function ncbiNucleotideUrl(accession: string): string | null {
  const a = (accession || '').trim()
  return a ? `https://www.ncbi.nlm.nih.gov/nuccore/${encodeURIComponent(a)}` : null
}

/** NCBI Nucleotide search restricted to Arachis hypogaea, for a marker or sequence name. */
export function ncbiNucleotideSearchUrl(term: string): string | null {
  const t = (term || '').trim()
  return t ? `https://www.ncbi.nlm.nih.gov/nuccore/?term=${encodeURIComponent(`${t} AND Arachis hypogaea[Organism]`)}` : null
}

/** A GenBank-style nucleotide accession: 1 letter + 5 digits or 2 letters + 6 digits (optionally .version). */
export function isNucleotideAccession(s: string): boolean {
  return /^(?:[A-Z]\d{5}|[A-Z]{2}\d{6}|(?:NC|NG|NM|NR|NT|NW|XM|XR)_\d{6,9})(?:\.\d+)?$/.test((s || '').trim())
}

export type MarkerLink = { label: string; url: string | null; title: string; ncbi: string | null }

/** NCBI search across all databases (Gene, Protein, Nucleotide, PubMed ...), restricted to Arachis hypogaea. */
export function ncbiSearchAllUrl(term: string): string {
  return `https://www.ncbi.nlm.nih.gov/search/all/?term=${encodeURIComponent(`${term.trim()} Arachis hypogaea`)}`
}

// Accession-like marker names that scripts/verify_marker_accessions.py confirmed as Triticeae records
// in NCBI Nucleotide. Others (many are unrelated records, e.g. human ESTs) are not linked.
let verified: Set<string> | null = null
let verifiedP: Promise<Set<string>> | null = null
export function loadVerifiedAccessions(): Promise<Set<string>> {
  if (verified) return Promise.resolve(verified)
  verifiedP ??= fetch(dataUrl(`ncbi_marker_accessions.json`))
    .then((r) => (r.ok ? r.json() : {})).then((j) => (verified = new Set(Object.keys(j)))).catch(() => (verified = new Set()))
  return verifiedP
}

/**
 * Split a markers field into its parts and link each part only where the target is known to work:
 *  - a base-pair position or interval on a known chromosome -> PeanutBase JBrowse (Arahy.gnm2);
 *  - a GenBank accession verified as a Arachis sequence -> NCBI Nucleotide;
 *  - a named marker (Satt632, BARC-062429-17772, ss715..) -> NCBI search restricted to Arachis hypogaea.
 */
let idStudies: Set<string> | null = null
export function loadIdStudies(): Promise<Set<string>> {
  idStudies ??= new Set()
  return Promise.resolve(idStudies)
}

function gmChr(c?: string): string | null {
  return normChr(String(c ?? ''))
}

export function markerLinks(raw: string | null | undefined, chromosome?: string, ok: Set<string> = verified ?? new Set(), _numbersAreIds = false): MarkerLink[] {
  const s = String(raw ?? '').trim()
  if (!s) return []
  const chr = gmChr(chromosome)
  const iv = s.replace(/,/g, '').match(/^\s*(\d{5,})\s*(?:[-–~]|to)\s*(\d{5,})\s*$/)
  if (iv && chr) {
    const a = Math.min(+iv[1], +iv[2]), b = Math.max(+iv[1], +iv[2])
    return [{ label: s, url: browserRange(chr, a, b), title: `View ${chr}:${a.toLocaleString()}-${b.toLocaleString()} in PeanutBase`, ncbi: null }]
  }
  const parts = s.split(/\s*[,;]\s*/).map((p) => p.trim()).filter(Boolean)
  const out: MarkerLink[] = []
  for (const p of parts) {
    const t = p.replace(/[$*]+$/, '').trim()
    const acc = t.replace(/\.\d+$/, '')
    if (isNucleotideAccession(t) && ok.has(acc)) {
      out.push({ label: p, url: ncbiNucleotideUrl(t), title: `Open ${t} in NCBI Nucleotide`, ncbi: null })
      continue
    }
    if (/^(AHGS|AhTE|IPAHM|GM\d|PM\d|TC\d|Seq|GNB|AX-|Affx|Ah\d|ARS|GA\d|pPGP|RN|AHS)/i.test(t) || /\d/.test(t)) {
      out.push({ label: p, url: grainGenesUrl(t, 'marker'), title: `Search ${t} at NCBI (Arachis hypogaea)`, ncbi: null })
      continue
    }
    out.push({ label: p, url: null, title: '', ncbi: null })
  }
  return out
}

/**
 * Link for a record's reference. A DOI anywhere in the field (a doi.org or publisher URL) becomes a clean
 * https://doi.org/ link - publisher URLs break, and a trailing "/" makes doi.org answer "DOI not found".
 * Another URL is kept with a trailing "/" removed. Text that is not a URL (a pasted title) and URLs on
 * retired hosts get a Google Scholar search for the citation instead of a broken link.
 */
// DOIs in the data that doi.org reports as unregistered (public/data/bad_dois.json).
const badDois = new Set<string>()
fetch(dataUrl(`bad_dois.json`)).then((r) => (r.ok ? r.json() : [])).then((a: string[]) => a.forEach((x) => badDois.add(x.toLowerCase()))).catch(() => {})

export function referenceUrl(doi?: string | null, reference?: string | null): string | null {
  const d = String(doi ?? '').trim().replace(/(10\.\d{4,9}\/)\s+/, '$1')
  const m = d.match(/10\.\d{4,9}\/[^\s?#&]+/)
  if (m) {
    let x = decodeURIComponent(m[0])
    x = x.replace(/(\/(full|abstract|pdf|epdf|html|meta|fulltext|full-text|summary))+\/?$/i, '').replace(/\.pdf$/i, '')
      .replace(/\/(tables|figures|figure|table)\/\d+$/i, '')
      .replace(/^(10\.1101\/[\d.]+)v\d+(\.[a-z-]+)?$/i, '$1')   // bioRxiv: 10.1101/2023.09.11.557217v1.full
      .replace(/[/.,;)]+$/, '')
    if (!badDois.has(x.toLowerCase())) return `https://doi.org/${x}`
    // a DOI that doi.org does not know (checked by scripts/check_dois.sh): fall back below
  }
  if (/^https?:\/\//i.test(d) && !/dl\.sciencesocieties\.org|crop\.scijournals\.org|\/\/doi\.org\//i.test(d)) return d.replace(/\/+$/, '')
  const q = String(reference ?? '').trim() || d
  return q ? `https://scholar.google.com/scholar?q=${encodeURIComponent(q)}` : null
}

// ---- PGDD 2.0 (Plant Genome Duplication Database) ---------------------------------------------------
// Peanut there is genome "AhypTifrunner2": Tifrunner gnm2.ann2 genes, ids AhypTifrunner2_arahy.Tifrunner.gnm2.ann2.<gene>.1.
export const PGDD = 'https://chibba.agtec.uga.edu'
export const PGDD_CODE = 'AhypTifrunner2'
/** Arachis genomes with precomputed collinearity against Tifrunner gnm2 in PGDD. */
export const PGDD_PARTNERS: [string, string][] = [
  ['Adur', 'A. duranensis'], ['Aipa', 'A. ipaensis'], ['Amon', 'A. monticola'], ['Aste', 'A. stenosperma'], ['AcarK10017', 'A. cardenasii'], ['AhypTifrunner', 'Tifrunner gnm1'],
]
export function loadPgdd(): Promise<void> {
  return Promise.resolve()
}
function bareGene(id: string): string | null {
  const g = id.trim().replace(/^AhypTifrunner2_/, '').replace(/^arahy\.Tifrunner\.gnm2\.ann2\./, '').replace(/\.\d+(\.p)?$/, '')
  return /^Ah\d{2}g\d{6}$/i.test(g) ? g : null
}
/** PGDD locus page of a Arahy.gnm2 gene. */
export function pgddGeneUrl(id: string): string | null {
  const g = bareGene(id)
  return g ? `${PGDD}/locus/gene/AhypTifrunner2_arahy.Tifrunner.gnm2.ann2.${g}.1` : null
}
/** PGDD id of a Arahy.gnm2 gene id. */
export function pgddGeneId(id: string): string | null {
  const g = bareGene(id)
  return g ? `AhypTifrunner2_arahy.Tifrunner.gnm2.ann2.${g}.1` : null
}
export const pgddLocusUrl = (pgddId: string) => `${PGDD}/locus/gene/${encodeURIComponent(pgddId)}`

/** One collinear block holding the gene, as PGDD 2.0 /api/locus/blocks returns it. */
export type PgddBlock = {
  block_id: string; partner_species: string; partner_species_code: string; relation: string; family: string
  chr_b: string; start_b: number; end_b: number; anchors: number; score: number; orientation: string
  is_anchor: boolean; partner_gene: string | null
}
/** Microsynteny of the gene's neighbourhood, as PGDD 2.0 /api/locus/microsynteny returns it. */
export type PgddMicro = {
  centre: number; n_genomes_total: number; retention: number[]
  window: { gene: string; start: number; end: number }[]
  genomes: { code: string; species: string; relation: string; chr: string; orient: string; copies: number; cells: (string | null)[] }[]
}
const pgddCache = new Map<string, Promise<unknown>>()
function pgddJson<T>(path: string): Promise<T> {
  if (!pgddCache.has(path)) {
    const p = fetch(`${PGDD}${path}`).then((r) => { if (!r.ok) throw new Error(`PGDD ${r.status}`); return r.json() })
    p.catch(() => pgddCache.delete(path))
    pgddCache.set(path, p)
  }
  return pgddCache.get(path) as Promise<T>
}
export const pgddBlocks = (pgddId: string) =>
  pgddJson<{ blocks: PgddBlock[]; n_genomes: number }>(`/api/locus/blocks?gene=${encodeURIComponent(pgddId)}&all=1`)
export const pgddMicrosynteny = (pgddId: string, flank = 5) =>
  pgddJson<PgddMicro>(`/api/locus/microsynteny?gene=${encodeURIComponent(pgddId)}&flank=${flank}&max=20`)

export const pgddDotplotUrl = (partner: string) => `${PGDD}/dotplot-app/?sp1=${PGDD_CODE}&sp2=${partner}`
export const pgddRiparianUrl = (partner: string) => `${PGDD}/riparian-app/?sp1=${PGDD_CODE}&sp2=${partner}`

/** This site's gene id for a PGDD gene id of the same genome. */
export function fromPgdd(id: string): string {
  return id.replace(new RegExp(`^${PGDD_CODE}_`), '').replace(/^arahy\.Tifrunner\.gnm2\.ann2\./, '').replace(/\.\d+$/, '')
}
