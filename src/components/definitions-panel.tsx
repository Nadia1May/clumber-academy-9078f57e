import { useMemo, useState } from "react";
import { ChevronDown, Eye, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export type DefinitionPart =
  | string
  | {
      blank: string;
    };

export type DefinitionRow = {
  id: string;
  unit: string;
  subtopic?: string;
  term: string;
  /** When true, the left-hand term is blanked out across Easy, Medium, and Hard */
  missingTerm?: boolean;
  /** Full definition text (used for Hard mode and model answer reveal) */
  definition: string;
  /** Definition split into plain text and `{ blank: "keyword" }` items for Easy & Medium */
  parts: DefinitionPart[];
  /** Optional similar/nearby words to include in the Medium word bank */
  distractors?: string[];
};

type Difficulty = "easy" | "medium" | "hard";

const NEARBY_DISTRACTORS = [
  "active transport",
  "osmosis",
  "diffusion",
  "concentrated",
  "dilute",
  "semi-permeable",
  "water",
  "solute",
  "energy",
  "atp",
  "respiration",
  "passive",
];

export const CELLS_AND_TISSUES_DEFINITIONS: DefinitionRow[] = [
  {
    id: "t1-01-nucleus",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Nucleus",
    definition: "Holds DNA and chromosomes and controls the activities of the cell.",
    parts: [
      "Holds ",
      { blank: "DNA" },
      " and ",
      { blank: "chromosomes" },
      " and controls the ",
      { blank: "activities" },
      " of the cell.",
    ],
    distractors: ["ribosomes", "cytoplasm", "lipids"],
  },
  {
    id: "t1-02-nuclear-membrane",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Nuclear membrane",
    definition: "Holds DNA inside the nucleus and controls what enters and leaves the nucleus, such as mRNA.",
    parts: [
      "Holds DNA inside the ",
      { blank: "nucleus" },
      " and controls what ",
      { blank: "enters" },
      " and ",
      { blank: "leaves" },
      " the nucleus, such as mRNA.",
    ],
    distractors: ["cytoplasm", "divides", "replicates"],
  },
  {
    id: "t1-03-chromosomes",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Chromosomes",
    missingTerm: true,
    definition: "Structures made of DNA found inside the nucleus that carry genetic information.",
    parts: [
      "Structures made of ",
      { blank: "DNA" },
      " found inside the ",
      { blank: "nucleus" },
      " that carry ",
      { blank: "genetic" },
      " information.",
    ],
    distractors: ["RNA", "ribosome", "protein"],
  },
  {
    id: "t1-04-cell-membrane",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Cell membrane",
    definition: "The outer boundary of a cell that controls the movement of substances into and out of the cell.",
    parts: [
      "The outer boundary of a cell that controls the ",
      { blank: "movement" },
      " of ",
      { blank: "substances" },
      " into and out of the ",
      { blank: "cell" },
      ".",
    ],
    distractors: ["division", "energy", "nucleus"],
  },
  {
    id: "t1-05-mitochondria",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Mitochondria",
    missingTerm: true,
    definition: "Cell structures where aerobic respiration takes place to release energy for the cell.",
    parts: [
      "Cell structures where ",
      { blank: "aerobic" },
      " ",
      { blank: "respiration" },
      " takes place to release ",
      { blank: "energy" },
      " for the cell.",
    ],
    distractors: ["photosynthesis", "digestion", "protein"],
  },
  {
    id: "t1-06-endoplasmic-reticulum",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Endoplasmic reticulum",
    definition: "A network of membranes in the cytoplasm involved in transporting and processing substances, seen in TEM images.",
    parts: [
      "A network of ",
      { blank: "membranes" },
      " in the ",
      { blank: "cytoplasm" },
      " involved in transporting and processing ",
      { blank: "substances" },
      ", seen in TEM images.",
    ],
    distractors: ["chromosomes", "nucleus", "light"],
  },
  {
    id: "t1-07-ribosomes",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Ribosomes",
    missingTerm: true,
    definition: "Small structures in the cytoplasm where protein synthesis takes place during translation.",
    parts: [
      "Small structures in the ",
      { blank: "cytoplasm" },
      " where ",
      { blank: "protein" },
      " ",
      { blank: "synthesis" },
      " takes place during translation.",
    ],
    distractors: ["nucleus", "respiration", "replication"],
  },
  {
    id: "t1-08-light-microscope",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Light microscope",
    definition: "A microscope that uses light to view larger cell structures such as the nucleus and cell membrane, as well as tissues.",
    parts: [
      "A microscope that uses ",
      { blank: "light" },
      " to view larger cell structures such as the ",
      { blank: "nucleus" },
      " and ",
      { blank: "cell membrane" },
      ", as well as tissues.",
    ],
    distractors: ["electrons", "ribosomes", "nucleotides"],
  },
  {
    id: "t1-09-electron-microscope-tem",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Electron microscope (TEM)",
    definition: "A transmission electron microscope that shows fine cell structures including mitochondria, endoplasmic reticulum, and ribosomes.",
    parts: [
      "A transmission ",
      { blank: "electron" },
      " microscope that shows fine cell structures including ",
      { blank: "mitochondria" },
      ", endoplasmic reticulum, and ",
      { blank: "ribosomes" },
      ".",
    ],
    distractors: ["light", "tissues", "organs"],
  },
  {
    id: "t1-10-dna",
    unit: "Cells and tissues",
    subtopic: "DNA & Replication",
    term: "DNA",
    definition: "A double-stranded nucleic acid coiled into a double helix, containing deoxyribose sugar, nucleotides, and the base thymine.",
    parts: [
      "A ",
      { blank: "double-stranded" },
      " nucleic acid coiled into a ",
      { blank: "double helix" },
      ", containing deoxyribose sugar, nucleotides, and the base ",
      { blank: "thymine" },
      ".",
    ],
    distractors: ["single-stranded", "ribose", "uracil"],
  },
  {
    id: "t1-11-double-helix",
    unit: "Cells and tissues",
    subtopic: "DNA & Replication",
    term: "Double helix",
    missingTerm: true,
    definition: "The shape formed by two strands of DNA coiled around each other.",
    parts: [
      "The shape formed by ",
      { blank: "two" },
      " strands of DNA ",
      { blank: "coiled" },
      " around each other.",
    ],
    distractors: ["single", "straight"],
  },
  {
    id: "t1-12-nucleotide",
    unit: "Cells and tissues",
    subtopic: "DNA & Replication",
    term: "Nucleotide",
    missingTerm: true,
    definition: "The basic unit of DNA, made of a phosphate group, a sugar (deoxyribose), and a base.",
    parts: [
      "The basic unit of DNA, made of a ",
      { blank: "phosphate" },
      " group, a ",
      { blank: "sugar" },
      " (deoxyribose), and a ",
      { blank: "base" },
      ".",
    ],
    distractors: ["amino acid", "lipid", "glycerol"],
  },
  {
    id: "t1-13-complementary-base-pairing",
    unit: "Cells and tissues",
    subtopic: "DNA & Replication",
    term: "Complementary base pairing",
    definition: "The specific pairing of bases that links the two strands of DNA together and guides DNA replication.",
    parts: [
      "The specific pairing of ",
      { blank: "bases" },
      " that links the two ",
      { blank: "strands" },
      " of DNA together and guides ",
      { blank: "DNA replication" },
      ".",
    ],
    distractors: ["amino acids", "proteins", "mitosis"],
  },
  {
    id: "t1-14-hydrogen-bonds",
    unit: "Cells and tissues",
    subtopic: "DNA & Replication",
    term: "Hydrogen bonds",
    missingTerm: true,
    definition: "The bonds that link complementary bases between the two strands of a DNA molecule.",
    parts: [
      "The bonds that link ",
      { blank: "complementary" },
      " ",
      { blank: "bases" },
      " between the two strands of a DNA molecule.",
    ],
    distractors: ["peptide", "amino acids"],
  },
  {
    id: "t1-15-dna-replication",
    unit: "Cells and tissues",
    subtopic: "DNA & Replication",
    term: "DNA replication",
    definition: "The separation of DNA strands and the formation of a new strand by complementary base pairing of nucleotides.",
    parts: [
      "The ",
      { blank: "separation" },
      " of DNA strands and the formation of a new ",
      { blank: "strand" },
      " by complementary ",
      { blank: "base pairing" },
      " of nucleotides.",
    ],
    distractors: ["translation", "ribosome", "transcription"],
  },
  {
    id: "t1-16-dna-polymerase",
    unit: "Cells and tissues",
    subtopic: "DNA & Replication",
    term: "DNA polymerase",
    missingTerm: true,
    definition: "An enzyme that joins nucleotides together to form a new strand during DNA replication.",
    parts: [
      "An ",
      { blank: "enzyme" },
      " that joins nucleotides together to form a new ",
      { blank: "strand" },
      " during ",
      { blank: "DNA replication" },
      ".",
    ],
    distractors: ["hormone", "mRNA", "translation"],
  },
  {
    id: "t1-17-gene",
    unit: "Cells and tissues",
    subtopic: "DNA & Replication",
    term: "Gene",
    missingTerm: true,
    definition: "A length of DNA containing a sequence of bases that codes for a specific protein.",
    parts: [
      "A length of ",
      { blank: "DNA" },
      " containing a sequence of ",
      { blank: "bases" },
      " that codes for a specific ",
      { blank: "protein" },
      ".",
    ],
    distractors: ["RNA", "lipids", "starch"],
  },
  {
    id: "t1-18-triplet-code-3-bases",
    unit: "Cells and tissues",
    subtopic: "DNA & Replication",
    term: "Triplet code (3 bases)",
    definition: "A sequence of three bases in DNA that codes for one amino acid in a protein.",
    parts: [
      "A sequence of ",
      { blank: "three" },
      " bases in DNA that codes for ",
      { blank: "one" },
      " ",
      { blank: "amino acid" },
      " in a protein.",
    ],
    distractors: ["two", "four", "nucleotide"],
  },
  {
    id: "t1-19-rna",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "RNA",
    definition: "A single-stranded nucleic acid containing ribose sugar and uracil, used to take information from DNA to ribosomes.",
    parts: [
      "A ",
      { blank: "single-stranded" },
      " nucleic acid containing ",
      { blank: "ribose" },
      " sugar and ",
      { blank: "uracil" },
      ", used to take information from DNA to ribosomes.",
    ],
    distractors: ["double-stranded", "deoxyribose", "thymine"],
  },
  {
    id: "t1-20-mrna-messenger-rna",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "mRNA (messenger RNA)",
    missingTerm: true,
    definition: "A type of RNA formed in the nucleus during transcription that carries the genetic code to ribosomes in the cytoplasm.",
    parts: [
      "A type of ",
      { blank: "RNA" },
      " formed in the ",
      { blank: "nucleus" },
      " during transcription that carries the genetic code to ",
      { blank: "ribosomes" },
      " in the cytoplasm.",
    ],
    distractors: ["DNA", "mitochondria", "plasmids"],
  },
  {
    id: "t1-21-trna-transfer-rna",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "tRNA (transfer RNA)",
    missingTerm: true,
    definition: "A type of RNA with anticodons that carries specific amino acids to the ribosome to translate mRNA codons.",
    parts: [
      "A type of RNA with ",
      { blank: "anticodons" },
      " that carries specific ",
      { blank: "amino acids" },
      " to the ribosome to translate ",
      { blank: "mRNA" },
      " codons.",
    ],
    distractors: ["codons", "nucleotides", "DNA"],
  },
  {
    id: "t1-22-codon",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "Codon",
    definition: "A sequence of three bases on mRNA that is translated by tRNA during protein synthesis.",
    parts: [
      "A sequence of ",
      { blank: "three" },
      " bases on ",
      { blank: "mRNA" },
      " that is translated by ",
      { blank: "tRNA" },
      " during protein synthesis.",
    ],
    distractors: ["four", "DNA", "plasmid"],
  },
  {
    id: "t1-23-anticodon",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "Anticodon",
    definition: "A sequence of three bases on tRNA that pairs with a complementary codon on mRNA during translation.",
    parts: [
      "A sequence of three bases on ",
      { blank: "tRNA" },
      " that pairs with a complementary ",
      { blank: "codon" },
      " on ",
      { blank: "mRNA" },
      " during translation.",
    ],
    distractors: ["DNA", "gene", "enzyme"],
  },
  {
    id: "t1-24-dna-mutation",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "DNA mutation",
    missingTerm: true,
    definition: "A change in the sequence of bases in DNA that could lead to a change in the amino acid sequence and phenotype.",
    parts: [
      "A change in the ",
      { blank: "sequence" },
      " of ",
      { blank: "bases" },
      " in DNA that could lead to a change in the ",
      { blank: "amino acid" },
      " sequence and phenotype.",
    ],
    distractors: ["replication", "mitosis", "tissue"],
  },
  {
    id: "t1-25-transcription",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "Transcription",
    missingTerm: true,
    definition: "The formation of mRNA from DNA inside the nucleus as the first stage of protein synthesis.",
    parts: [
      "The formation of ",
      { blank: "mRNA" },
      " from DNA inside the ",
      { blank: "nucleus" },
      " as the first stage of ",
      { blank: "protein synthesis" },
      ".",
    ],
    distractors: ["tRNA", "cytoplasm", "mitosis"],
  },
  {
    id: "t1-26-translation",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "Translation",
    missingTerm: true,
    definition: "The decoding of mRNA codons by tRNA at a ribosome to form a polypeptide chain using amino acids.",
    parts: [
      "The decoding of ",
      { blank: "mRNA" },
      " codons by ",
      { blank: "tRNA" },
      " at a ",
      { blank: "ribosome" },
      " to form a polypeptide chain using amino acids.",
    ],
    distractors: ["DNA", "nucleus", "plasmid"],
  },
  {
    id: "t1-27-polypeptide-chain",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "Polypeptide chain",
    definition: "A chain of amino acids joined together by peptide bonds during translation, forming a protein.",
    parts: [
      "A chain of ",
      { blank: "amino acids" },
      " joined together by ",
      { blank: "peptide" },
      " bonds during ",
      { blank: "translation" },
      ", forming a protein.",
    ],
    distractors: ["nucleotides", "hydrogen", "transcription"],
  },
  {
    id: "t1-28-peptide-bond",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "Peptide bond",
    missingTerm: true,
    definition: "The bond that joins amino acids together to form a polypeptide or protein.",
    parts: [
      "The bond that joins ",
      { blank: "amino acids" },
      " together to form a ",
      { blank: "polypeptide" },
      " or ",
      { blank: "protein" },
      ".",
    ],
    distractors: ["bases", "hydrogen", "DNA"],
  },
  {
    id: "t1-29-genetic-engineering",
    unit: "Cells and tissues",
    subtopic: "Genetic Engineering",
    term: "Genetic engineering",
    definition: "Altering the genetic material of organisms, such as bacteria or plants, to produce useful substances like human insulin or vaccines.",
    parts: [
      "Altering the genetic material of organisms, such as ",
      { blank: "bacteria" },
      " or ",
      { blank: "plants" },
      ", to produce useful substances like ",
      { blank: "human insulin" },
      " or vaccines.",
    ],
    distractors: ["mitosis", "stem cells", "osmosis"],
  },
  {
    id: "t1-30-genetically-modified-bacteria",
    unit: "Cells and tissues",
    subtopic: "Genetic Engineering",
    term: "Genetically modified bacteria",
    definition: "Bacteria altered by inserting a human gene (for example into a plasmid) so they reproduce and produce human insulin.",
    parts: [
      "Bacteria altered by inserting a human gene (for example into a ",
      { blank: "plasmid" },
      ") so they reproduce and produce ",
      { blank: "human" },
      " ",
      { blank: "insulin" },
      ".",
    ],
    distractors: ["nucleus", "vaccine", "vitamin A"],
  },
  {
    id: "t1-31-plasmid",
    unit: "Cells and tissues",
    subtopic: "Genetic Engineering",
    term: "Plasmid",
    missingTerm: true,
    definition: "A small ring of DNA in bacteria that can be removed and have a gene inserted during genetic engineering.",
    parts: [
      "A small ring of ",
      { blank: "DNA" },
      " in ",
      { blank: "bacteria" },
      " that can be removed and have a gene inserted during ",
      { blank: "genetic engineering" },
      ".",
    ],
    distractors: ["mRNA", "plants", "mitosis"],
  },
  {
    id: "t1-32-genetically-modified-plants",
    unit: "Cells and tissues",
    subtopic: "Genetic Engineering",
    term: "Genetically modified plants",
    definition: "Plants engineered to produce vaccines (such as hepatitis B) or to improve health (such as Golden Rice).",
    parts: [
      "Plants engineered to produce ",
      { blank: "vaccines" },
      " (such as hepatitis B) or to improve ",
      { blank: "health" },
      " (such as ",
      { blank: "Golden Rice" },
      ").",
    ],
    distractors: ["insulin", "bacteria", "plasmids"],
  },
  {
    id: "t1-33-golden-rice",
    unit: "Cells and tissues",
    subtopic: "Genetic Engineering",
    term: "Golden Rice",
    definition: "A genetically modified plant engineered to increase Vitamin A in the diet.",
    parts: [
      "A genetically modified ",
      { blank: "plant" },
      " engineered to increase ",
      { blank: "Vitamin A" },
      " in the ",
      { blank: "diet" },
      ".",
    ],
    distractors: ["bacterium", "insulin", "vaccine"],
  },
  {
    id: "t1-34-mitosis",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Mitosis",
    missingTerm: true,
    definition: "Cell division occurring during growth, repair, cloning, and asexual reproduction, producing two genetically identical diploid daughter cells.",
    parts: [
      "Cell division occurring during ",
      { blank: "growth" },
      ", ",
      { blank: "repair" },
      ", cloning, and asexual reproduction, producing two genetically ",
      { blank: "identical" },
      " diploid daughter cells.",
    ],
    distractors: ["gametes", "different", "haploid"],
  },
  {
    id: "t1-35-prophase",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Prophase",
    definition: "The first main stage of mitosis, occurring before metaphase.",
    parts: [
      "The ",
      { blank: "first" },
      " main stage of ",
      { blank: "mitosis" },
      ", occurring before ",
      { blank: "metaphase" },
      ".",
    ],
    distractors: ["final", "anaphase", "telophase"],
  },
  {
    id: "t1-36-metaphase",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Metaphase",
    missingTerm: true,
    definition: "The stage of mitosis during which chromosomes align at the equator of the cell.",
    parts: [
      "The stage of ",
      { blank: "mitosis" },
      " during which ",
      { blank: "chromosomes" },
      " align at the ",
      { blank: "equator" },
      " of the cell.",
    ],
    distractors: ["prophase", "telophase", "nucleus"],
  },
  {
    id: "t1-37-anaphase",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Anaphase",
    definition: "The third main stage of mitosis, occurring after metaphase and before telophase.",
    parts: [
      "The third main stage of ",
      { blank: "mitosis" },
      ", occurring after ",
      { blank: "metaphase" },
      " and before ",
      { blank: "telophase" },
      ".",
    ],
    distractors: ["prophase", "transcription", "diploid"],
  },
  {
    id: "t1-38-telophase",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Telophase",
    definition: "The final main stage of mitosis, leading to the formation of two genetically identical diploid daughter cells.",
    parts: [
      "The ",
      { blank: "final" },
      " main stage of ",
      { blank: "mitosis" },
      ", leading to the formation of two genetically identical ",
      { blank: "diploid" },
      " daughter cells.",
    ],
    distractors: ["first", "prophase", "haploid"],
  },
  {
    id: "t1-39-diploid",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Diploid",
    missingTerm: true,
    definition: "A cell containing the full set of chromosomes (two sets), produced as genetically identical daughter cells by mitosis.",
    parts: [
      "A cell containing the full set of ",
      { blank: "chromosomes" },
      " (two sets), produced as genetically ",
      { blank: "identical" },
      " daughter cells by ",
      { blank: "mitosis" },
      ".",
    ],
    distractors: ["gametes", "different", "haploid"],
  },
  {
    id: "t1-40-stem-cells",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Stem cells",
    missingTerm: true,
    definition: "Undifferentiated cells that have the ability to develop (differentiate) into other types of body cells.",
    parts: [
      "Undifferentiated cells that have the ability to ",
      { blank: "develop" },
      " (differentiate) into other types of ",
      { blank: "body" },
      " ",
      { blank: "cells" },
      ".",
    ],
    distractors: ["tissues", "organs", "gametes"],
  },
  {
    id: "t1-41-embryonic-stem-cells",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Embryonic stem cells",
    definition: "Stem cells that can generate most cell types and grow for long periods in culture, though destroying embryos raises ethical concerns.",
    parts: [
      "Stem cells that can generate ",
      { blank: "most" },
      " cell types and grow for long periods in ",
      { blank: "culture" },
      ", though destroying embryos raises ",
      { blank: "ethical" },
      " concerns.",
    ],
    distractors: ["limited", "patient", "adult"],
  },
  {
    id: "t1-42-adult-stem-cells",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Adult stem cells",
    definition: "Stem cells taken from the patient (less likely to be rejected), which have a limited ability to differentiate into different cell types.",
    parts: [
      "Stem cells taken from the ",
      { blank: "patient" },
      " (less likely to be ",
      { blank: "rejected" },
      "), which have a ",
      { blank: "limited" },
      " ability to differentiate into different cell types.",
    ],
    distractors: ["embryo", "most", "tumours"],
  },
  {
    id: "t1-43-tissue",
    unit: "Cells and tissues",
    subtopic: "Tissues & Organs",
    term: "Tissue",
    missingTerm: true,
    definition: "A group of similar cells organised together to carry out a specific function.",
    parts: [
      "A group of similar ",
      { blank: "cells" },
      " organised together to carry out a specific ",
      { blank: "function" },
      ".",
    ],
    distractors: ["organs", "systems"],
  },
  {
    id: "t1-44-organ",
    unit: "Cells and tissues",
    subtopic: "Tissues & Organs",
    term: "Organ",
    missingTerm: true,
    definition: "A structure formed when different tissues are organised together to perform a specific function.",
    parts: [
      "A structure formed when different ",
      { blank: "tissues" },
      " are ",
      { blank: "organised" },
      " together to perform a specific function.",
    ],
    distractors: ["ribosomes", "replicated"],
  },
  {
    id: "t1-45-bone-tissue",
    unit: "Cells and tissues",
    subtopic: "Tissues & Organs",
    term: "Bone tissue",
    definition: "Structural tissue including spongy bone and compact bone, requiring calcium and vitamin D for strength.",
    parts: [
      "Structural tissue including ",
      { blank: "spongy" },
      " bone and ",
      { blank: "compact" },
      " bone, requiring ",
      { blank: "calcium" },
      " and vitamin D for strength.",
    ],
    distractors: ["cartilage", "cardiac", "ciliated"],
  },
  {
    id: "t1-46-voluntary-muscle",
    unit: "Cells and tissues",
    subtopic: "Tissues & Organs",
    term: "Voluntary muscle",
    definition: "Muscle tissue under conscious control, observed under a light microscope, that contracts to move bones.",
    parts: [
      { blank: "Muscle" },
      " tissue under conscious control, observed under a ",
      { blank: "light" },
      " microscope, that contracts to move ",
      { blank: "bones" },
      ".",
    ],
    distractors: ["Epithelial", "electron", "heart"],
  },
  {
    id: "t1-47-involuntary-muscle",
    unit: "Cells and tissues",
    subtopic: "Tissues & Organs",
    term: "Involuntary muscle",
    definition: "Muscle tissue that contracts without conscious control, observed under a light microscope.",
    parts: [
      { blank: "Muscle" },
      " tissue that contracts without conscious ",
      { blank: "control" },
      ", observed under a ",
      { blank: "light" },
      " microscope.",
    ],
    distractors: ["Nervous", "voluntary", "electron"],
  },
  {
    id: "t1-48-cardiac-muscle",
    unit: "Cells and tissues",
    subtopic: "Tissues & Organs",
    term: "Cardiac muscle",
    missingTerm: true,
    definition: "Specialised muscle tissue found in the heart, observed under a light microscope.",
    parts: [
      "Specialised ",
      { blank: "muscle" },
      " tissue found in the ",
      { blank: "heart" },
      ", observed under a ",
      { blank: "light" },
      " microscope.",
    ],
    distractors: ["blood", "trachea", "cheek"],
  },
  {
    id: "t1-49-blood",
    unit: "Cells and tissues",
    subtopic: "Tissues & Organs",
    term: "Blood",
    definition: "A tissue composed of red blood cells (containing haemoglobin), white blood cells (phagocytes and lymphocytes), platelets, and plasma.",
    parts: [
      "A tissue composed of ",
      { blank: "red blood cells" },
      " (containing haemoglobin), ",
      { blank: "white blood cells" },
      " (phagocytes and lymphocytes), ",
      { blank: "platelets" },
      ", and plasma.",
    ],
    distractors: ["neurones", "cilia", "spongy bone"],
  },
  {
    id: "t1-50-nervous-tissue",
    unit: "Cells and tissues",
    subtopic: "Tissues & Organs",
    term: "Nervous tissue",
    definition: "Tissue made up of neurones (sensory, motor, and relay) that transmit electrical impulses.",
    parts: [
      "Tissue made up of ",
      { blank: "neurones" },
      " (sensory, motor, and relay) that transmit ",
      { blank: "electrical" },
      " ",
      { blank: "impulses" },
      ".",
    ],
    distractors: ["platelets", "chemical", "hormones"],
  },
  {
    id: "t1-51-squamous-epithelium",
    unit: "Cells and tissues",
    subtopic: "Tissues & Organs",
    term: "Squamous epithelium",
    missingTerm: true,
    definition: "Flat epithelial tissue, such as the cells lining the inside of the cheek.",
    parts: [
      "Flat ",
      { blank: "epithelial" },
      " tissue, such as the cells lining the inside of the ",
      { blank: "cheek" },
      ".",
    ],
    distractors: ["ciliated", "trachea"],
  },
  {
    id: "t1-52-ciliated-epithelium",
    unit: "Cells and tissues",
    subtopic: "Tissues & Organs",
    term: "Ciliated epithelium",
    missingTerm: true,
    definition: "Epithelial tissue with cilia, such as the cells lining the trachea.",
    parts: [
      "Epithelial tissue with ",
      { blank: "cilia" },
      ", such as the cells lining the ",
      { blank: "trachea" },
      ".",
    ],
    distractors: ["haemoglobin", "cheek"],
  },
  {
    id: "t1-53-egg-ovum",
    unit: "Cells and tissues",
    subtopic: "Specialised Cells",
    term: "Egg (ovum)",
    definition: "The female gamete (reproductive cell) specialised for reproduction and fertilisation.",
    parts: [
      "The female ",
      { blank: "gamete" },
      " (reproductive cell) specialised for ",
      { blank: "reproduction" },
      " and ",
      { blank: "fertilisation" },
      ".",
    ],
    distractors: ["diploid", "mitosis", "cloning"],
  },
  {
    id: "t1-54-sperm",
    unit: "Cells and tissues",
    subtopic: "Specialised Cells",
    term: "Sperm",
    definition: "The male gamete (reproductive cell) produced in the testes, specialised to move and fuse with an ovum.",
    parts: [
      "The male ",
      { blank: "gamete" },
      " (reproductive cell) produced in the testes, specialised to move and ",
      { blank: "fuse" },
      " with an ",
      { blank: "ovum" },
      ".",
    ],
    distractors: ["diploid", "divide", "plasmid"],
  },
  {
    id: "t1-extra-nuclear-membrane",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Nuclear membrane",
    definition: "The membrane surrounding the nucleus that separates its contents (such as DNA) from the cytoplasm and controls what passes in and out.",
    parts: [
      "The membrane surrounding the ",
      { blank: "nucleus" },
      " that separates its contents (such as ",
      { blank: "DNA" },
      ") from the ",
      { blank: "cytoplasm" },
      " and controls what passes in and out.",
    ],
    distractors: ["cell wall", "mitochondria", "ribosomes"],
  },
  {
    id: "t1-extra-light-microscope",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Light microscope",
    definition: "A microscope that uses visible light and lenses to view cells, tissues, and larger cell structures such as the nucleus and cell membrane.",
    parts: [
      "A microscope that uses visible ",
      { blank: "light" },
      " and lenses to view ",
      { blank: "cells" },
      ", tissues, and larger cell structures such as the ",
      { blank: "nucleus" },
      " and cell membrane.",
    ],
    distractors: ["electron beam", "ribosomes", "chromosomes"],
  },
  {
    id: "t1-extra-electron-microscope-tem",
    unit: "Cells and tissues",
    subtopic: "Cell Structures",
    term: "Electron microscope (TEM)",
    definition: "A transmission electron microscope that uses a beam of electrons to view fine internal cell structures (such as mitochondria, ribosomes, and endoplasmic reticulum) at high magnification and resolution.",
    parts: [
      "A transmission ",
      { blank: "electron" },
      " microscope that uses a beam of electrons to view fine internal cell structures (such as ",
      { blank: "mitochondria" },
      ", ",
      { blank: "ribosomes" },
      ", and endoplasmic reticulum).",
    ],
    distractors: ["light", "tissues", "nucleus"],
  },
  {
    id: "t1-extra-hydrogen-bonds",
    unit: "Cells and tissues",
    subtopic: "DNA & Replication",
    term: "Hydrogen bonds",
    missingTerm: true,
    definition: "Weak chemical bonds that form between complementary base pairs (adenine with thymine, and cytosine with guanine) to hold the two strands of a DNA double helix together.",
    parts: [
      "Weak chemical bonds that form between ",
      { blank: "complementary" },
      " ",
      { blank: "base pairs" },
      " to hold the two strands of a ",
      { blank: "DNA" },
      " double helix together.",
    ],
    distractors: ["peptide bonds", "amino acids", "sugars"],
  },
  {
    id: "t1-extra-polypeptide-chain",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "Polypeptide chain",
    definition: "A chain of many amino acids joined together by peptide bonds, which folds to form a protein.",
    parts: [
      "A chain of many ",
      { blank: "amino acids" },
      " joined together by ",
      { blank: "peptide bonds" },
      ", which folds to form a ",
      { blank: "protein" },
      ".",
    ],
    distractors: ["nucleotides", "bases", "sugars"],
  },
  {
    id: "t1-extra-peptide-bond",
    unit: "Cells and tissues",
    subtopic: "RNA & Protein Synthesis",
    term: "Peptide bond",
    missingTerm: true,
    definition: "A chemical bond formed between two amino acids during protein synthesis to join them into a chain.",
    parts: [
      "A chemical bond formed between two ",
      { blank: "amino acids" },
      " during ",
      { blank: "protein synthesis" },
      " to join them into a chain.",
    ],
    distractors: ["hydrogen bonds", "codons", "anticodons"],
  },
  {
    id: "t1-extra-golden-rice",
    unit: "Cells and tissues",
    subtopic: "Genetic Engineering",
    term: "Golden Rice",
    definition: "A genetically modified variety of rice engineered to produce beta-carotene (which the body converts into vitamin A) to help prevent vitamin A deficiency.",
    parts: [
      "A genetically modified variety of ",
      { blank: "rice" },
      " engineered to produce ",
      { blank: "beta-carotene" },
      " (which the body converts into ",
      { blank: "vitamin A" },
      ").",
    ],
    distractors: ["insulin", "bacteria", "plasmids"],
  },
  {
    id: "t1-extra-prophase",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Prophase",
    definition: "The first stage of mitosis, during which chromosomes condense and become visible and the nuclear membrane begins to break down.",
    parts: [
      "The ",
      { blank: "first" },
      " stage of ",
      { blank: "mitosis" },
      ", during which chromosomes condense and the ",
      { blank: "nuclear membrane" },
      " begins to break down.",
    ],
    distractors: ["metaphase", "anaphase", "telophase"],
  },
  {
    id: "t1-extra-metaphase",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Metaphase",
    missingTerm: true,
    definition: "Stage of mitosis during which chromosomes line up along the centre (equator) of the cell.",
    parts: [
      "Stage of ",
      { blank: "mitosis" },
      " during which ",
      { blank: "chromosomes" },
      " line up along the centre (",
      { blank: "equator" },
      ") of the cell.",
    ],
    distractors: ["prophase", "anaphase", "telophase"],
  },
  {
    id: "t1-extra-anaphase",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Anaphase",
    definition: "Stage of mitosis during which chromatids (or daughter chromosomes) separate and move to opposite poles of the cell.",
    parts: [
      "Stage of ",
      { blank: "mitosis" },
      " during which ",
      { blank: "chromatids" },
      " separate and move to opposite ",
      { blank: "poles" },
      " of the cell.",
    ],
    distractors: ["prophase", "metaphase", "telophase"],
  },
  {
    id: "t1-extra-telophase",
    unit: "Cells and tissues",
    subtopic: "Mitosis & Stem Cells",
    term: "Telophase",
    definition: "The final stage of mitosis, during which two new nuclei form around the separated chromosomes at each pole before the cell divides.",
    parts: [
      "The ",
      { blank: "final" },
      " stage of ",
      { blank: "mitosis" },
      ", during which two new ",
      { blank: "nuclei" },
      " form around the separated ",
      { blank: "chromosomes" },
      " at each pole.",
    ],
    distractors: ["prophase", "metaphase", "anaphase"],
  },
];

export const SAMPLE_DEFINITIONS: DefinitionRow[] = CELLS_AND_TISSUES_DEFINITIONS;

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const partBlankKey = (rowId: string, index: number) => `${rowId}:part:${index}`;
const termBlankKey = (rowId: string) => `${rowId}:term`;
const defBlankKey = (rowId: string) => `${rowId}:def`;

function DefinitionsRowsList({
  rows,
  difficulty,
  values,
  checked,
  revealed,
  onFieldChange,
  onToggleReveal,
}: {
  rows: DefinitionRow[];
  difficulty: Difficulty;
  values: Record<string, string>;
  checked: Record<string, "ok" | "nudge">;
  revealed: Record<string, boolean>;
  onFieldChange: (key: string, val: string) => void;
  onToggleReveal: (key: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-sm">
      <div className="hidden grid-cols-[14rem_1fr] border-b border-primary/15 bg-primary/5 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:grid">
        <span>Term</span>
        <span>Definition</span>
      </div>

      <ul className="divide-y divide-primary/10">
        {rows.map((row) => {
          const tKey = termBlankKey(row.id);
          const dKey = defBlankKey(row.id);
          const tStatus = checked[tKey];
          const isDefRevealed = Boolean(revealed[dKey]);

          return (
            <li
              key={row.id}
              className="grid gap-3 px-4 py-4 sm:grid-cols-[14rem_1fr] sm:items-start sm:gap-5 sm:px-5"
            >
              <div>
                {row.missingTerm ? (
                  revealed[tKey] ? (
                    <span className="inline-block rounded-md border border-[#123524]/30 bg-[#123524]/10 px-2.5 py-1 font-display text-sm font-bold text-[#123524]">
                      {row.term}
                    </span>
                  ) : (
                    <input
                      type="text"
                      aria-label="Missing term"
                      placeholder="Type the term..."
                      value={values[tKey] ?? ""}
                      onChange={(e) => onFieldChange(tKey, e.target.value)}
                      className={`w-full rounded-lg border px-3 py-1.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BF5600] ${
                        tStatus === "ok"
                          ? "border-[#123524] bg-[#123524]/10 text-[#123524]"
                          : tStatus === "nudge"
                            ? "border-[#BF5600] bg-[#BF5600]/10 text-foreground"
                            : "border-primary/25 bg-[#FAF7EE] text-foreground"
                      }`}
                    />
                  )
                ) : (
                  <p className="font-display font-bold text-[#123524]">{row.term}</p>
                )}
              </div>

              <div className="text-foreground">
                {difficulty === "hard" ? (
                  row.missingTerm ? (
                    <p className="leading-relaxed">{row.definition}</p>
                  ) : (
                    <div className="space-y-2.5">
                      <textarea
                        rows={2}
                        aria-label={`Full definition for ${row.term}`}
                        placeholder="Write the full definition..."
                        value={values[dKey] ?? ""}
                        onChange={(e) => onFieldChange(dKey, e.target.value)}
                        className="w-full rounded-lg border border-primary/25 bg-[#FAF7EE] px-3 py-2 text-sm leading-relaxed text-foreground focus:border-[#123524] focus:outline-none"
                      />
                      <div>
                        <Button
                          type="button"
                          variant="calm"
                          size="sm"
                          onClick={() => onToggleReveal(dKey)}
                          className="gap-1.5"
                        >
                          <Eye className="size-3.5" />
                          {isDefRevealed ? "Hide model definition" : "Reveal model definition"}
                        </Button>
                      </div>
                      {isDefRevealed && (
                        <div className="rounded-lg border border-[#123524]/25 bg-[#EFE3C2]/65 px-3.5 py-2.5 text-sm">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#123524]">
                            Model definition
                          </p>
                          <p className="mt-1 leading-relaxed text-foreground">{row.definition}</p>
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  <p className="leading-8">
                    {row.parts.map((part, idx) => {
                      if (typeof part === "string") return <span key={idx}>{part}</span>;
                      const pKey = partBlankKey(row.id, idx);
                      if (revealed[pKey]) {
                        return (
                          <span
                            key={pKey}
                            className="mx-1 inline-block rounded-md border border-[#123524]/30 bg-[#123524]/10 px-2.5 py-0.5 text-sm font-semibold leading-normal text-[#123524]"
                          >
                            {part.blank}
                          </span>
                        );
                      }
                      const pStatus = checked[pKey];
                      const widthClass =
                        part.blank.length > 14 ? "w-44" : part.blank.length > 8 ? "w-32" : "w-24";
                      return (
                        <input
                          key={pKey}
                          type="text"
                          aria-label={`Missing word in ${row.missingTerm ? "definition" : row.term}`}
                          value={values[pKey] ?? ""}
                          onChange={(e) => onFieldChange(pKey, e.target.value)}
                          className={`mx-1 inline-block ${widthClass} rounded-md border px-2 py-0.5 text-sm leading-normal font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BF5600] ${
                            pStatus === "ok"
                              ? "border-[#123524] bg-[#123524]/10 text-[#123524]"
                              : pStatus === "nudge"
                                ? "border-[#BF5600] bg-[#BF5600]/10 text-foreground"
                                : "border-primary/25 bg-[#FAF7EE] text-foreground"
                          }`}
                        />
                      );
                    })}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DefinitionsPanel({
  entries = CELLS_AND_TISSUES_DEFINITIONS,
}: {
  entries?: DefinitionRow[];
}) {
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [mediumBankOpen, setMediumBankOpen] = useState(false);

  const [openUnits, setOpenUnits] = useState<Record<string, boolean>>({});
  const [openSubtopics, setOpenSubtopics] = useState<Record<string, boolean>>({});

  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, "ok" | "nudge">>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const groupedUnits = useMemo(() => {
    const unitMap = new Map<string, Map<string, DefinitionRow[]>>();
    for (const row of entries) {
      const u = row.unit || "General";
      const st = row.subtopic || "General";
      if (!unitMap.has(u)) unitMap.set(u, new Map());
      const subMap = unitMap.get(u)!;
      if (!subMap.has(st)) subMap.set(st, []);
      subMap.get(st)!.push(row);
    }

    return [...unitMap.entries()].map(([unitName, subMap]) => ({
      unitName,
      subtopics: [...subMap.entries()].map(([subtopicName, rows]) => ({
        key: `${unitName}::${subtopicName}`,
        subtopicName,
        rows,
      })),
    }));
  }, [entries]);

  const activeRows = useMemo(() => {
    const selected: DefinitionRow[] = [];
    for (const group of groupedUnits) {
      if (!openUnits[group.unitName]) continue;
      for (const sub of group.subtopics) {
        if (openSubtopics[sub.key]) {
          selected.push(...sub.rows);
        }
      }
    }
    return selected;
  }, [groupedUnits, openUnits, openSubtopics]);

  const wordBank = useMemo(() => {
    if (activeRows.length === 0) return [];
    const bank: string[] = [];
    for (const row of activeRows) {
      if (row.missingTerm) bank.push(row.term);
      if (difficulty !== "hard") {
        for (const part of row.parts) {
          if (typeof part !== "string") bank.push(part.blank);
        }
      }
      if (difficulty === "medium" && row.distractors) {
        bank.push(...row.distractors);
      }
    }

    if (difficulty === "medium") {
      const existingLower = new Set(bank.map((w) => w.toLowerCase()));
      let added = 0;
      for (const candidate of NEARBY_DISTRACTORS) {
        if (!existingLower.has(candidate.toLowerCase())) {
          bank.push(candidate);
          existingLower.add(candidate.toLowerCase());
          added += 1;
          if (added >= 3) break;
        }
      }
    }

    const seenLower = new Set<string>();
    const deduped: string[] = [];
    for (const word of bank) {
      const cleaned = word.trim();
      if (!cleaned) continue;
      const lower = cleaned.toLowerCase();
      if (!seenLower.has(lower)) {
        seenLower.add(lower);
        deduped.push(cleaned);
      }
    }

    return deduped.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  }, [activeRows, difficulty]);

  const showWordBank =
    wordBank.length > 0 && (difficulty === "easy" || (difficulty === "medium" && mediumBankOpen));

  const activeAnswerKeys = useMemo(() => {
    const keys: string[] = [];
    for (const row of activeRows) {
      if (row.missingTerm) keys.push(termBlankKey(row.id));
      if (difficulty === "hard" && !row.missingTerm) {
        keys.push(defBlankKey(row.id));
      } else if (difficulty !== "hard") {
        row.parts.forEach((part, idx) => {
          if (typeof part !== "string") keys.push(partBlankKey(row.id, idx));
        });
      }
    }
    return keys;
  }, [activeRows, difficulty]);

  const toggleUnit = (unitName: string) => {
    setOpenUnits((prev) => ({ ...prev, [unitName]: !prev[unitName] }));
  };

  const toggleSubtopic = (subKey: string) => {
    setOpenSubtopics((prev) => ({ ...prev, [subKey]: !prev[subKey] }));
  };

  const setFieldValue = (key: string, nextVal: string) => {
    setValues((prev) => ({ ...prev, [key]: nextVal }));
    if (checked[key]) {
      setChecked((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const toggleReveal = (key: string) => {
    setRevealed((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const checkAll = () => {
    const nextChecked: Record<string, "ok" | "nudge"> = {};
    for (const row of activeRows) {
      if (row.missingTerm) {
        const tKey = termBlankKey(row.id);
        const guess = normalizeText(values[tKey] ?? "");
        if (guess) {
          nextChecked[tKey] = guess === normalizeText(row.term) ? "ok" : "nudge";
        }
      }
      if (difficulty !== "hard") {
        row.parts.forEach((part, idx) => {
          if (typeof part === "string") return;
          const pKey = partBlankKey(row.id, idx);
          const guess = normalizeText(values[pKey] ?? "");
          if (!guess) return;
          nextChecked[pKey] = guess === normalizeText(part.blank) ? "ok" : "nudge";
        });
      }
    }
    setChecked(nextChecked);
  };

  const revealAll = () => {
    const next: Record<string, boolean> = { ...revealed };
    for (const key of activeAnswerKeys) next[key] = true;
    setRevealed(next);
  };

  const clearAll = () => {
    setValues({});
    setChecked({});
    setRevealed({});
  };

  const switchDifficulty = (next: Difficulty) => {
    setDifficulty(next);
    setChecked({});
    setRevealed({});
  };

  const nudgeCount = Object.values(checked).filter((s) => s === "nudge").length;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-primary/15 bg-card p-3.5 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Difficulty">
            {(
              [
                ["easy", "Easy"],
                ["medium", "Medium"],
                ["hard", "Hard"],
              ] as const
            ).map(([level, label]) => (
              <Button
                key={level}
                type="button"
                size="sm"
                variant={difficulty === level ? "default" : "ghost"}
                aria-pressed={difficulty === level}
                onClick={() => switchDifficulty(level)}
              >
                {label}
              </Button>
            ))}
          </div>

          {difficulty === "medium" && activeRows.length > 0 && (
            <Button
              type="button"
              variant={mediumBankOpen ? "default" : "calm"}
              size="sm"
              aria-pressed={mediumBankOpen}
              onClick={() => setMediumBankOpen((v) => !v)}
            >
              {mediumBankOpen ? "Hide word bank" : "Show word bank"}
            </Button>
          )}
        </div>

        <p className="mt-2.5 text-xs text-muted-foreground">
          {difficulty === "easy"
            ? "Open a unit and sub-topic below, then fill in the missing words using the word bank."
            : difficulty === "medium"
              ? "Open a unit and sub-topic below. Toggle the word bank if you want a nudge (it includes similar words too)."
              : "Open a unit and sub-topic below to write full definitions in your own words, or name any missing term."}
        </p>
      </div>

      {showWordBank && (
        <div className="rounded-2xl border border-primary/15 bg-[#EFE3C2]/65 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Word bank (open topics)
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {wordBank.map((item) => (
              <span
                key={item}
                className="rounded-full border border-primary/15 bg-card px-3 py-1 text-sm font-medium text-foreground"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {groupedUnits.length === 0 ? (
        <div className="rounded-2xl border border-primary/10 bg-chapter p-6 text-center text-muted-foreground">
          No definitions added yet.
        </div>
      ) : (
        <div className="space-y-3">
          {groupedUnits.map((unitGroup) => {
            const isUnitOpen = Boolean(openUnits[unitGroup.unitName]);
            const totalInUnit = unitGroup.subtopics.reduce((acc, s) => acc + s.rows.length, 0);

            return (
              <div
                key={unitGroup.unitName}
                className="overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-sm"
              >
                <button
                  type="button"
                  aria-expanded={isUnitOpen}
                  onClick={() => toggleUnit(unitGroup.unitName)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-primary/5"
                >
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#123524]">
                      {unitGroup.unitName}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {unitGroup.subtopics.length}{" "}
                      {unitGroup.subtopics.length === 1 ? "sub-topic" : "sub-topics"} · {totalInUnit}{" "}
                      {totalInUnit === 1 ? "definition" : "definitions"}
                    </p>
                  </div>
                  <ChevronDown
                    className={`size-5 shrink-0 text-[#123524] transition-transform ${
                      isUnitOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isUnitOpen && (
                  <div className="space-y-2.5 border-t border-primary/10 bg-[#FAF7EE]/70 p-3.5 sm:p-4">
                    {unitGroup.subtopics.map((sub) => {
                      const isSubOpen = Boolean(openSubtopics[sub.key]);

                      return (
                        <div
                          key={sub.key}
                          className="overflow-hidden rounded-xl border border-primary/15 bg-card"
                        >
                          <button
                            type="button"
                            aria-expanded={isSubOpen}
                            onClick={() => toggleSubtopic(sub.key)}
                            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-primary/5"
                          >
                            <span className="font-display text-base font-bold text-foreground">
                              {sub.subtopicName}
                            </span>
                            <span className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>
                                {sub.rows.length} {sub.rows.length === 1 ? "term" : "terms"}
                              </span>
                              <ChevronDown
                                className={`size-4 shrink-0 transition-transform ${
                                  isSubOpen ? "rotate-180" : ""
                                }`}
                              />
                            </span>
                          </button>

                          {isSubOpen && (
                            <div className="border-t border-primary/10 p-3 sm:p-4">
                              <DefinitionsRowsList
                                rows={sub.rows}
                                difficulty={difficulty}
                                values={values}
                                checked={checked}
                                revealed={revealed}
                                onFieldChange={setFieldValue}
                                onToggleReveal={toggleReveal}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeAnswerKeys.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-sm text-muted-foreground">
            {nudgeCount > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-[#BF5600]">
                <Sparkles className="size-4" /> {nudgeCount} to check again or reveal
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(difficulty !== "hard" || activeRows.some((r) => r.missingTerm)) && (
              <Button type="button" variant="brand" size="sm" onClick={checkAll}>
                Check answers
              </Button>
            )}
            <Button type="button" variant="calm" size="sm" onClick={revealAll} className="gap-1.5">
              <Eye className="size-3.5" />
              Reveal all
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={clearAll} className="gap-1.5">
              <RotateCcw className="size-3.5" />
              Clear
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
