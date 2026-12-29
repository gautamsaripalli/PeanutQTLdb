# PeanutQTLdb

Published QTL, GWAS associations and meta-QTL for cultivated peanut (*Arachis hypogaea*), with positions on the Tifrunner gnm2 genome where the source studies allow.

PeanutQTLdb is part of the [PlantQTLdb consortium](https://chibba.agtec.uga.edu/PlantQTLdb).

## Contents

- 5,162 QTL and GWAS records from 118 studies, read from published tables and PeanutBase
- Parentage of 605 named peanut lines, with a pedigree viewer
- 119 published meta-QTL
- Cloned genes, 25 genetic maps, gene expression in 22 tissues, and links to synteny in PGDD 2.0

Each record names its source and states how its position was obtained. Records labelled "Literature (auto)" were read from papers automatically and have not been checked by hand.

## Run it locally

```bash
npm install
npm run dev
```

`npm run build` writes the static site to `dist/`. The data tables are plain CSV files in `public/data/`.

## Citation

A paper is in preparation. Until it appears, cite the original study of each record you use, and PeanutBase where it is the source.
