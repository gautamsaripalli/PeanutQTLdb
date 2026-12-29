import { TraitCategory } from './map'
import { CandidateEntry, ExprMeta, GeneExpr } from './expression'

/**
 * Transparent ranking of the genes inside a QTL interval. No hidden weights:
 * each gene gets one point per line of evidence, and every point is shown.
 *
 *   1. Expressed in a tissue where the trait is formed (group mean >= 2 TPM).
 *   2. Preferential to those tissues (their mean >= 2x every other group).
 *   3. Functional annotation (UniProt name, InterPro domains, GO process)
 *      matches the trait's biology (keyword list below).
 *   4. Proposed as a candidate gene by a study in the database.
 *
 * Tissues and keywords per trait are defaults chosen from what each trait is
 * about; the page lets a user change the tissues. This narrows a list for
 * follow-up; it is not evidence that a gene causes the QTL.
 */

export type Annotation = { name: string; symbol: string; domains: string; go: string; reviewed: boolean; acc: string }

type Rule = { tissues: string[]; keywords: RegExp; why: string }

const DISEASE = /\b(NB-ARC|disease resistance|resistance protein|receptor-like (?:protein )?kinase|receptor kinase|wall-associated (?:receptor )?kinase|WRKY|pathogenesis-related|chitinase|beta-1,3-glucanase|glucan endo-1,3|thaumatin|defensin|MLO|pleiotropic drug resistance|START domain)/i

// Peanut defaults. Tissue groups are those of the Tifrunner atlas (Clevenger et al. 2016): root, nodule, shoot, leaf,
// flower, peg, pod, seed; keywords are matched against the gene description.
export const TRAIT_RULES_EXPR: Partial<Record<TraitCategory, Rule>> = {
  'Yield and pod traits': { tissues: ['flower', 'peg', 'pod'], keywords: /\b(cytokinin|gibberellin|auxin|brassinosteroid|MADS|AP2|SPL|squamosa|cell wall invertase|expansin|sucrose|CLAVATA|terminal flower|TFL1|gravitrop|pod)/i, why: 'pegs and pods set pod number; pod fill sets weight' },
  'Seed size and weight': { tissues: ['seed', 'pod'], keywords: /\b(expansin|cytokinin|brassinosteroid|auxin|PP2C|ubiquitin ligase|seed size|cell number regulator|KIX|HECT)/i, why: 'seed size is set during seed development inside the pod' },
  'Oil and fatty acids': { tissues: ['seed'], keywords: /\b(fatty acid|desaturase|FAD2|FAD3|acyl-ACP|ketoacyl|diacylglycerol|DGAT|oleosin|lipid|WRINKLED|WRI1|acetyl-CoA carboxylase|thioesterase|FATB|phospholipid)/i, why: 'oil is made and stored in the developing seed' },
  'Seed protein and nutrition': { tissues: ['seed'], keywords: /\b(seed storage|cupin|globulin|vicilin|legumin|arachin|conarachin|amino acid transporter|sucrose|SWEET|tocopherol|zinc|iron|ferritin|metal transporter)/i, why: 'storage compounds accumulate in the developing seed' },
  'Pod and seed appearance': { tissues: ['seed', 'pod'], keywords: /\b(chalcone|flavonoid|anthocyanin|dihydroflavonol|flavanone|MYB|bHLH|WD40|proanthocyanidin|testa|seed coat|dormancy|ABA)/i, why: 'testa colour and dormancy are set in the seed' },
  'Fungal disease resistance': { tissues: ['leaf', 'root'], keywords: DISEASE, why: 'leaf spots and rust on leaves; stem and pod rots below ground' },
  'Bacterial wilt resistance': { tissues: ['root', 'leaf'], keywords: DISEASE, why: 'Ralstonia enters through the roots and blocks the stem' },
  'Viral disease resistance': { tissues: ['leaf'], keywords: DISEASE, why: 'TSWV and other viruses infect leaves' },
  'Pest and nematode resistance': { tissues: ['root', 'leaf'], keywords: /\b(NB-ARC|disease resistance|receptor-like kinase|LRR|protease inhibitor|lectin|jasmon|lipoxygenase|terpene synthase|chitinase)/i, why: 'root-knot nematodes infect roots; insects feed on leaves' },
  'Aflatoxin and seed contamination': { tissues: ['seed', 'pod'], keywords: /\b(lipoxygenase|chitinase|pathogenesis-related|defensin|NB-ARC|WRKY|peroxidase|stilbene|resveratrol)/i, why: 'Aspergillus invades pods and seeds' },
  'Abiotic stress tolerance': { tissues: ['root', 'leaf'], keywords: /\b(dehydrin|LEA|late embryogenesis|abscisic|ABA|aquaporin|DREB|NAC|bZIP|MYB|proline|heat shock|HSP|sodium|NHX|SOS|HKT|salt|calcium)/i, why: 'water and salt stress are sensed in roots and leaves' },
  'Phenology and maturity': { tissues: ['leaf', 'shoot', 'flower'], keywords: /\b(phytochrome|FT\b|flowering locus|CONSTANS|GIGANTEA|pseudo-response|PRR|EARLY FLOWERING|ELF3|LUX|circadian|MADS|AP1|SOC1|TFL1|terminal flower)/i, why: 'flowering time is controlled in leaves and shoot apices' },
  'Plant architecture': { tissues: ['shoot', 'leaf'], keywords: /\b(gibberellin|DELLA|brassinosteroid|auxin|strigolactone|TCP|TFL1|terminal flower|height|internode|cellulose|branch)/i, why: 'height, branching and growth habit form in the shoot' },
  'Physiology': { tissues: ['leaf', 'nodule'], keywords: /\b(chlorophyll|photosystem|rubisco|light-harvesting|carbonic anhydrase|stomat|senescence|chloroplast|nodulin|leghemoglobin)/i, why: 'photosynthesis, water use and nodulation' },
}

