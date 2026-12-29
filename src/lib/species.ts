/**
 * Everything that differs between the species databases built on this framework (WheatQTLdb, SoybeanQTLdb, ...).
 * The rest of the site reads these constants; a new species is a new copy of this file plus its data.
 */
export const SPECIES = {
  id: 'peanut',
  db: 'PeanutQTLdb',
  dbAccent: ['Peanut', 'QTL', 'db'] as [string, string, string],
  version: 'v1.0',
  tagline: 'Curated peanut QTL',
  latin: 'Arachis hypogaea',
  common: 'peanut',
  commonPlural: 'peanut',
  seedOrgan: 'seed',
  assembly: {
    short: 'Arahy.gnm2',
    long: 'Tifrunner reference genome, assembly 2 (Arahy.gnm2, Tifrunner.gnm2)',
    url: 'https://data.legumeinfo.org/Arachis/hypogaea/genomes/Tifrunner.gnm2.J5K5/',
  },
  chromosomes: ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10', 'B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'B07', 'B08', 'B09', 'B10'],
  /** Tifrunner gnm2 pseudomolecule lengths (bp), from the LIS datastore genome index. */
  lengths: {A01: 112420854, A02: 103302290, A03: 143109472, A04: 128801742, A05: 116542366, A06: 118975115, A07: 81752458, A08: 51529986, A09: 120499698, A10: 117076737, B01: 149287806, B02: 120530088, B03: 146301462, B04: 143237272, B05: 160028458, B06: 151242074, B07: 134191082, B08: 135027066, B09: 159361216, B10: 145034356} as Record<string, number>,
  /** Not estimated for peanut yet: drawn at mid-chromosome for orientation only. */
  centromeres: {A01: 0.5, A02: 0.5, A03: 0.5, A04: 0.5, A05: 0.5, A06: 0.5, A07: 0.5, A08: 0.5, A09: 0.5, A10: 0.5, B01: 0.5, B02: 0.5, B03: 0.5, B04: 0.5, B05: 0.5, B06: 0.5, B07: 0.5, B08: 0.5, B09: 0.5, B10: 0.5} as Record<string, number>,
  centromereNote: 'Centromere positions are not drawn to scale (placeholder at mid-chromosome).',
  /** Allotetraploid: A subgenome (A. duranensis-derived) and B subgenome (A. ipaensis-derived). */
  subgenomes: ['A', 'B'] as string[],
  traitCategories: ['Yield and pod traits', 'Seed size and weight', 'Oil and fatty acids', 'Seed protein and nutrition', 'Pod and seed appearance', 'Fungal disease resistance', 'Viral disease resistance', 'Bacterial wilt resistance', 'Pest and nematode resistance', 'Aflatoxin and seed contamination', 'Abiotic stress tolerance', 'Phenology and maturity', 'Plant architecture', 'Physiology', 'Other'] as const,
  traitColors: {'Yield and pod traits': '#2e7d32', 'Seed size and weight': '#c9973f', 'Oil and fatty acids': '#d4a017', 'Seed protein and nutrition': '#a16207', 'Pod and seed appearance': '#8d6e63', 'Fungal disease resistance': '#c62828', 'Viral disease resistance': '#7cb342', 'Bacterial wilt resistance': '#ad1457', 'Pest and nematode resistance': '#ef6c00', 'Aflatoxin and seed contamination': '#7b1fa2', 'Abiotic stress tolerance': '#0e7490', 'Phenology and maturity': '#0f9178', 'Plant architecture': '#a05a2c', 'Physiology': '#5e35b1', 'Other': '#94a3b8'} as Record<string, string>,
  traitClasses: {
    'Yield and seed': ['Yield and pod traits', 'Seed size and weight', 'Pod and seed appearance'],
    'Seed quality': ['Oil and fatty acids', 'Seed protein and nutrition', 'Aflatoxin and seed contamination'],
    'Biotic stress': ['Fungal disease resistance', 'Viral disease resistance', 'Bacterial wilt resistance', 'Pest and nematode resistance'],
    'Abiotic stress': ['Abiotic stress tolerance'],
    'Development and architecture': ['Phenology and maturity', 'Plant architecture', 'Physiology'],
    Others: ['Other'],
  } as Record<string, string[]>,
  traitTissue: {'Yield and pod traits': 'pod', 'Seed size and weight': 'seed', 'Oil and fatty acids': 'seed', 'Seed protein and nutrition': 'seed', 'Pod and seed appearance': 'pod', 'Fungal disease resistance': 'leaf', 'Viral disease resistance': 'leaf', 'Bacterial wilt resistance': 'root', 'Pest and nematode resistance': 'root', 'Aflatoxin and seed contamination': 'seed', 'Abiotic stress tolerance': 'leaf', 'Phenology and maturity': 'flower', 'Plant architecture': 'shoot', 'Physiology': 'leaf', 'Other': 'leaf'} as Record<string, string>,
  geneId: /^Ah\d{2}g\d{6}$/,
  pgdd: {
    /** Genomes offered in synteny search, each with an example gene that has a match. */
    syntenyGenomes: [["Aradu", "Arachis duranensis (A genome)", "Ad_v2.0_11151"], ["Araip", "Arachis ipaensis (B genome)", "Ai_v2.0_12587"], ["Aste", "Arachis stenosperma", "LOC130947433"], ["Vun", "Cowpea", "VuZN016.03G204500"], ["Cca", "Pigeonpea", "Cc_v2.0_08826"], ["Gsoj", "Wild soybean", "Gso_yesheng71_07G019360"], ["Ath", "Arabidopsis thaliana", "Col-CEN_02G030180"]] as [string, string, string][],
    /** True when the gene pairs are tables on this site (public/data/synteny) instead of live PGDD queries. */
    pairTables: true,
    url: 'https://chibba.agtec.uga.edu',
    code: 'AhypTifrunner2',
    locus: (gene: string) => `AhypTifrunner2_arahy.Tifrunner.gnm2.ann2.${gene}.1`,
    partners: [
      ['Adur', 'A. duranensis (A genome)'], ['Aipa', 'A. ipaensis (B genome)'], ['Amon', 'A. monticola (wild tetraploid)'], ['Aste', 'A. stenosperma'], ['AcarK10017', 'A. cardenasii'], ['AbatFigshare21', 'A. batizocoi'], ['AhypTifrunner', 'Tifrunner gnm1'], ['AhypShitouqi', 'Shitouqi'],
    ] as [string, string][],
    pangenome: 'Arachis_hypogaea',
    selfPlot: true,
  },
  links: {
    gene: (g: string) => `https://www.peanutbase.org/tools/search/gene.html?q=${encodeURIComponent(g)}`,
    geneLabel: 'PeanutBase',
    genomeBrowser: 'https://www.peanutbase.org/',
    community: [
      { name: 'PeanutBase', url: 'https://www.peanutbase.org/' },
      { name: 'LegumeInfo (LIS)', url: 'https://legumeinfo.org/' },
    ],
  },
  contactEmail: '',
} as const

export type SpeciesTraitCategory = (typeof SPECIES.traitCategories)[number]
