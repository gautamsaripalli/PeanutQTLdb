import PageHero from '../components/PageHero'

export default function Credits() {
  return (
    <div>
      <PageHero eyebrow="Attribution" title="Credits & licences"
        subtitle="Every record carries its source. Please cite the original study and the database it came from when you reuse it." variant="side" />
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Data sources</h2>
        <ul className="ml-6 list-disc space-y-2 text-sm text-wheat-800">
          <li><strong>PeanutBase</strong> QTL, GWAS, genetic maps and marker positions, from the LegumeInfo / PeanutBase datastore
            (<a className="underline" href="https://data.legumeinfo.org/Arachis/hypogaea/" target="_blank" rel="noreferrer">data.legumeinfo.org/Arachis/hypogaea</a>). Each record links to its datastore collection.</li>
          <li><strong>Published meta-QTL analyses</strong>: Lu Q et al. (2018) BMC Genomics, doi:10.1186/s12864-018-5288-3; Sahu A et al. (2025) Frontiers in Plant Science, doi:10.3389/fpls.2025.1539641.</li>
          <li><strong>PeanutGR</strong> (Peanut Genome Resource, Fujian Agriculture and Forestry University): eleven genetic maps, marker primer sets and the parentage of nine Chinese cultivars
            (<a className="underline" href="https://pgr.itps.ncku.edu.tw/mapbrowse.php" target="_blank" rel="noreferrer">pgr.itps.ncku.edu.tw</a>).</li>
          <li><strong>Genome and annotation</strong>: Tifrunner gnm2 and the gnm2.ann2 gene models, and Tifrunner gnm1 for coordinate conversion, from the LegumeInfo datastore.</li>
          <li><strong>Expression</strong>: Clevenger J et al. (2016) A developmental transcriptome map for allotetraploid <em>Arachis hypogaea</em>. Frontiers in Plant Science 7, doi:10.3389/fpls.2016.01446 (gnm2.ann2 TPM via the LegumeInfo datastore).</li>
          <li><strong>Synteny</strong>: collinear blocks from <a className="underline" href="https://chibba.agtec.uga.edu/" target="_blank" rel="noreferrer">PGDD 2.0</a>.</li>
        </ul>
      </section>
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-semibold">How to cite</h2>
        <p className="text-sm text-wheat-700">A paper describing PeanutQTLdb is in preparation. Until it appears, please cite the original publication of each record you use
          and PeanutBase, and refer to the site as: PeanutQTLdb v1.0, part of the PlantQTLdb consortium (https://chibba.agtec.uga.edu/PlantQTLdb).</p>
      </section>
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-semibold">Imagery</h2>
        <p className="text-sm text-wheat-700">Home-page photograph: "Peanut Plant Harvest" (Ashford, Alabama, October 2019) by Alabama Extension, Wikimedia Commons, released under CC0
          (<a className="underline" href="https://commons.wikimedia.org/wiki/File:Peanut_Plant_Harvest_-_49234850307.jpg" target="_blank" rel="noreferrer">source</a>).</p>
      </section>
      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-semibold">Maintenance</h2>
        <p className="text-sm text-wheat-700">Maintained by Ankush Sharma (<a className="underline" href="mailto:mr.ank2999@gmail.com?subject=PeanutQTLdb">mr.ank2999@gmail.com</a>).
          The site is built on the WheatQTLdb v3.0 framework; its code is MIT-licensed.</p>
      </section>
    </div>
  )
}
