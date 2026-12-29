import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'

type Step = { title: string; text: string; to: string; link: string }
const STEPS: Step[] = [
  { title: 'Find the loci for a trait', text: 'Search matches trait names, locus names, markers, genes and references. Narrow the table by trait, chromosome, record type or variance explained. The web address keeps your filters, so a search can be bookmarked or shared.', to: '/search?q=late%20leaf%20spot', link: 'Search for late leaf spot' },
  { title: 'Look inside a region', text: 'Type a chromosome and a range in Mb or base pairs. The results list the loci whose interval overlaps it, and only records with a position on Tifrunner gnm2 can match.', to: '/search?q=A05%3A107-108%20Mb', link: 'Open A05, 107 to 108 Mb' },
  { title: 'Start from a gene', text: 'A gene ID finds the loci that contain it. Ah08g309800 is AhWRI1, reported for seed oil content.', to: '/search?q=Ah08g309800', link: 'Search for Ah08g309800' },
  { title: 'See where studies agree', text: 'Hotspots are 1-Mb windows where more independent studies report loci than random placement would give. Peanut has few mapped studies so far, so few regions pass that test.', to: '/hotspots', link: 'Open the hotspots' },
  { title: 'Rank the genes in an interval', text: 'Genes score a point each for expression in the tissue where the trait forms, preference for that tissue, a matching annotation, and being named by a study. The ranking suggests where to look first and is not proof of function.', to: '/expression?region=A05%3A107000000-108000000&label=A05%20hotspot&trait=Yield%20and%20pod%20traits', link: 'Rank the genes in the A05 hotspot' },
  { title: 'View the whole genome', text: 'Draw the loci on the 20 chromosomes as an ideogram, a circos plot or a landscape. In the circos view, the links join A and B chromosomes that share ancestry.', to: '/map', link: 'Open the genome map' },
  { title: 'Convert older coordinates', text: 'Paste Tifrunner gnm1 positions to get gnm2 positions. A position that cannot be placed between shared markers is reported as not converted.', to: '/convert', link: 'Open the converter' },
  { title: 'Take the data with you', text: 'Every table can be downloaded as CSV. Check the Placement and Source columns before using a position, because some records were read from papers automatically.', to: '/downloads', link: 'Go to downloads' },
]

export default function Tutorial() {
  return (
    <div>
      <PageHero eyebrow="Tutorial" title="From a trait to a candidate gene" subtitle="Each step opens a working example in the database." variant="side" />
      <ol className="max-w-4xl">
        {STEPS.map((s) => (
          <li key={s.title} className="border-t border-wheat-200 py-6 first:border-0 first:pt-0">
            <h2 className="text-xl font-bold text-wheat-900">{s.title}</h2>
            <p className="mt-1 text-wheat-700">{s.text}</p>
            <Link to={s.to} className="mt-2 inline-block py-1 font-semibold text-green-700 underline underline-offset-4 hover:text-green-900">{s.link}</Link>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-wheat-700">Missing a study or found a mistake? <Link to="/contact" className="underline">Tell us</Link>.</p>
    </div>
  )
}