export const DEFAULT_RULE: Rule = { tissues: ['leaf', 'shoot', 'seed'], keywords: /a^/, why: 'no trait-specific tissues defined' }

export function ruleFor(category?: string): Rule {
  return (category && TRAIT_RULES_EXPR[category as TraitCategory]) || DEFAULT_RULE
}

export type Evidence = { expressed: boolean; preferential: boolean; annotation: boolean; candidate: boolean; score: number; tissueTPM: number }

export function evidence(g: GeneExpr, meta: ExprMeta, tissues: string[], keywords: RegExp,
  annot?: Annotation, cand?: CandidateEntry[]): Evidence {
  const mean = (grp: string) => {
    let s = 0, n = 0
    meta.tissue_group.forEach((k, i) => { if (k === grp) { s += g.tpm[i]; n++ } })
    return n ? s / n : 0
  }
  const sel = tissues.length ? tissues : meta.groups
  const inT = Math.max(...sel.map(mean))
  const out = meta.groups.filter((x) => !sel.includes(x)).map(mean)
  const expressed = inT >= 2
  const preferential = expressed && out.length > 0 && inT >= 2 * Math.max(...out)
  const text = annot ? `${annot.name} ${annot.symbol} ${annot.domains} ${annot.go}` : ''
  const annotation = !!text && keywords.test(text)
  const candidate = !!cand?.length
  return { expressed, preferential, annotation, candidate, score: +expressed + +preferential + +annotation + +candidate, tissueTPM: Math.round(inT * 10) / 10 }
}

// Words that say nothing about which protein it is: a reported candidate
// described only by these ("catalytic domain") would match half the genome.
const GENERIC = new Set(['domain', 'domains', 'protein', 'proteins', 'family', 'catalytic', 'containing', 'like', 'putative',
  'superfamily', 'subunit', 'type', 'related', 'predicted', 'probable', 'uncharacterized', 'function', 'unknown', 'of', 'and',
  'the', 'in', 'with', 'gene', 'genes', 'repeat', 'region', 'terminal', 'n-terminal', 'c-terminal', 'motif', 'binding', 'site'])

const MAX_TIED = 4
/** Descriptions that matched too many genes equally (text -> number of genes), for the page to explain. */
export const ambiguous = new Map<string, number>()

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !GENERIC.has(w))

/**
 * The candidate gene(s) reported by the study for THIS QTL, matched to the
 * genes of the interval. A gene id matches exactly. A description ("malectin-like
 * domain; leucine-rich repeat") matches a gene when every distinctive word of one
 * of its terms occurs in the gene's UniProt name, InterPro domains or GO process.
 * Only genes with the most matching terms are kept, so a long description does
 * not mark every kinase in the interval.
 */
export function matchReported(reported: string, genes: GeneExpr[], annot: Map<string, Annotation>): Map<string, string[]> {
  const out = new Map<string, string[]>()
  const text = reported.trim()
  if (!text) return out
  const ids = new Set((text.match(/Ah\d{2}g\d{6}/gi) ?? []).map((x) => x.toUpperCase()))
  genes.forEach((g) => { if (ids.has(g.id.toUpperCase())) out.set(g.id, ['gene id named by the study']) })
  const terms = text.split(/[;,|]|\band\b/i).map((t) => t.trim())
    .filter((t) => t && !/^Ah\d{2}g/i.test(t)).map((t) => ({ t, w: words(t) })).filter((x) => x.w.length > 0)
  if (!terms.length) return out
  const hits = new Map<string, string[]>()
  genes.forEach((g) => {
    const a = annot.get(g.id)
    if (!a) return
    const hay = ` ${words(`${a.name} ${a.symbol} ${a.domains} ${a.go}`).join(' ')} `
    const m = terms.filter((x) => x.w.every((w) => hay.includes(` ${w} `))).map((x) => x.t)
    if (m.length) hits.set(g.id, m)
  })
  // A term shared by many genes of the interval says little; weight each term by 1 / (genes it matches).
  const freq = new Map<string, number>()
  hits.forEach((m) => m.forEach((t) => freq.set(t, (freq.get(t) ?? 0) + 1)))
  const score = (m: string[]) => m.reduce((s, t) => s + 1 / (freq.get(t) ?? 1), 0)
  const top = Math.max(0, ...Array.from(hits.values()).map(score))
  const best = Array.from(hits.entries()).filter(([, m]) => score(m) >= top - 1e-9)
  // Five or more genes tied: the description does not single out a gene, so none is marked.
  if (best.length <= MAX_TIED) best.forEach(([id, m]) => { if (!out.has(id)) out.set(id, m) })
  else ambiguous.set(text, best.length)
  return out
}
