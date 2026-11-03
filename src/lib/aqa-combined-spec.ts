// AQA GCSE Combined Science: Trilogy (8464) specification points. Titles match AQA wording; lessons are AQA-only, never shared with OCR.
export type AqaPoint = { code: string; text: string; higher?: boolean; lessons: string[] };
export type AqaSection = { id: string; title: string; points: AqaPoint[] };
export type AqaSubject = { id: string; name: string; badge: string; sections: AqaSection[] };

export const AQA_COMBINED_SPEC: AqaSubject[] = [
 {
  "id": "bio",
  "name": "Biology (Topics 4.1 to 4.7)",
  "badge": "Biology",
  "sections": [
   {
    "id": "aqa_4_1",
    "title": "4.1 Cell biology",
    "points": [
     {
      "code": "4.1.1.1",
      "text": "Eukaryotes and prokaryotes",
      "lessons": [
       ]
     },
     {
      "code": "4.1.1.2",
      "text": "Animal and plant cells",
      "lessons": [
       ]
     },
     {
      "code": "4.1.1.3",
      "text": "Cell specialisation",
      "lessons": [
       "ae76f310-b976-4eab-9f65-403f505b9351"]
     },
     {
      "code": "4.1.1.4",
      "text": "Cell differentiation",
      "lessons": [
       ]
     },
     {
      "code": "4.1.1.5",
      "text": "Microscopy",
      "lessons": [
       ]
     },
     {
      "code": "4.1.2.1",
      "text": "Chromosomes",
      "lessons": [
       "fb88fe24-7d3b-46bd-b36a-2684fec53915"]
     },
     {
      "code": "4.1.2.2",
      "text": "Mitosis and the cell cycle",
      "lessons": [
       ]
     },
     {
      "code": "4.1.2.3",
      "text": "Stem cells",
      "lessons": [
       ]
     },
     {
      "code": "4.1.3.1",
      "text": "Diffusion",
      "lessons": [
       ]
     },
     {
      "code": "4.1.3.2",
      "text": "Osmosis",
      "lessons": [
       ]
     },
     {
      "code": "4.1.3.3",
      "text": "Active transport",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_4_2",
    "title": "4.2 Organisation",
    "points": [
     {
      "code": "4.2.1",
      "text": "Principles of organisation",
      "lessons": [
       "c980e01c-bb82-4667-8281-00f2c69b9e3b"]
     },
     {
      "code": "4.2.2.1",
      "text": "The human digestive system",
      "lessons": [
       "41b0aa5d-c521-4c5e-985d-87cc13caf090"]
     },
     {
      "code": "4.2.2.2",
      "text": "The heart and blood vessels",
      "lessons": [
       ]
     },
     {
      "code": "4.2.2.3",
      "text": "Blood",
      "lessons": [
       ]
     },
     {
      "code": "4.2.2.4",
      "text": "Coronary heart disease: a non-communicable disease",
      "lessons": [
       "73e5f1b0-dd18-497b-bf47-2f668a91dac0"]
     },
     {
      "code": "4.2.2.5",
      "text": "Health issues",
      "lessons": [
       ]
     },
     {
      "code": "4.2.2.6",
      "text": "The effect of lifestyle on some non-communicable diseases",
      "lessons": [
       ]
     },
     {
      "code": "4.2.2.7",
      "text": "Cancer",
      "lessons": [
       ]
     },
     {
      "code": "4.2.3.1",
      "text": "Plant tissues",
      "lessons": [
       "587fa90b-c150-47f1-84be-b5093c4a3ea0"]
     },
     {
      "code": "4.2.3.2",
      "text": "Plant organ system",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_4_3",
    "title": "4.3 Infection and response",
    "points": [
     {
      "code": "4.3.1.1",
      "text": "Communicable (infectious) diseases",
      "lessons": [
       ]
     },
     {
      "code": "4.3.1.2",
      "text": "Viral diseases",
      "lessons": [
       "c895efda-51f2-40d7-b071-720b702f2aaf"]
     },
     {
      "code": "4.3.1.3",
      "text": "Bacterial diseases",
      "lessons": [
       "303a5357-3ae7-490b-8ea6-ceb075482237"]
     },
     {
      "code": "4.3.1.4",
      "text": "Fungal diseases",
      "lessons": [
       "3d164e30-6d2d-4164-8b18-62781056246d"]
     },
     {
      "code": "4.3.1.5",
      "text": "Protist diseases",
      "lessons": [
       "6399c7de-65b3-4299-a52c-a3e88b04ff51"]
     },
     {
      "code": "4.3.1.6",
      "text": "Human defence systems",
      "lessons": [
       ]
     },
     {
      "code": "4.3.1.7",
      "text": "Vaccination",
      "lessons": [
       ]
     },
     {
      "code": "4.3.1.8",
      "text": "Antibiotics and painkillers",
      "lessons": [
       ]
     },
     {
      "code": "4.3.1.9",
      "text": "Discovery and development of drugs",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_4_4",
    "title": "4.4 Bioenergetics",
    "points": [
     {
      "code": "4.4.1.1",
      "text": "Photosynthetic reaction",
      "lessons": [
       ]
     },
     {
      "code": "4.4.1.2",
      "text": "Rate of photosynthesis",
      "lessons": [
       ]
     },
     {
      "code": "4.4.1.3",
      "text": "Uses of glucose from photosynthesis",
      "lessons": [
       "b506ab33-464d-4491-95a6-7fe8f6e370e9"]
     },
     {
      "code": "4.4.2.1",
      "text": "Aerobic and anaerobic respiration",
      "lessons": [
       ]
     },
     {
      "code": "4.4.2.2",
      "text": "Response to exercise",
      "lessons": [
       "ceb6791a-c6c0-44e3-8b5a-960682419291"]
     },
     {
      "code": "4.4.2.3",
      "text": "Metabolism",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_4_5",
    "title": "4.5 Homeostasis and response",
    "points": [
     {
      "code": "4.5.1",
      "text": "Homeostasis",
      "lessons": [
       "dec91620-2987-4288-add3-3557335ceeae"]
     },
     {
      "code": "4.5.2",
      "text": "The human nervous system",
      "lessons": [
       ]
     },
     {
      "code": "4.5.3.1",
      "text": "Human endocrine system",
      "lessons": [
       ]
     },
     {
      "code": "4.5.3.2",
      "text": "Control of blood glucose concentration",
      "lessons": [
       ]
     },
     {
      "code": "4.5.3.3",
      "text": "Hormones in human reproduction",
      "lessons": [
       ]
     },
     {
      "code": "4.5.3.4",
      "text": "Contraception",
      "lessons": [
       ]
     },
     {
      "code": "4.5.3.5",
      "text": "The use of hormones to treat infertility",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "4.5.3.6",
      "text": "Feedback systems",
      "lessons": [
       ],
      "higher": true
     }
    ]
   },
   {
    "id": "aqa_4_6",
    "title": "4.6 Inheritance, variation and evolution",
    "points": [
     {
      "code": "4.6.1.1",
      "text": "Sexual and asexual reproduction",
      "lessons": [
       "de479370-cd20-4c88-a0a4-41e537e679ad"]
     },
     {
      "code": "4.6.1.2",
      "text": "Meiosis",
      "lessons": [
       ]
     },
     {
      "code": "4.6.1.3",
      "text": "DNA and the genome",
      "lessons": [
       ]
     },
     {
      "code": "4.6.1.4",
      "text": "Genetic inheritance",
      "lessons": [
       ]
     },
     {
      "code": "4.6.1.5",
      "text": "Inherited disorders",
      "lessons": [
       "0845b03d-77c7-448a-8efa-8a922654f44a"]
     },
     {
      "code": "4.6.1.6",
      "text": "Sex determination",
      "lessons": [
       ]
     },
     {
      "code": "4.6.2.1",
      "text": "Variation",
      "lessons": [
       ]
     },
     {
      "code": "4.6.2.2",
      "text": "Evolution",
      "lessons": [
       ]
     },
     {
      "code": "4.6.2.3",
      "text": "Selective breeding",
      "lessons": [
       ]
     },
     {
      "code": "4.6.2.4",
      "text": "Genetic engineering",
      "lessons": [
       ]
     },
     {
      "code": "4.6.3.1",
      "text": "Evidence for evolution",
      "lessons": [
       ]
     },
     {
      "code": "4.6.3.2",
      "text": "Fossils",
      "lessons": [
       "17db210f-4002-4b43-a6b8-59d8a244513e"]
     },
     {
      "code": "4.6.3.3",
      "text": "Extinction",
      "lessons": [
       "57a4fece-e27d-4836-9254-54c4ebecbbe2"]
     },
     {
      "code": "4.6.3.4",
      "text": "Resistant bacteria",
      "lessons": [
       "311b9e62-88ca-4483-9814-107852f4c3b3"]
     },
     {
      "code": "4.6.4",
      "text": "Classification of living organisms",
      "lessons": [
       "3fc4baa6-53a6-4036-ae60-2f1b78a361c7"]
     }
    ]
   },
   {
    "id": "aqa_4_7",
    "title": "4.7 Ecology",
    "points": [
     {
      "code": "4.7.1.1",
      "text": "Communities",
      "lessons": [
       ]
     },
     {
      "code": "4.7.1.2",
      "text": "Abiotic factors",
      "lessons": [
       ]
     },
     {
      "code": "4.7.1.3",
      "text": "Biotic factors",
      "lessons": [
       ]
     },
     {
      "code": "4.7.1.4",
      "text": "Adaptations",
      "lessons": [
       "a12eab65-560d-4cc3-a4a3-50e6a3e2546f"]
     },
     {
      "code": "4.7.2.1",
      "text": "Levels of organisation",
      "lessons": [
       ]
     },
     {
      "code": "4.7.2.2",
      "text": "How materials are cycled",
      "lessons": [
       ]
     },
     {
      "code": "4.7.3.1",
      "text": "Biodiversity",
      "lessons": [
       ]
     },
     {
      "code": "4.7.3.2",
      "text": "Waste management",
      "lessons": [
       "d4b7c95d-46ae-46f6-8b25-74b3d2bd6e19"]
     },
     {
      "code": "4.7.3.3",
      "text": "Land use",
      "lessons": [
       "e080bd8d-99c9-4b38-8fcd-1f043bac3b17"]
     },
     {
      "code": "4.7.3.4",
      "text": "Deforestation",
      "lessons": [
       "7af5e1bc-09e9-46fe-87cc-aa7940944c16"]
     },
     {
      "code": "4.7.3.5",
      "text": "Global warming",
      "lessons": [
       "a7c3931a-c6e6-4c82-bea3-741dc1e1121f"]
     },
     {
      "code": "4.7.3.6",
      "text": "Maintaining biodiversity",
      "lessons": [
       ]
     }
    ]
   }
  ]
 },
 {
  "id": "chem",
  "name": "Chemistry (Topics 5.1 to 5.10)",
  "badge": "Chemistry",
  "sections": [
   {
    "id": "aqa_5_1",
    "title": "5.1 Atomic structure and the periodic table",
    "points": [
     {
      "code": "5.1.1.1",
      "text": "Atoms, elements and compounds",
      "lessons": [
       "009f5b01-7374-43ef-ac38-2628760fc4df"]
     },
     {
      "code": "5.1.1.2",
      "text": "Mixtures",
      "lessons": [
       ]
     },
     {
      "code": "5.1.1.3",
      "text": "The development of the model of the atom",
      "lessons": [
       ]
     },
     {
      "code": "5.1.1.4",
      "text": "Relative electrical charges of subatomic particles",
      "lessons": [
       ]
     },
     {
      "code": "5.1.1.5",
      "text": "Size and mass of atoms",
      "lessons": [
       ]
     },
     {
      "code": "5.1.1.6",
      "text": "Relative atomic mass",
      "lessons": [
       "50fc3100-e806-4baf-8a8d-0aab63b57dc8"]
     },
     {
      "code": "5.1.1.7",
      "text": "Electronic structure",
      "lessons": [
       ]
     },
     {
      "code": "5.1.2.1",
      "text": "The periodic table",
      "lessons": [
       ]
     },
     {
      "code": "5.1.2.2",
      "text": "Development of the periodic table",
      "lessons": [
       "bec9dc1c-7e5c-4b10-a288-faac794018e0"]
     },
     {
      "code": "5.1.2.3",
      "text": "Metals and non-metals",
      "lessons": [
       ]
     },
     {
      "code": "5.1.2.4",
      "text": "Group 0",
      "lessons": [
       ]
     },
     {
      "code": "5.1.2.5",
      "text": "Group 1",
      "lessons": [
       ]
     },
     {
      "code": "5.1.2.6",
      "text": "Group 7",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_5_2",
    "title": "5.2 Bonding, structure, and the properties of matter",
    "points": [
     {
      "code": "5.2.1.1",
      "text": "Chemical bonds",
      "lessons": [
       ]
     },
     {
      "code": "5.2.1.2",
      "text": "Ionic bonding",
      "lessons": [
       ]
     },
     {
      "code": "5.2.1.3",
      "text": "Ionic compounds",
      "lessons": [
       ]
     },
     {
      "code": "5.2.1.4",
      "text": "Covalent bonding",
      "lessons": [
       ]
     },
     {
      "code": "5.2.1.5",
      "text": "Metallic bonding",
      "lessons": [
       ]
     },
     {
      "code": "5.2.2.1",
      "text": "The three states of matter",
      "lessons": [
       ]
     },
     {
      "code": "5.2.2.2",
      "text": "State symbols",
      "lessons": [
       ]
     },
     {
      "code": "5.2.2.3",
      "text": "Properties of ionic compounds",
      "lessons": [
       ]
     },
     {
      "code": "5.2.2.4",
      "text": "Properties of small molecules",
      "lessons": [
       ]
     },
     {
      "code": "5.2.2.5",
      "text": "Polymers",
      "lessons": [
       ]
     },
     {
      "code": "5.2.2.6",
      "text": "Giant covalent structures",
      "lessons": [
       ]
     },
     {
      "code": "5.2.2.7",
      "text": "Properties of metals and alloys",
      "lessons": [
       ]
     },
     {
      "code": "5.2.2.8",
      "text": "Metals as conductors",
      "lessons": [
       ]
     },
     {
      "code": "5.2.3.1",
      "text": "Diamond",
      "lessons": [
       ]
     },
     {
      "code": "5.2.3.2",
      "text": "Graphite",
      "lessons": [
       ]
     },
     {
      "code": "5.2.3.3",
      "text": "Graphene and fullerenes",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_5_3",
    "title": "5.3 Quantitative chemistry",
    "points": [
     {
      "code": "5.3.1.1",
      "text": "Conservation of mass and balanced chemical equations",
      "lessons": [
       ]
     },
     {
      "code": "5.3.1.2",
      "text": "Relative formula mass",
      "lessons": [
       ]
     },
     {
      "code": "5.3.1.3",
      "text": "Mass changes when a reactant or product is a gas",
      "lessons": [
       ]
     },
     {
      "code": "5.3.1.4",
      "text": "Chemical measurements",
      "lessons": [
       "be84e169-ad2e-4710-9f3b-9b132b5ecfb7"]
     },
     {
      "code": "5.3.2.1",
      "text": "Moles",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "5.3.2.2",
      "text": "Amounts of substances in equations",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "5.3.2.3",
      "text": "Using moles to balance equations",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "5.3.2.4",
      "text": "Limiting reactants",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "5.3.2.5",
      "text": "Concentration of solutions",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_5_4",
    "title": "5.4 Chemical changes",
    "points": [
     {
      "code": "5.4.1.1",
      "text": "Metal oxides",
      "lessons": [
       ]
     },
     {
      "code": "5.4.1.2",
      "text": "The reactivity series",
      "lessons": [
       ]
     },
     {
      "code": "5.4.1.3",
      "text": "Extraction of metals and reduction",
      "lessons": [
       ]
     },
     {
      "code": "5.4.1.4",
      "text": "Oxidation and reduction in terms of electrons",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "5.4.2.1",
      "text": "Reactions of acids with metals",
      "lessons": [
       "992615aa-15ab-44ee-8619-1415d51e9644"]
     },
     {
      "code": "5.4.2.2",
      "text": "Neutralisation of acids and salt production",
      "lessons": [
       ]
     },
     {
      "code": "5.4.2.3",
      "text": "Soluble salts",
      "lessons": [
       ]
     },
     {
      "code": "5.4.2.4",
      "text": "The pH scale and neutralisation",
      "lessons": [
       ]
     },
     {
      "code": "5.4.2.5",
      "text": "Strong and weak acids",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "5.4.3.1",
      "text": "The process of electrolysis",
      "lessons": [
       ]
     },
     {
      "code": "5.4.3.2",
      "text": "Electrolysis of molten ionic compounds",
      "lessons": [
       ]
     },
     {
      "code": "5.4.3.3",
      "text": "Using electrolysis to extract metals",
      "lessons": [
       ]
     },
     {
      "code": "5.4.3.4",
      "text": "Electrolysis of aqueous solutions",
      "lessons": [
       ]
     },
     {
      "code": "5.4.3.5",
      "text": "Representation of reactions at electrodes as half equations",
      "lessons": [
       ],
      "higher": true
     }
    ]
   },
   {
    "id": "aqa_5_5",
    "title": "5.5 Energy changes",
    "points": [
     {
      "code": "5.5.1.1",
      "text": "Energy transfer during exothermic and endothermic reactions",
      "lessons": [
       ]
     },
     {
      "code": "5.5.1.2",
      "text": "Reaction profiles",
      "lessons": [
       ]
     },
     {
      "code": "5.5.1.3",
      "text": "The energy change of reactions",
      "lessons": [
       ],
      "higher": true
     }
    ]
   },
   {
    "id": "aqa_5_6",
    "title": "5.6 The rate and extent of chemical change",
    "points": [
     {
      "code": "5.6.1.1",
      "text": "Calculating rates of reactions",
      "lessons": [
       ]
     },
     {
      "code": "5.6.1.2",
      "text": "Factors which affect the rates of chemical reactions",
      "lessons": [
       ]
     },
     {
      "code": "5.6.1.3",
      "text": "Collision theory and activation energy",
      "lessons": [
       ]
     },
     {
      "code": "5.6.1.4",
      "text": "Catalysts",
      "lessons": [
       ]
     },
     {
      "code": "5.6.2.1",
      "text": "Reversible reactions",
      "lessons": [
       ]
     },
     {
      "code": "5.6.2.2",
      "text": "Energy changes and reversible reactions",
      "lessons": [
       ]
     },
     {
      "code": "5.6.2.3",
      "text": "Equilibrium",
      "lessons": [
       ]
     },
     {
      "code": "5.6.2.4",
      "text": "The effect of changing conditions on equilibrium",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "5.6.2.5",
      "text": "The effect of changing concentration",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "5.6.2.6",
      "text": "The effect of temperature changes on equilibrium",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "5.6.2.7",
      "text": "The effect of pressure changes on equilibrium",
      "lessons": [
       ],
      "higher": true
     }
    ]
   },
   {
    "id": "aqa_5_7",
    "title": "5.7 Organic chemistry",
    "points": [
     {
      "code": "5.7.1.1",
      "text": "Crude oil, hydrocarbons and alkanes",
      "lessons": [
       ]
     },
     {
      "code": "5.7.1.2",
      "text": "Fractional distillation and petrochemicals",
      "lessons": [
       ]
     },
     {
      "code": "5.7.1.3",
      "text": "Properties of hydrocarbons",
      "lessons": [
       "cc59e3ac-109e-4768-a784-a376baa5ef98"]
     },
     {
      "code": "5.7.1.4",
      "text": "Cracking and alkenes",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_5_8",
    "title": "5.8 Chemical analysis",
    "points": [
     {
      "code": "5.8.1.1",
      "text": "Pure substances",
      "lessons": [
       ]
     },
     {
      "code": "5.8.1.2",
      "text": "Formulations",
      "lessons": [
       ]
     },
     {
      "code": "5.8.1.3",
      "text": "Chromatography",
      "lessons": [
       ]
     },
     {
      "code": "5.8.2.1",
      "text": "Test for hydrogen",
      "lessons": [
       ]
     },
     {
      "code": "5.8.2.2",
      "text": "Test for oxygen",
      "lessons": [
       ]
     },
     {
      "code": "5.8.2.3",
      "text": "Test for carbon dioxide",
      "lessons": [
       ]
     },
     {
      "code": "5.8.2.4",
      "text": "Test for chlorine",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_5_9",
    "title": "5.9 Chemistry of the atmosphere",
    "points": [
     {
      "code": "5.9.1.1",
      "text": "The proportions of different gases in the atmosphere",
      "lessons": [
       ]
     },
     {
      "code": "5.9.1.2",
      "text": "The Earth's early atmosphere",
      "lessons": [
       ]
     },
     {
      "code": "5.9.1.3",
      "text": "How oxygen increased",
      "lessons": [
       ]
     },
     {
      "code": "5.9.1.4",
      "text": "How carbon dioxide decreased",
      "lessons": [
       ]
     },
     {
      "code": "5.9.2.1",
      "text": "Greenhouse gases",
      "lessons": [
       ]
     },
     {
      "code": "5.9.2.2",
      "text": "Human activities which contribute to an increase in greenhouse gases in the atmosphere",
      "lessons": [
       ]
     },
     {
      "code": "5.9.2.3",
      "text": "Global climate change",
      "lessons": [
       ]
     },
     {
      "code": "5.9.2.4",
      "text": "The carbon footprint and its reduction",
      "lessons": [
       "fef00989-1914-421c-b6a2-89b42a5a09e3"]
     },
     {
      "code": "5.9.3.1",
      "text": "Atmospheric pollutants from fuels",
      "lessons": [
       ]
     },
     {
      "code": "5.9.3.2",
      "text": "Properties and effects of atmospheric pollutants",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_5_10",
    "title": "5.10 Using resources",
    "points": [
     {
      "code": "5.10.1.1",
      "text": "Using the Earth's resources and sustainable development",
      "lessons": [
       "87efefd3-361f-4523-91f5-c3430f0e87f1"]
     },
     {
      "code": "5.10.1.2",
      "text": "Potable water",
      "lessons": [
       ]
     },
     {
      "code": "5.10.1.3",
      "text": "Waste water treatment",
      "lessons": [
       "5bce8e8c-b76e-497f-b2eb-acc62cc5759f"]
     },
     {
      "code": "5.10.1.4",
      "text": "Alternative methods of extracting metals",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "5.10.2.1",
      "text": "Life cycle assessment",
      "lessons": [
       ]
     },
     {
      "code": "5.10.2.2",
      "text": "Ways of reducing the use of resources",
      "lessons": [
       ]
     }
    ]
   }
  ]
 },
 {
  "id": "phys",
  "name": "Physics (Topics 6.1 to 6.7)",
  "badge": "Physics",
  "sections": [
   {
    "id": "aqa_6_1",
    "title": "6.1 Energy",
    "points": [
     {
      "code": "6.1.1.1",
      "text": "Energy stores and systems",
      "lessons": [
       ]
     },
     {
      "code": "6.1.1.2",
      "text": "Changes in energy",
      "lessons": [
       ]
     },
     {
      "code": "6.1.1.3",
      "text": "Energy changes in systems",
      "lessons": [
       ]
     },
     {
      "code": "6.1.1.4",
      "text": "Power",
      "lessons": [
       ]
     },
     {
      "code": "6.1.2.1",
      "text": "Energy transfers in a system",
      "lessons": [
       ]
     },
     {
      "code": "6.1.2.2",
      "text": "Efficiency",
      "lessons": [
       ]
     },
     {
      "code": "6.1.3",
      "text": "National and global energy resources",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_6_2",
    "title": "6.2 Electricity",
    "points": [
     {
      "code": "6.2.1.1",
      "text": "Standard circuit diagram symbols",
      "lessons": [
       "02c7f01c-9381-4fc4-97b8-fb93ab8ad107"]
     },
     {
      "code": "6.2.1.2",
      "text": "Electrical charge and current",
      "lessons": [
       ]
     },
     {
      "code": "6.2.1.3",
      "text": "Current, resistance and potential difference",
      "lessons": [
       ]
     },
     {
      "code": "6.2.1.4",
      "text": "Resistors",
      "lessons": [
       ]
     },
     {
      "code": "6.2.2",
      "text": "Series and parallel circuits",
      "lessons": [
       ]
     },
     {
      "code": "6.2.3.1",
      "text": "Direct and alternating potential difference",
      "lessons": [
       ]
     },
     {
      "code": "6.2.3.2",
      "text": "Mains electricity",
      "lessons": [
       ]
     },
     {
      "code": "6.2.4.1",
      "text": "Power",
      "lessons": [
       ]
     },
     {
      "code": "6.2.4.2",
      "text": "Energy transfers in everyday appliances",
      "lessons": [
       ]
     },
     {
      "code": "6.2.4.3",
      "text": "The National Grid",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_6_3",
    "title": "6.3 Particle model of matter",
    "points": [
     {
      "code": "6.3.1.1",
      "text": "Density of materials",
      "lessons": [
       ]
     },
     {
      "code": "6.3.1.2",
      "text": "Changes of state",
      "lessons": [
       ]
     },
     {
      "code": "6.3.2.1",
      "text": "Internal energy",
      "lessons": [
       ]
     },
     {
      "code": "6.3.2.2",
      "text": "Temperature changes in a system and specific heat capacity",
      "lessons": [
       ]
     },
     {
      "code": "6.3.2.3",
      "text": "Changes of state and specific latent heat",
      "lessons": [
       ]
     },
     {
      "code": "6.3.3.1",
      "text": "Particle motion in gases",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_6_4",
    "title": "6.4 Atomic structure",
    "points": [
     {
      "code": "6.4.1.1",
      "text": "The structure of an atom",
      "lessons": [
       ]
     },
     {
      "code": "6.4.1.2",
      "text": "Mass number, atomic number and isotopes",
      "lessons": [
       ]
     },
     {
      "code": "6.4.1.3",
      "text": "The development of the model of the atom",
      "lessons": [
       ]
     },
     {
      "code": "6.4.2.1",
      "text": "Radioactive decay and nuclear radiation",
      "lessons": [
       ]
     },
     {
      "code": "6.4.2.2",
      "text": "Nuclear equations",
      "lessons": [
       ]
     },
     {
      "code": "6.4.2.3",
      "text": "Half-lives and the random nature of radioactive decay",
      "lessons": [
       ]
     },
     {
      "code": "6.4.2.4",
      "text": "Radioactive contamination",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_6_5",
    "title": "6.5 Forces",
    "points": [
     {
      "code": "6.5.1.1",
      "text": "Scalar and vector quantities",
      "lessons": [
       ]
     },
     {
      "code": "6.5.1.2",
      "text": "Contact and non-contact forces",
      "lessons": [
       ]
     },
     {
      "code": "6.5.1.3",
      "text": "Gravity",
      "lessons": [
       ]
     },
     {
      "code": "6.5.1.4",
      "text": "Resultant forces",
      "lessons": [
       ]
     },
     {
      "code": "6.5.2",
      "text": "Work done and energy transfer",
      "lessons": [
       ]
     },
     {
      "code": "6.5.3",
      "text": "Forces and elasticity",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.1.1",
      "text": "Distance and displacement",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.1.2",
      "text": "Speed",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.1.3",
      "text": "Velocity",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.1.4",
      "text": "The distance–time relationship",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.1.5",
      "text": "Acceleration",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.2.1",
      "text": "Newton's First Law",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.2.2",
      "text": "Newton's Second Law",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.2.3",
      "text": "Newton's Third Law",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.3.1",
      "text": "Stopping distance",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.3.2",
      "text": "Reaction time",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.3.3",
      "text": "Factors affecting braking distance 1",
      "lessons": [
       ]
     },
     {
      "code": "6.5.4.3.4",
      "text": "Factors affecting braking distance 2",
      "lessons": [
       ]
     },
     {
      "code": "6.5.5.1",
      "text": "Momentum is a property of moving objects",
      "lessons": [
       ]
     },
     {
      "code": "6.5.5.2",
      "text": "Conservation of momentum",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_6_6",
    "title": "6.6 Waves",
    "points": [
     {
      "code": "6.6.1.1",
      "text": "Transverse and longitudinal waves",
      "lessons": [
       ]
     },
     {
      "code": "6.6.1.2",
      "text": "Properties of waves",
      "lessons": [
       ]
     },
     {
      "code": "6.6.2.1",
      "text": "Types of electromagnetic waves",
      "lessons": [
       ]
     },
     {
      "code": "6.6.2.2",
      "text": "Properties of electromagnetic waves 1",
      "lessons": [
       ]
     },
     {
      "code": "6.6.2.3",
      "text": "Properties of electromagnetic waves 2",
      "lessons": [
       ]
     },
     {
      "code": "6.6.2.4",
      "text": "Uses and applications of electromagnetic waves",
      "lessons": [
       ]
     }
    ]
   },
   {
    "id": "aqa_6_7",
    "title": "6.7 Magnetism and electromagnetism",
    "points": [
     {
      "code": "6.7.1.1",
      "text": "Poles of a magnet",
      "lessons": [
       ]
     },
     {
      "code": "6.7.1.2",
      "text": "Magnetic fields",
      "lessons": [
       ]
     },
     {
      "code": "6.7.2.1",
      "text": "Electromagnetism",
      "lessons": [
       ]
     },
     {
      "code": "6.7.2.2",
      "text": "Fleming's left-hand rule",
      "lessons": [
       ],
      "higher": true
     },
     {
      "code": "6.7.2.3",
      "text": "Electric motors",
      "lessons": [
       "de8a368b-42fa-4973-8224-728c6bd076e5"],
      "higher": true
     }
    ]
   }
  ]
 }
];
