import { ColumnDef } from '@tanstack/react-table'
import PgddGeneBadge from '../components/PgddGeneBadge'
import { GeneStrip } from '../components/ExprProfile'
import { Link } from 'react-router-dom'
import { ExternalLink, Dna, MapPin, BarChart3 } from 'lucide-react'
import { chrOfGene } from '../lib/expression'
import PageHero from '../components/PageHero'
import DataTable from '../components/DataTable'
import AsyncBoundary from '../components/AsyncBoundary'
import GlossaryHeader from '../components/GlossaryHeader'
import { useCSV } from '../lib/useCSV'
import { CandidateGeneRecord } from '../lib/types'
import {
  ensemblPlantsUrl, ensemblGeneUrl, ncbiSearchAllUrl,
  positionToBp, referenceUrl, geneKind,
} from '../lib/externalLinks'

// Which outbound link makes sense depends on what kind of identifier the study recorded: a gene SYMBOL
// (AhWRI1, AhGSA1) gets an NCBI search; a Arahy.gnm2 gene MODEL opens in PeanutBase, PGDD 2.0 and the expression
// view; a functional description is not an identifier and gets no link.
const SYMBOLIC = new Set(['Gene symbol'])
const MODEL = new Set([
  'Arahy (Tifrunner gnm2.ann2)', 'Other gene model',
])
import { DEFAULT_ASSEMBLY } from '../lib/assemblies'

