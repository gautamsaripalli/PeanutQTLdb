import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHero from '../components/PageHero'

export default function About() {
  return (
    <div>
      <PageHero
        eyebrow="About"
        title="A curated QTL and GWAS database for peanut"
        subtitle="PeanutQTLdb brings published peanut QTL, GWAS associations and meta-QTL onto one reference genome, Tifrunner gnm2, and connects each interval to its genes, their expression and their synteny across Arachis in PGDD 2.0."
        variant="side"
      />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 text-wheat-800 lg:col-span-2">
          <section>
            <h2 className="text-xl font-semibold text-wheat-900">Scope</h2>
            <p className="mt-2 text-sm leading-relaxed">
              PeanutQTLdb holds QTL from linkage mapping in biparental, MAGIC and NAM populations, marker–trait associations from
              genome-wide association studies, and published meta-QTL of cultivated peanut (<em>Arachis hypogaea</em>). Records come from
              the PeanutBase QTL and GWAS collections (distributed through the LIS datastore), from a curated literature catalogue, and
              from the two published peanut meta-QTL analyses (Lu et al. 2018; Sahu et al. 2025), whose input QTL are credited to the
              original studies. Genetic maps and markers from PeanutBase and from the PeanutGR genome resource (FAFU) are included.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-wheat-900">One coordinate system</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Peanut QTL have been reported on genetic maps in cM, on Tifrunner gnm1 and gnm2, and on the diploid progenitor genomes.
              Every record is placed on <strong>Tifrunner gnm2</strong> (chromosomes A01–A10 and B01–B10) by the most direct route
              available: its gnm2 position as published, the gnm2 positions of its flanking or peak markers (LIS remapped Axiom and SSR
              marker sets), or conversion from gnm1 through markers placed on both assemblies. Because many SSRs amplify on both
              subgenomes, a marker is placed on the chromosome of the record's own linkage group. The route is stated in each record's
              <em> Placement</em> column, and the published position is kept beside it.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-wheat-900">From interval to gene</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Each interval of up to 5 Mb lists its gnm2.ann2 genes ranked by expression in the trait's tissues (Tifrunner developmental
              transcriptome, 22 tissues including pegs, pods and seeds; Clevenger et al. 2016), tissue preference and annotation. Peanut is
              an allotetraploid of an A-genome and a B-genome diploid, so the circos view draws the A–B homoeologous blocks, and each gene
              card links to its collinear blocks in the wild diploids and other <em>Arachis</em> genomes in PGDD 2.0.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold text-wheat-900">Data availability</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Every table is plain CSV on the <Link className="underline" to="/downloads">Downloads</Link> page, and every record names
              its source. PeanutQTLdb is part of the PlantQTLdb consortium.
            </p>
          </section>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/faq" className="btn text-sm">Curation methods &amp; FAQ <ArrowRight className="h-3.5 w-3.5" /></Link>
            <Link to="/credits" className="btn text-sm">How to cite these data <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
        </div>
        <aside className="card h-fit space-y-3 text-sm">
          <h3 className="font-semibold text-wheat-900">At a glance</h3>
          <dl className="space-y-2">
            <div><dt className="text-xs font-medium uppercase tracking-wide text-wheat-600">Record types</dt><dd>QTL, GWAS associations, meta-QTL, genetic maps</dd></div>
            <div><dt className="text-xs font-medium uppercase tracking-wide text-wheat-600">Species</dt><dd><em>Arachis hypogaea</em> (peanut); synteny to wild <em>Arachis</em></dd></div>
            <div><dt className="text-xs font-medium uppercase tracking-wide text-wheat-600">Genome reference</dt><dd>Tifrunner gnm2 (gnm2.ann2 genes), LIS datastore Tifrunner.gnm2.J5K5</dd></div>
            <div><dt className="text-xs font-medium uppercase tracking-wide text-wheat-600">Licence</dt><dd>MIT (code) · see <Link className="underline" to="/credits">Credits</Link> for data attribution</dd></div>
            <div><dt className="text-xs font-medium uppercase tracking-wide text-wheat-600">Companion resource</dt><dd><a className="underline" href="https://chibba.agtec.uga.edu/" target="_blank" rel="noreferrer">PGDD 2.0</a>: synteny and gene duplication (genome AhypTifrunner2)</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  )
}
