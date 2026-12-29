import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import PageHero from '../components/PageHero'
import { GLOSSARY } from '../lib/glossary'

const faqs = [
  {
    q: 'What are "machine-extracted" records?',
    a: 'Loci read automatically from the tables and supplements of open-access papers. They enter the database only when the paper is a peanut study, the row reports a trait and a plausible statistic (LOD 2.5 or more, or P of 1e-4 or less, with significant SNPs reduced to one lead SNP per 500 kb), and the locus could be placed on Arahy.gnm2. They have not been checked by hand and are labelled "Literature (auto)" in the Source column; everything that failed these checks is kept for manual curation instead.',
  },
  {
    q: 'Which meta-QTL analyses are included?',
    a: 'Both published peanut meta-QTL analyses we found: Lu et al. (2018, BMC Genomics; 40 meta-QTL and 9 consensus meta-QTL with Tifrunner gnm1 positions) and Sahu et al. (2025, Frontiers in Plant Science; 70 meta-QTL on a consensus map). Their input QTL are added under the original studies when those studies have no records of their own; they carry only a linkage group and cM interval, so they appear in the tables but not on the genome.',
  },
  {
    q: 'How are intervals sized for QTL reported only as a peak?',
    a: 'When a paper gives the peak, the R² of the QTL and the population size N, the 95% confidence interval is estimated as 530/(N·R²) cM for F2 and backcross populations (Darvasi & Soller 1997) or 163/(N·R²) cM for recombinant inbred lines (Guo et al. 2006), the method used by the Sorghum QTL Atlas, and converted to base pairs with the local cM-to-bp ratio of the Consensus 4.0 map. Records sized this way say so in the Placement column; other peak-only records are searched within 1 Mb of the peak.',
  },
  {
    q: 'How do I search near a position, by study or through synteny?',
    a: 'Type a window such as "B09:155 ± 1 Mb" (or "B09:155000000 within 1 Mb") in Search; use the Study box for an author, year, title word or DOI, or click a record count on the Publications page. Synteny search takes a gene of a wild Arachis genome in PGDD 2.0 and lists the peanut regions collinear with it, with the QTL mapped there.',
  },
  {
    q: 'What is the difference between a QTL, a GWAS association and a meta-QTL?',
    a: `${GLOSSARY.qtl} ${GLOSSARY.mta} ${GLOSSARY.metaqtl}`,
  },
  {
    q: 'Where do the records come from?',
    a: 'From the PeanutBase QTL and GWAS collections (via the open LegumeInfo datastore), loci curated from published papers, the two published peanut meta-QTL analyses and their input QTL (credited to the original studies), and genetic maps from PeanutBase and PeanutGR. Each record names its source and links to it.',
  },
  {
    q: 'Which genome are the positions on, and how were they converted?',
    a: 'All positions are on Tifrunner gnm2 (chromosomes A01-A10 = Arahy.01-10 and B01-B10 = Arahy.11-20), the peanut genome in PGDD 2.0 (AhypTifrunner2). Records are placed from the gnm2 positions of their markers (LIS remapped Axiom array and SSR sets); SSRs that amplify on both subgenomes are placed on the chromosome of the linkage group of the record. gnm1 positions are converted through markers placed on both assemblies.',
  },
  {
    q: 'Why do some records have no position?',
    a: 'A record is left unplaced rather than guessed when its markers have no physical position and its genetic map cannot be anchored, when a converted interval would split across chromosomes, or when the source gives no position at all. Unplaced records are still listed in Search and Downloads.',
  },
  {
    q: 'How are traits classified?',
    a: 'Each record keeps the trait as the study named it (the Parameter column) and is counted under one of 14 trait categories (e.g. oil and fatty acids, fungal disease resistance, aflatoxin and seed contamination, plant architecture).',
  },
  {
    q: 'What do PVE, R² and LOD mean?',
    a: `${GLOSSARY.pve} ${GLOSSARY.lod} ${GLOSSARY.position_interval}`,
  },
  {
    q: 'How are the genes in a QTL ranked?',
    a: GLOSSARY.putative_candidate,
  },
  {
    q: 'How does PeanutQTLdb use PGDD 2.0?',
    a: 'Every gene links to its PGDD 2.0 locus page (genome AhypTifrunner2), the circos view draws the A-B homoeologous blocks from PGDD self-synteny, and synteny search starts from genes of the wild diploid progenitors (A. duranensis, A. ipaensis) and other Arachis genomes. PGDD Locus Search lists the peanut QTL that overlap a gene.',
  },
  {
    q: 'Some records say "machine-extracted". What does that mean?',
    a: 'They were read automatically from the locus tables of open-access papers. They carry the table they came from and are flagged until checked by hand, so treat them as leads.',
  },
  {
    q: 'Can I contribute data or report an error?',
    a: 'Yes. Email the maintainer with the record ID (or a CSV/XLSX of new records) and the source publication; see the Contact page.',
  },
]

export default function FAQ() {
  return (
    <div>
      <PageHero
        eyebrow="FAQ"
        title="Frequently Asked Questions"
        subtitle="Definitions, scope, curation methodology and contribution policy."
        variant="side"
      />
      <div className="space-y-2">
        {faqs.map((f, i) => (
          <Item key={i} n={i + 1} q={f.q} a={f.a} />
        ))}
      </div>
    </div>
  )
}

function Item({ n, q, a }: { n: number; q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-lg border border-wheat-200 bg-white">
      <button
        className="flex w-full items-center justify-between px-4 py-3 text-left font-medium"
        onClick={() => setOpen(!open)}
      >
        <span>{n}. {q}</span>
        <ChevronDown className={`h-4 w-4 flex-shrink-0 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="border-t border-wheat-200 px-4 py-3 text-sm text-wheat-700">{a}</div>}
    </div>
  )
}