export const columns: ColumnDef<CandidateGeneRecord, any>[] = [
  { accessorKey: 'id', header: 'ID' },
  {
    accessorKey: 'gene',
    header: () => <GlossaryHeader label="Gene" term="candidate_gene" />,
    cell: ({ row }) => {
      const g = row.original.gene
      const kind = row.original.gene_type ?? ''
      const url = SYMBOLIC.has(kind)
        ? ncbiSearchAllUrl(g)
        : MODEL.has(kind) ? (ensemblGeneUrl(g) ?? ncbiSearchAllUrl(g)) : null
      return (
        <span className="inline-flex items-center gap-1.5">
          <span className="font-medium">{g}</span>
          {url && (
            <a href={url} target="_blank" rel="noreferrer"
               title={url.includes('ncbi') ? `Search ${g} in NCBI (Arachis hypogaea)` : `Open ${g} in PeanutBase`}
               className="text-wheat-500 hover:text-wheat-800">
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {MODEL.has(kind) && <PgddGeneBadge id={g} />}
        </span>
      )
    },
  },
  {
    id: 'expression',
    header: () => <GlossaryHeader label="Expression" term="gene_expression" />,
    cell: ({ row }) => {
      const r = row.original
      const ids = (r.gene_type ?? '').startsWith('Arahy')
        ? (String(r.gene).match(/Ah\d{2}g\d{6}/g) ?? []).filter((x) => chrOfGene(x))
        : []
      if (ids.length === 1) return <GeneStrip id={ids[0]} />
      return ids.length ? (
        <Link to={`/expression?genes=${encodeURIComponent(ids.join(','))}`}
          className="inline-flex items-center gap-1 whitespace-nowrap rounded border border-wheat-200 px-1.5 py-0.5 text-xs text-wheat-700 hover:bg-wheat-100"
          title="Expression across 29 peanut tissues">
          <BarChart3 className="h-3 w-3" /> Expression
        </Link>
      ) : <span className="text-wheat-300" aria-label="no Arahy.gnm2 gene model">—</span>
    },
  },
  {
    accessorKey: 'gene_type',
    header: 'Identifier',
    cell: ({ getValue }) => <span className="badge text-[10px]">{String(getValue() ?? '')}</span>,
  },
  { accessorKey: 'chromosome', header: () => <GlossaryHeader label="Chr" term="chromosome" /> },
  {
    accessorKey: 'records',
    header: 'Records',
    cell: ({ getValue }) => Number(getValue() ?? 0).toLocaleString(),
  },
  {
    accessorKey: 'position',
    header: () => <GlossaryHeader label="Position" term="position_interval" />,
    cell: ({ row }) => {
      const r = row.original
      const bp = positionToBp(r.position)
      const url = bp ? ensemblPlantsUrl(r.chromosome, bp) : null
      return (
        <span className="inline-flex items-center gap-1.5">
          {r.position || '—'}
          {url && (
            <a href={url} target="_blank" rel="noreferrer"
               title={`View ${r.chromosome}:${bp!.toLocaleString()} in Ensembl Plants (${DEFAULT_ASSEMBLY})`}
               className="text-wheat-500 hover:text-wheat-800">
              <MapPin className="h-3 w-3" />
            </a>
          )}
        </span>
      )
    },
  },
  { accessorKey: 'trait', header: () => <GlossaryHeader label="Trait" term="trait" /> },
  {
    accessorKey: 'qtl_name',
    header: () => <GlossaryHeader label="QTL" term="qtl" />,
    cell: ({ row }) => {
      const q = row.original.qtl_name
      if (!q) return '—'
      const url: string | null = null
      return url ? (
        <a className="underline" href={url} target="_blank" rel="noreferrer">{q}</a>
      ) : q
    },
  },
  {
    accessorKey: 'reference',
    header: 'Reference',
    cell: ({ row }) => {
      const r = row.original
      const url = referenceUrl(r.doi, r.reference)
      return url
        ? <a className="underline" href={url} target="_blank" rel="noreferrer">{r.reference}</a>
        : r.reference
    },
  },
  {
    id: 'links',
    header: 'Resources',
    cell: ({ row }) => {
      const r = row.original
      const kind = r.gene_type ?? ''
      const gg = SYMBOLIC.has(kind)
        ? ncbiSearchAllUrl(r.gene)
        : kind === 'Other identifier' && geneKind(r.gene) === 'symbol' ? ncbiSearchAllUrl(r.gene) : null
      const bp = positionToBp(r.position)
      const model = MODEL.has(kind) ? ensemblGeneUrl(r.gene) : null
      const ens = model ?? (bp ? ensemblPlantsUrl(r.chromosome, bp) : null)
      return (
        <div className="flex flex-wrap gap-1.5">
          {gg && (
            <a href={gg} target="_blank" rel="noreferrer"
               className="btn px-2 py-1 text-[11px]" title="Search NCBI (Gene, Protein, Nucleotide, PubMed) restricted to Arachis hypogaea">
              <Dna className="h-3 w-3" /> NCBI
            </a>
          )}
          {ens && (
            <a href={ens} target="_blank" rel="noreferrer"
               className="btn px-2 py-1 text-[11px]" title="Genome browser at this position">
              <MapPin className="h-3 w-3" /> {model ? 'PeanutBase' : 'Browser'}
            </a>
          )}
        </div>
      )
    },
  },
]

export default function CandidateGenesPage() {
  const { data, loading, error } = useCSV<CandidateGeneRecord>('candidate_genes.csv')
  return (
    <div>
      <PageHero
        eyebrow="Data"
        title="Candidate genes"
        subtitle="Genes proposed as underlying a mapped QTL interval, collected from every record that names one, with the link that fits the identifier: an NCBI search for a gene symbol; PeanutBase, PGDD 2.0 and the expression profile for a Arahy.gnm2 gene model."
        variant="side"
      />
      <AsyncBoundary loading={loading} error={error}>
        <p className="mb-4 text-sm text-wheat-700">
          Candidate genes given as Arahy.gnm2 gene models (AhNNgnnnnnn) link to their expression across 22 tissues. To compare all candidate genes of one trait in one heatmap, open{' '}
          <Link className="underline" to="/expression?candidates=all">Gene expression → candidate genes by trait</Link>.
        </p>
        <DataTable wrap data={data} columns={columns} filename="peanutqtldb_candidate_genes.csv" />
        <p className="mt-4 text-xs text-wheat-500">
          The <em>Identifier</em> column states what kind of thing was recorded, because the three
          kinds are not interchangeable: a curated gene <strong>symbol</strong> opens an NCBI
          search (Gene, Protein, Nucleotide, PubMed; Arachis hypogaea), an annotation <strong>gene model</strong> is a
          feature on one specific assembly release and is shown in PeanutBase and in PGDD 2.0 (synteny and
          duplication type), with its expression profile, and a <strong>functional annotation</strong> (an
          InterPro domain description) is not an identifier at all and so carries no link.
        </p>
        <p className="mt-2 text-xs text-wheat-500">
          Genes proposed by the studies are listed here; for genes suggested by position for every QTL
          interval, see the <em>Putative cand. (by position)</em> column of the QTL and MetaQTL tables. Positional browser links open the PeanutBase JBrowse of{' '}
          <strong>{DEFAULT_ASSEMBLY}</strong>.
        </p>
      </AsyncBoundary>
    </div>
  )
}
