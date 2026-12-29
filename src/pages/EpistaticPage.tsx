import { ColumnDef } from '@tanstack/react-table'
import PageHero from '../components/PageHero'
import DataTable from '../components/DataTable'
import AsyncBoundary from '../components/AsyncBoundary'
import GlossaryHeader from '../components/GlossaryHeader'
import { useCSV } from '../lib/useCSV'
import { EpistaticRecord } from '../lib/types'
import { referenceUrl } from '../lib/externalLinks'

export const columns: ColumnDef<EpistaticRecord, any>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'species', header: 'Species' },
  { accessorKey: 'trait', header: () => <GlossaryHeader label="Trait" term="trait" /> },
  { accessorKey: 'parameter', header: () => <GlossaryHeader label="Parameter" term="parameter" /> },
  { accessorKey: 'qtl1', header: () => <GlossaryHeader label="QTL 1" term="epistatic" /> },
  { accessorKey: 'chromosome1', header: () => <GlossaryHeader label="Chr 1" term="chromosome" /> },
  { accessorKey: 'qtl2', header: () => <GlossaryHeader label="QTL 2" term="epistatic" /> },
  { accessorKey: 'chromosome2', header: () => <GlossaryHeader label="Chr 2" term="chromosome" /> },
  { accessorKey: 'environment', header: 'Environment' },
  { accessorKey: 'p_value', header: 'P' },
  { accessorKey: 'pve', header: () => <GlossaryHeader label="PVE / R²" term="pve" /> },
  { accessorKey: 'method', header: () => <GlossaryHeader label="Method" term="method" /> },
  {
    accessorKey: 'reference', header: 'Reference',
    cell: ({ row }) => {
      const r = row.original
      const url = referenceUrl(r.doi, r.reference)
      return url ? <a className="underline" href={url} target="_blank" rel="noreferrer">{r.reference || r.doi}</a> : (r.reference || '')
    },
  },
]

export default function EpistaticPage() {
  const { data, loading, error } = useCSV<EpistaticRecord>('epistatic.csv')
  return (
    <div>
      <PageHero
        eyebrow="Data"
        title="Epistatic QTL"
        subtitle="Tests of whether two plant-height QTL act together, in 46 QTL pairs over three years. Two have P < 0.05, about as many as chance alone would give, so there is no clear sign of interaction."
        variant="side"
      />
      <AsyncBoundary loading={loading} error={error}>
        <DataTable data={data} columns={columns} filename="peanutqtldb_epistatic.csv" />
      </AsyncBoundary>
    </div>
  )
}
