// Peanut reference assemblies (Tifrunner). Lengths from the LIS datastore genome indexes (data/raw/genomes/*.fai).
//
// Peanut QTL are reported on genetic maps or on Tifrunner gnm1 / gnm2 (or diploid progenitor genomes). The site shows
// everything on Tifrunner gnm2 (Arahy.gnm2, the PGDD 2.0 "AhypTifrunner2" genome) and keeps each published position.
// Chromosomes are named by subgenome: A01-A10 (= Arahy.01-10, A. duranensis-derived), B01-B10 (= Arahy.11-20, A. ipaensis-derived).

export interface Assembly {
  accession: string
  name: string
  cultivar: string
  year: number
  /** The reference everything is shown on. */
  primary: boolean
  lengths: Record<string, number>
}

export const ASSEMBLIES: Record<string, Assembly> = {
  'Arahy.gnm2': {
    accession: 'LIS Tifrunner.gnm2.J5K5',
    name: 'Arahy.gnm2',
    cultivar: 'Tifrunner',
    year: 2021,
    primary: true,
    lengths: {'A01': 112420854, 'A02': 103302290, 'A03': 143109472, 'A04': 128801742, 'A05': 116542366, 'A06': 118975115, 'A07': 81752458, 'A08': 51529986, 'A09': 120499698, 'A10': 117076737, 'B01': 149287806, 'B02': 120530088, 'B03': 146301462, 'B04': 143237272, 'B05': 160028458, 'B06': 151242074, 'B07': 134191082, 'B08': 135027066, 'B09': 159361216, 'B10': 145034356},
  },
  'Arahy.gnm1': {
    accession: 'LIS Tifrunner.gnm1.KYV3',
    name: 'Arahy.gnm1',
    cultivar: 'Tifrunner',
    year: 2019,
    primary: false,
    lengths: {'A01': 112420854, 'A02': 102981163, 'A03': 143813506, 'A04': 128801742, 'A05': 115930344, 'A06': 115504342, 'A07': 81119488, 'A08': 51897010, 'A09': 120519698, 'A10': 117088237, 'B01': 149299306, 'B02': 120579088, 'B03': 146725006, 'B04': 143237272, 'B05': 160879708, 'B06': 154808347, 'B07': 134922436, 'B08': 135150084, 'B09': 158625764, 'B10': 143980330},
  },
}

/** The assembly every position on the site is on. */
export const DEFAULT_ASSEMBLY = 'Arahy.gnm2'

export function assemblyFor(name?: string | null): Assembly | null {
  if (!name) return ASSEMBLIES[DEFAULT_ASSEMBLY] ?? null
  return ASSEMBLIES[name] ?? null
}

export function lengthDelta(a: string, b: string, chromosome: string): number | null {
  const A = ASSEMBLIES[a]?.lengths[chromosome]
  const B = ASSEMBLIES[b]?.lengths[chromosome]
  if (!A || !B) return null
  return (B - A) / A
}
