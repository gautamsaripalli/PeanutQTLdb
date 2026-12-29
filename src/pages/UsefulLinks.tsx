import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'

interface Resource {
  name: string
  url: string
  desc: string
  logo: string
  category: 'Database' | 'Browser' | 'Programme' | 'Portal'
}

const BASE = import.meta.env.BASE_URL
const resources: Resource[] = [
  { name: 'PGDD 2.0', url: 'https://chibba.agtec.uga.edu/', desc: 'Plant Genome Duplication Database: synteny, whole-genome duplications and gene duplication types for 2,300+ plant genomes, including peanut Tifrunner gnm2 (AhypTifrunner2), 17 other cultivated peanut genomes and the wild diploid and tetraploid Arachis. Gene cards here link to it; PlantQTLdb is hosted there.', logo: `${BASE}images/logos/pgdd.png`, category: 'Database' },
  { name: 'PeanutBase', url: 'https://www.peanutbase.org/', desc: 'Peanut genetics and genomics database (part of the Legume Information System): QTL and GWAS collections, genetic maps, markers, genomes and browsers.', logo: '', category: 'Database' },
  { name: 'Peanut Genome Resource (FAFU, NCKU)', url: 'https://pgr.itps.ncku.edu.tw/mapbrowse.php', desc: 'Peanut Genome Resource of Fujian Agriculture and Forestry University: genetic maps, marker primer sets and QTL figures; its maps and markers are included here.', logo: '', category: 'Database' },
  { name: 'LegumeInfo / LIS datastore', url: 'https://data.legumeinfo.org/Arachis/hypogaea/', desc: 'Open datastore of the Legume Information System: Arachis genomes, annotations, markers, QTL, GWAS, maps and expression, the files this database is built from.', logo: '', category: 'Portal' },
  { name: 'PeanutBase genome browsers', url: 'https://www.peanutbase.org/tools/browsers/', desc: 'Genome browsers for Tifrunner and the diploid progenitors. Position links here open them.', logo: '', category: 'Browser' },
  { name: 'SoybeanQTLdb', url: 'https://soybeanqtldb.org/', desc: 'The soybean member of the PlantQTLdb consortium.', logo: '', category: 'Database' },
  { name: 'WheatQTLdb v3.0', url: 'https://wheatqtldbv3.org/', desc: 'The wheat member of the PlantQTLdb consortium, whose framework this site uses.', logo: '', category: 'Database' },
]

const categoryColors: Record<Resource['category'], string> = {
  Database: 'bg-emerald-100 text-emerald-800',
  Browser: 'bg-blue-100 text-blue-800',
  Programme: 'bg-amber-100 text-amber-800',
  Portal: 'bg-purple-100 text-purple-800',
}

function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noreferrer"
      className="group relative flex flex-col overflow-hidden rounded-xl border border-wheat-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md hover:border-wheat-400"
    >
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-20 items-center justify-center overflow-hidden rounded-lg bg-wheat-50 p-2">
            {resource.logo && <img
              src={resource.logo}
              alt={`${resource.name} logo`}
              className="h-full w-full object-contain"
              onError={(e) => {
                const target = e.currentTarget
                target.style.display = 'none'
                target.nextElementSibling?.classList.remove('hidden')
              }}
            />}
            <div className={`${resource.logo ? 'hidden' : ''} flex h-full w-full items-center justify-center`}>
              <span className="text-lg font-bold text-wheat-600">{resource.name.slice(0, 2)}</span>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-wheat-900 group-hover:text-wheat-700">
              {resource.name}
            </h3>
            <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${categoryColors[resource.category]}`}>
              {resource.category}
            </span>
          </div>
        </div>
        <ExternalLink className="h-4 w-4 text-wheat-400 transition-colors group-hover:text-wheat-600" />
      </div>
      <p className="text-sm leading-relaxed text-wheat-700">
        {resource.desc}
      </p>
    </a>
  )
}

export default function UsefulLinks() {
  return (
    <div className="space-y-8">
      <PageHero
        eyebrow="Resources"
        title="Useful Links"
        subtitle="Peanut and legume genomics databases, genome browsers and the companion resources of the PlantQTLdb consortium."
        variant="side"
      />

      <section>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-wheat-900">Partner Resources</h2>
          <span className="text-sm text-wheat-600">{resources.length} resources</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map((r) => (
            <ResourceCard key={r.url} resource={r} />
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-wheat-200 bg-white p-6">
        <h3 className="mb-3 font-semibold text-wheat-900">Suggest a Resource</h3>
        <p className="text-sm text-wheat-700">
          Know a peanut genomics resource we should list?{' '}
          <Link to="/contact" className="font-medium underline hover:text-wheat-900">
            Contact us
          </Link>{' '}
          with the URL and a brief description.
        </p>
      </section>
    </div>
  )
}
