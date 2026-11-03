/** KS3 confidence tracker, built from the National Curriculum and the KS3 lesson drafts. Each point links to its lesson by slug. */
export type Ks3Point = { code: string; number: string; title: string; slug: string; objectives: string[] };
export type Ks3Year = { year: string; topics: { title: string; points: Ks3Point[] }[] };
export const KS3_SPEC: Ks3Year[] = [
 {
  "year": "Year 7",
  "topics": [
   {
    "title": "Cells & Organisation",
    "points": [
     {
      "code": "KS3-light-microscope-parts",
      "number": "1.1",
      "title": "The Light Microscope & Its Parts",
      "slug": "light-microscope-parts",
      "objectives": [
       "Identify the main optical and mechanical parts of a light microscope.",
       "Describe the function of the diaphragm, stage, and focus controls.",
       "Explain why we always begin observing on the lowest power lens."
      ]
     },
     {
      "code": "KS3-plant-and-animal-cells",
      "number": "2",
      "title": "Plant vs animal cells",
      "slug": "plant-and-animal-cells",
      "objectives": [
       "Cell organelles (nucleus, cell membrane, cytoplasm, cell wall, vacuole, chloroplasts, mitochondria)."
      ]
     },
     {
      "code": "KS3-preparing-microscope-slide-focusing-safely",
      "number": "1.2",
      "title": "Preparing a Microscope Slide & Focusing Safely",
      "slug": "preparing-microscope-slide-focusing-safely",
      "objectives": [
       "Describe how to prepare an onion cell slide using an iodine stain",
       "Explain why coverslips must be lowered gently at an angle",
       "Outline the step-by-step method to focus a specimen safely without cracking the slide",
       "Identify air bubbles under a lens and explain how to avoid them"
      ]
     },
     {
      "code": "KS3-organisation",
      "number": "3",
      "title": "Organisation",
      "slug": "organisation",
      "objectives": [
       "cells > tissues >organs > organ systems > organisms"
      ]
     },
     {
      "code": "KS3-calculating-magnification-converting-units",
      "number": "1.3",
      "title": "Calculating Magnification & Converting Units",
      "slug": "calculating-magnification-converting-units",
      "objectives": [
       "State the magnification formula relating Image size, Actual size, and Magnification (the I-A-M triangle).",
       "Convert measurement units between millimetres (mm) and micrometres (µm).",
       "Calculate the actual size of a cell or the magnification of an image step-by-step."
      ]
     },
     {
      "code": "KS3-unicellular-organisms",
      "number": "4",
      "title": "Unicellular organisms",
      "slug": "unicellular-organisms",
      "objectives": [
       "Unicellular organisms and their structural adaptations."
      ]
     },
     {
      "code": "KS3-diffusion",
      "number": "5",
      "title": "Diffusion",
      "slug": "diffusion",
      "objectives": [
       "Introduction to diffusion across cell membranes"
      ]
     }
    ]
   },
   {
    "title": "The Skeletal & Muscular Systems",
    "points": [
     {
      "code": "KS3-skeleton",
      "number": "1",
      "title": "The Skeleton",
      "slug": "skeleton",
      "objectives": [
       "Structure and four main functions of the skeleton: support, protection, movement, and making blood cells"
      ]
     },
     {
      "code": "KS3-biomechanics",
      "number": "2",
      "title": "Biomechanics",
      "slug": "biomechanics",
      "objectives": [
       "Antagonistic muscle pairs and measuring muscle force."
      ]
     }
    ]
   },
   {
    "title": "Reproduction in Plants and Humans",
    "points": [
     {
      "code": "KS3-human-reproduction",
      "number": "1",
      "title": "Human reproduction",
      "slug": "human-reproduction",
      "objectives": [
       "Male and female reproductive systems, gametes, fertilisation, gestation, placenta function, and birth."
      ]
     },
     {
      "code": "KS3-plant-reproduction",
      "number": "2",
      "title": "Plant reproduction",
      "slug": "plant-reproduction",
      "objectives": [
       "Flower structure, insect and wind pollination, seed/fruit formation, and dispersal mechanisms"
      ]
     }
    ]
   },
   {
    "title": "Ecosystems: Relationships & Feeding",
    "points": [
     {
      "code": "KS3-interdependence",
      "number": "1",
      "title": "Interdependence",
      "slug": "interdependence",
      "objectives": [
       "Interdependence in ecosystems, food chains, and food webs"
      ]
     },
     {
      "code": "KS3-insect-pollinators",
      "number": "2",
      "title": "Insect pollinators",
      "slug": "insect-pollinators",
      "objectives": [
       "Role of insect pollinators in ecosystems and food security"
      ]
     }
    ]
   },
   {
    "title": "The Particulate Nature of Matter",
    "points": [
     {
      "code": "KS3-states-of-matter",
      "number": "1",
      "title": "States of matter",
      "slug": "states-of-matter",
      "objectives": [
       "States of matter (solid, liquid, gas) and properties explained through particle arrangements and motion"
      ]
     },
     {
      "code": "KS3-changes-of-state",
      "number": "2",
      "title": "Changes of state",
      "slug": "changes-of-state",
      "objectives": [
       "Changes of state, conservation of mass, and heating/cooling curves"
      ]
     },
     {
      "code": "KS3-gas-pressure",
      "number": "3",
      "title": "Gas pressure",
      "slug": "gas-pressure",
      "objectives": [
       "Gas pressure and diffusion in terms of particles"
      ]
     }
    ]
   },
   {
    "title": "Pure & Impure Substances",
    "points": [
     {
      "code": "KS3-pure-substances-vs-mixtures",
      "number": "1",
      "title": "Pure substances vs. mixtures",
      "slug": "pure-substances-vs-mixtures",
      "objectives": [
       "Defining pure substances vs. mixtures."
      ]
     },
     {
      "code": "KS3-solutions",
      "number": "2",
      "title": "Solutions",
      "slug": "solutions",
      "objectives": [
       "Solutions: solutes, solvents, dissolving, and saturation"
      ]
     },
     {
      "code": "KS3-separation-techniques",
      "number": "3",
      "title": "Separation techniques",
      "slug": "separation-techniques",
      "objectives": [
       "Separation techniques: filtration, evaporation, simple distillation, and chromatography"
      ]
     }
    ]
   },
   {
    "title": "Acids, Alkalis & Neutralisation",
    "points": [
     {
      "code": "KS3-ph-scale",
      "number": "1",
      "title": "pH scale",
      "slug": "ph-scale",
      "objectives": [
       "The pH scale and indicators"
      ]
     },
     {
      "code": "KS3-acids-alkalis-and-neutralisation",
      "number": "2",
      "title": "Acids, alkalis, and neutralisation",
      "slug": "acids-alkalis-and-neutralisation",
      "objectives": [
       "Defining acids, alkalis, and neutralisation reactions"
      ]
     },
     {
      "code": "KS3-everyday-acids",
      "number": "3",
      "title": "Everyday acids",
      "slug": "everyday-acids",
      "objectives": [
       "Everyday acids and safety precautions"
      ]
     }
    ]
   },
   {
    "title": "Introduction to Forces & Balanced Motion",
    "points": [
     {
      "code": "KS3-contact-vs-non-contact-forces",
      "number": "1",
      "title": "Contact vs non-contact forces",
      "slug": "contact-vs-non-contact-forces",
      "objectives": [
       "Contact vs non-contact forces; force arrows, balanced and unbalanced forces in 1D"
      ]
     },
     {
      "code": "KS3-friction",
      "number": "2",
      "title": "Friction",
      "slug": "friction",
      "objectives": [
       "Friction, air/water resistance, and drag reduction"
      ]
     },
     {
      "code": "KS3-gravity-weight-vs-mass",
      "number": "3",
      "title": "Gravity, weight vs mass",
      "slug": "gravity-weight-vs-mass",
      "objectives": [
       "Gravity, weight vs. mass"
      ]
     }
    ]
   },
   {
    "title": "Describing Motion",
    "points": [
     {
      "code": "KS3-speed-calculations",
      "number": "1",
      "title": "Speed calculations",
      "slug": "speed-calculations",
      "objectives": [
       "speed = distance / time"
      ]
     },
     {
      "code": "KS3-distance-time-graphs",
      "number": "2",
      "title": "Distance-time graphs",
      "slug": "distance-time-graphs",
      "objectives": [
       "Plotting and interpreting distance-time graphs"
      ]
     }
    ]
   },
   {
    "title": "Energy Stores, Fuel & Domestic Use",
    "points": [
     {
      "code": "KS3-energy-values",
      "number": "1",
      "title": "Energy values",
      "slug": "energy-values",
      "objectives": [
       "Comparing energy values in food labels (kJ) and domestic fuel use"
      ]
     },
     {
      "code": "KS3-energy-transfer-pathways",
      "number": "2",
      "title": "Energy transfer pathways",
      "slug": "energy-transfer-pathways",
      "objectives": [
       "Energy transfer pathways (mechanical, electrical, heating, radiation)"
      ]
     },
     {
      "code": "KS3-energy-resources",
      "number": "3",
      "title": "Energy resources",
      "slug": "energy-resources",
      "objectives": [
       "Energy resources: renewable vs. non-renewable."
      ]
     }
    ]
   },
   {
    "title": "Sound Waves",
    "points": [
     {
      "code": "KS3-sound-production",
      "number": "1",
      "title": "Sound production",
      "slug": "sound-production",
      "objectives": [
       "Sound production by vibrations - longitudinal waves"
      ]
     },
     {
      "code": "KS3-sound-transmission",
      "number": "2",
      "title": "Sound transmission",
      "slug": "sound-transmission",
      "objectives": [
       "Sound transmission through media (solids, liquids, gases, vacuum)"
      ]
     },
     {
      "code": "KS3-frequency-pitch-and-amplitude",
      "number": "3",
      "title": "Frequency, pitch and amplitude",
      "slug": "frequency-pitch-and-amplitude",
      "objectives": [
       "Frequency (Hz), pitch, amplitude, echoes, reflection, and human/animal auditory ranges"
      ]
     }
    ]
   }
  ]
 },
 {
  "year": "Year 8",
  "topics": [
   {
    "title": "Nutrition & Digestion",
    "points": [
     {
      "code": "KS3-a-balanced-diet",
      "number": "1",
      "title": "A balanced diet",
      "slug": "a-balanced-diet",
      "objectives": [
       "Name the seven parts of a balanced diet and what each one does",
       "Explain the health effects of deficiency, starvation and obesity",
       "Compare energy needs for different people and lifestyles"
      ]
     },
     {
      "code": "KS3-the-digestive-system",
      "number": "2",
      "title": "The digestive system",
      "slug": "the-digestive-system",
      "objectives": [
       "Label the main organs of the digestive system",
       "Describe the difference between mechanical and chemical digestion",
       "Explain how the small intestine absorbs nutrients"
      ]
     },
     {
      "code": "KS3-enzymes-and-gut-bacteria",
      "number": "3",
      "title": "Enzymes and gut bacteria",
      "slug": "enzymes-and-gut-bacteria",
      "objectives": [
       "Describe enzymes as biological catalysts",
       "Match carbohydrase, protease and lipase to the food they break down",
       "Explain the helpful role of gut bacteria"
      ]
     }
    ]
   },
   {
    "title": "Gas Exchange Systems",
    "points": [
     {
      "code": "KS3-the-respiratory-system",
      "number": "1",
      "title": "The respiratory system",
      "slug": "the-respiratory-system",
      "objectives": [
       "Label the trachea, bronchi, bronchioles, alveoli, diaphragm and ribcage",
       "Explain how alveoli are adapted for gas exchange"
      ]
     },
     {
      "code": "KS3-breathing-in-and-out",
      "number": "2",
      "title": "Breathing in and out",
      "slug": "breathing-in-and-out",
      "objectives": [
       "Describe the volume and pressure changes in the thorax when breathing",
       "Explain the bell jar model and its limitations",
       "Measure lung volume safely"
      ]
     },
     {
      "code": "KS3-exercise-smoking-and-asthma",
      "number": "3",
      "title": "Exercise, smoking and asthma",
      "slug": "exercise-smoking-and-asthma",
      "objectives": [
       "Describe the effects of exercise on breathing",
       "Explain how smoking, asthma and drugs affect lung function"
      ]
     }
    ]
   },
   {
    "title": "Bioenergetics: Respiration & Photosynthesis",
    "points": [
     {
      "code": "KS3-aerobic-respiration",
      "number": "1",
      "title": "Aerobic respiration",
      "slug": "aerobic-respiration",
      "objectives": [
       "Write the word equation for aerobic respiration",
       "State that respiration happens in mitochondria",
       "Explain why every living cell needs respiration"
      ]
     },
     {
      "code": "KS3-anaerobic-respiration-and-fermentation",
      "number": "2",
      "title": "Anaerobic respiration and fermentation",
      "slug": "anaerobic-respiration-and-fermentation",
      "objectives": [
       "Write the word equation for anaerobic respiration in muscles",
       "Describe fermentation in yeast and its use in baking and brewing",
       "Compare aerobic and anaerobic respiration"
      ]
     },
     {
      "code": "KS3-photosynthesis",
      "number": "3",
      "title": "Photosynthesis",
      "slug": "photosynthesis",
      "objectives": [
       "Write the word equation for photosynthesis",
       "Describe how leaves are adapted for photosynthesis",
       "Test a leaf for starch using iodine"
      ]
     },
     {
      "code": "KS3-plant-transport-and-minerals",
      "number": "4",
      "title": "Plant transport and minerals",
      "slug": "plant-transport-and-minerals",
      "objectives": [
       "Explain how root hair cells take in water and minerals",
       "Describe the role of stomata and guard cells"
      ]
     }
    ]
   },
   {
    "title": "Atoms, Elements & The Periodic Table",
    "points": [
     {
      "code": "KS3-atoms-elements-and-compounds",
      "number": "1",
      "title": "Atoms, elements and compounds",
      "slug": "atoms-elements-and-compounds",
      "objectives": [
       "Use particle diagrams to tell apart atoms, elements, molecules, compounds and mixtures",
       "Describe Dalton's atomic model"
      ]
     },
     {
      "code": "KS3-symbols-and-formulae",
      "number": "2",
      "title": "Symbols and formulae",
      "slug": "symbols-and-formulae",
      "objectives": [
       "Use chemical symbols for common elements",
       "Write and interpret simple chemical formulae"
      ]
     },
     {
      "code": "KS3-the-periodic-table",
      "number": "3",
      "title": "The periodic table",
      "slug": "the-periodic-table",
      "objectives": [
       "Describe periods and groups in the periodic table",
       "Explain how Mendeleev arranged the elements"
      ]
     },
     {
      "code": "KS3-groups-1-7-and-0",
      "number": "4",
      "title": "Groups 1, 7 and 0",
      "slug": "groups-1-7-and-0",
      "objectives": [
       "Describe the properties and trends of the alkali metals",
       "Describe the properties of the halogens and noble gases"
      ]
     }
    ]
   },
   {
    "title": "Chemical Reactions",
    "points": [
     {
      "code": "KS3-metals-and-non-metals",
      "number": "1",
      "title": "Metals and non-metals",
      "slug": "metals-and-non-metals",
      "objectives": [
       "Compare the physical properties of metals and non-metals",
       "Explain conductivity, malleability and ductility"
      ]
     },
     {
      "code": "KS3-reactions-with-oxygen",
      "number": "2",
      "title": "Reactions with oxygen",
      "slug": "reactions-with-oxygen",
      "objectives": [
       "Describe how metals form metal oxides that are bases",
       "Describe how non-metals form oxides that are acidic"
      ]
     },
     {
      "code": "KS3-metals-and-acids",
      "number": "3",
      "title": "Metals and acids",
      "slug": "metals-and-acids",
      "objectives": [
       "Write the word equation metal + acid gives salt + hydrogen",
       "Test for hydrogen gas with the squeaky pop test"
      ]
     },
     {
      "code": "KS3-polymers-ceramics-and-composites",
      "number": "4",
      "title": "Polymers, ceramics and composites",
      "slug": "polymers-ceramics-and-composites",
      "objectives": [
       "Describe the properties and uses of polymers, ceramics and composites"
      ]
     }
    ]
   },
   {
    "title": "The Earth, Rocks & Atmosphere",
    "points": [
     {
      "code": "KS3-the-atmosphere",
      "number": "1",
      "title": "The atmosphere",
      "slug": "the-atmosphere",
      "objectives": [
       "State the approximate composition of the atmosphere",
       "Describe how the atmosphere has changed over time"
      ]
     },
     {
      "code": "KS3-the-carbon-cycle",
      "number": "2",
      "title": "The carbon cycle",
      "slug": "the-carbon-cycle",
      "objectives": [
       "Describe the carbon cycle, including photosynthesis, respiration, combustion and oceans",
       "Explain carbon sinks"
      ]
     },
     {
      "code": "KS3-climate-change",
      "number": "3",
      "title": "Climate change",
      "slug": "climate-change",
      "objectives": [
       "Explain the greenhouse effect and greenhouse gases",
       "Describe how human activity contributes to climate change"
      ]
     },
     {
      "code": "KS3-rocks-and-the-rock-cycle",
      "number": "4",
      "title": "Rocks and the rock cycle",
      "slug": "rocks-and-the-rock-cycle",
      "objectives": [
       "Describe how sedimentary, igneous and metamorphic rocks form",
       "Explain the rock cycle"
      ]
     }
    ]
   },
   {
    "title": "Light Waves",
    "points": [
     {
      "code": "KS3-how-light-travels",
      "number": "1",
      "title": "How light travels",
      "slug": "how-light-travels",
      "objectives": [
       "Describe light as a wave that travels in straight lines and through a vacuum",
       "State the speed of light"
      ]
     },
     {
      "code": "KS3-reflection",
      "number": "2",
      "title": "Reflection",
      "slug": "reflection",
      "objectives": [
       "Draw ray diagrams for reflection in a plane mirror",
       "State the law of reflection"
      ]
     },
     {
      "code": "KS3-refraction-and-lenses",
      "number": "3",
      "title": "Refraction and lenses",
      "slug": "refraction-and-lenses",
      "objectives": [
       "Explain refraction when light changes medium",
       "Describe how convex lenses focus light"
      ]
     },
     {
      "code": "KS3-colour-and-the-eye",
      "number": "4",
      "title": "Colour and the eye",
      "slug": "colour-and-the-eye",
      "objectives": [
       "Explain how filters and coloured objects affect colour",
       "Describe how the eye and pinhole camera form images"
      ]
     }
    ]
   },
   {
    "title": "Heating & Thermal Transfers",
    "points": [
     {
      "code": "KS3-energy-stores-and-conservation",
      "number": "1",
      "title": "Energy stores and conservation",
      "slug": "energy-stores-and-conservation",
      "objectives": [
       "Name the main energy stores and transfer pathways",
       "Explain conservation and dissipation of energy"
      ]
     },
     {
      "code": "KS3-temperature-and-thermal-energy",
      "number": "2",
      "title": "Temperature and thermal energy",
      "slug": "temperature-and-thermal-energy",
      "objectives": [
       "Explain the difference between temperature and thermal energy"
      ]
     },
     {
      "code": "KS3-conduction-convection-and-radiation",
      "number": "3",
      "title": "Conduction, convection and radiation",
      "slug": "conduction-convection-and-radiation",
      "objectives": [
       "Describe conduction, convection and thermal radiation",
       "Explain how insulation reduces heat loss"
      ]
     }
    ]
   },
   {
    "title": "Electricity: Circuits & Components",
    "points": [
     {
      "code": "KS3-current",
      "number": "1",
      "title": "Current",
      "slug": "current",
      "objectives": [
       "Describe current as a flow of charge measured in amps",
       "Use an ammeter correctly"
      ]
     },
     {
      "code": "KS3-series-and-parallel-circuits",
      "number": "2",
      "title": "Series and parallel circuits",
      "slug": "series-and-parallel-circuits",
      "objectives": [
       "Describe current and potential difference in series circuits",
       "Describe current and potential difference in parallel circuits"
      ]
     },
     {
      "code": "KS3-potential-difference-and-resistance",
      "number": "3",
      "title": "Potential difference and resistance",
      "slug": "potential-difference-and-resistance",
      "objectives": [
       "Describe potential difference as the push, measured in volts",
       "Calculate resistance using R = V / I",
       "Compare conductors and insulators"
      ]
     },
     {
      "code": "KS3-static-electricity",
      "number": "4",
      "title": "Static electricity",
      "slug": "static-electricity",
      "objectives": [
       "Explain how friction transfers electrons",
       "Describe attraction, repulsion and electric fields"
      ]
     }
    ]
   },
   {
    "title": "Magnetism & Electromagnetism",
    "points": [
     {
      "code": "KS3-magnets-and-fields",
      "number": "1",
      "title": "Magnets and fields",
      "slug": "magnets-and-fields",
      "objectives": [
       "Identify magnetic materials",
       "Draw magnetic field lines around a bar magnet",
       "Describe the Earth's magnetic field"
      ]
     },
     {
      "code": "KS3-electromagnets",
      "number": "2",
      "title": "Electromagnets",
      "slug": "electromagnets",
      "objectives": [
       "Describe the magnetic effect of a current",
       "Explain the factors that change electromagnet strength"
      ]
     },
     {
      "code": "KS3-motors",
      "number": "3",
      "title": "Motors",
      "slug": "motors",
      "objectives": [
       "Describe the basic principle of a d.c. motor"
      ]
     }
    ]
   }
  ]
 },
 {
  "year": "Year 9",
  "topics": [
   {
    "title": "Genetics, DNA & Inheritance",
    "points": [
     {
      "code": "KS3-variation",
      "number": "1",
      "title": "Variation",
      "slug": "variation",
      "objectives": [
       "Compare continuous and discontinuous variation",
       "Explain inherited and environmental causes of variation",
       "Plot variation data on a graph"
      ]
     },
     {
      "code": "KS3-chromosomes-genes-and-dna",
      "number": "2",
      "title": "Chromosomes, genes and DNA",
      "slug": "chromosomes-genes-and-dna",
      "objectives": [
       "Describe the link between the nucleus, chromosomes, genes and DNA",
       "Describe how Watson, Crick, Wilkins and Franklin discovered DNA's structure"
      ]
     },
     {
      "code": "KS3-inheritance",
      "number": "3",
      "title": "Inheritance",
      "slug": "inheritance",
      "objectives": [
       "Explain how gametes combine at fertilisation",
       "Use simple inheritance diagrams"
      ]
     },
     {
      "code": "KS3-mutations-and-genetic-disorders",
      "number": "4",
      "title": "Mutations and genetic disorders",
      "slug": "mutations-and-genetic-disorders",
      "objectives": [
       "Describe what a mutation is",
       "Outline genetic modification and genetic disorders"
      ]
     }
    ]
   },
   {
    "title": "Evolution & Natural Selection",
    "points": [
     {
      "code": "KS3-competition-and-adaptation",
      "number": "1",
      "title": "Competition and adaptation",
      "slug": "competition-and-adaptation",
      "objectives": [
       "Describe how organisms compete for resources",
       "Explain the survival value of adaptations"
      ]
     },
     {
      "code": "KS3-natural-selection",
      "number": "2",
      "title": "Natural selection",
      "slug": "natural-selection",
      "objectives": [
       "Explain Darwin's theory of evolution by natural selection",
       "Use an example to describe natural selection step by step"
      ]
     },
     {
      "code": "KS3-extinction-and-biodiversity",
      "number": "3",
      "title": "Extinction and biodiversity",
      "slug": "extinction-and-biodiversity",
      "objectives": [
       "Describe the causes of extinction",
       "Explain the importance of biodiversity and gene banks"
      ]
     }
    ]
   },
   {
    "title": "Human Impact & Health",
    "points": [
     {
      "code": "KS3-human-impact-on-ecosystems",
      "number": "1",
      "title": "Human impact on ecosystems",
      "slug": "human-impact-on-ecosystems",
      "objectives": [
       "Describe how human activity affects habitats and biodiversity"
      ]
     },
     {
      "code": "KS3-drugs-and-health",
      "number": "2",
      "title": "Drugs and health",
      "slug": "drugs-and-health",
      "objectives": [
       "Describe the effects of recreational drugs, alcohol and smoking on health"
      ]
     },
     {
      "code": "KS3-lifestyle-and-pregnancy",
      "number": "3",
      "title": "Lifestyle and pregnancy",
      "slug": "lifestyle-and-pregnancy",
      "objectives": [
       "Explain how maternal lifestyle affects a developing baby"
      ]
     }
    ]
   },
   {
    "title": "The Reactivity Series & Extraction",
    "points": [
     {
      "code": "KS3-the-reactivity-series",
      "number": "1",
      "title": "The reactivity series",
      "slug": "the-reactivity-series",
      "objectives": [
       "Order metals using the reactivity series, including carbon and hydrogen"
      ]
     },
     {
      "code": "KS3-displacement-reactions",
      "number": "2",
      "title": "Displacement reactions",
      "slug": "displacement-reactions",
      "objectives": [
       "Predict and explain metal displacement reactions"
      ]
     },
     {
      "code": "KS3-extracting-metals",
      "number": "3",
      "title": "Extracting metals",
      "slug": "extracting-metals",
      "objectives": [
       "Explain extraction by reduction with carbon",
       "Explain why reactive metals need electrolysis"
      ]
     },
     {
      "code": "KS3-resources-and-recycling",
      "number": "4",
      "title": "Resources and recycling",
      "slug": "resources-and-recycling",
      "objectives": [
       "Describe the Earth's finite resources",
       "Evaluate the benefits of recycling metals"
      ]
     }
    ]
   },
   {
    "title": "Energetics & Catalysts",
    "points": [
     {
      "code": "KS3-chemical-and-physical-changes",
      "number": "1",
      "title": "Chemical and physical changes",
      "slug": "chemical-and-physical-changes",
      "objectives": [
       "Tell apart chemical reactions and physical changes",
       "Describe combustion and thermal decomposition"
      ]
     },
     {
      "code": "KS3-conservation-of-mass",
      "number": "2",
      "title": "Conservation of mass",
      "slug": "conservation-of-mass",
      "objectives": [
       "State the law of conservation of mass",
       "Balance word equations and calculate masses"
      ]
     },
     {
      "code": "KS3-exothermic-and-endothermic-reactions",
      "number": "3",
      "title": "Exothermic and endothermic reactions",
      "slug": "exothermic-and-endothermic-reactions",
      "objectives": [
       "Describe exothermic and endothermic reactions",
       "Link bond breaking and bond forming to energy changes"
      ]
     },
     {
      "code": "KS3-catalysts",
      "number": "4",
      "title": "Catalysts",
      "slug": "catalysts",
      "objectives": [
       "Describe the role and action of catalysts"
      ]
     }
    ]
   },
   {
    "title": "Earth Resources & Materials Science",
    "points": [
     {
      "code": "KS3-earth-s-resources",
      "number": "1",
      "title": "Earth's resources",
      "slug": "earth-s-resources",
      "objectives": [
       "Describe the Earth as a source of limited resources"
      ]
     },
     {
      "code": "KS3-life-cycle-assessment",
      "number": "2",
      "title": "Life cycle assessment",
      "slug": "life-cycle-assessment",
      "objectives": [
       "Describe the life cycle impact of a product"
      ]
     },
     {
      "code": "KS3-choosing-materials",
      "number": "3",
      "title": "Choosing materials",
      "slug": "choosing-materials",
      "objectives": [
       "Compare properties of materials to choose the best one for a job"
      ]
     }
    ]
   },
   {
    "title": "Fluids & Turning Forces",
    "points": [
     {
      "code": "KS3-pressure-on-solids",
      "number": "1",
      "title": "Pressure on solids",
      "slug": "pressure-on-solids",
      "objectives": [
       "Calculate pressure using pressure = force / area",
       "Use the units N/m² and Pa"
      ]
     },
     {
      "code": "KS3-pressure-in-liquids-and-gases",
      "number": "2",
      "title": "Pressure in liquids and gases",
      "slug": "pressure-in-liquids-and-gases",
      "objectives": [
       "Explain how fluid pressure changes with depth",
       "Describe how atmospheric pressure changes with height"
      ]
     },
     {
      "code": "KS3-floating-and-sinking",
      "number": "3",
      "title": "Floating and sinking",
      "slug": "floating-and-sinking",
      "objectives": [
       "Explain upthrust and density in sinking and floating"
      ]
     },
     {
      "code": "KS3-moments-and-levers",
      "number": "4",
      "title": "Moments and levers",
      "slug": "moments-and-levers",
      "objectives": [
       "Calculate a moment using force × perpendicular distance",
       "Explain how levers, gears and pulleys multiply forces"
      ]
     }
    ]
   },
   {
    "title": "Elasticity & Work Done",
    "points": [
     {
      "code": "KS3-forces-and-deformation",
      "number": "1",
      "title": "Forces and deformation",
      "slug": "forces-and-deformation",
      "objectives": [
       "Describe tension, compression and elastic deformation"
      ]
     },
     {
      "code": "KS3-hooke-s-law",
      "number": "2",
      "title": "Hooke's Law",
      "slug": "hooke-s-law",
      "objectives": [
       "Describe Hooke's Law and the force-extension relationship",
       "Plot and interpret a force-extension graph"
      ]
     },
     {
      "code": "KS3-work-done",
      "number": "3",
      "title": "Work done",
      "slug": "work-done",
      "objectives": [
       "Calculate work done using force × distance"
      ]
     }
    ]
   },
   {
    "title": "Static Electricity & Electric Fields",
    "points": [
     {
      "code": "KS3-charging-by-friction",
      "number": "1",
      "title": "Charging by friction",
      "slug": "charging-by-friction",
      "objectives": [
       "Explain how objects become charged by transferring electrons"
      ]
     },
     {
      "code": "KS3-electric-fields",
      "number": "2",
      "title": "Electric fields",
      "slug": "electric-fields",
      "objectives": [
       "Describe electric fields and forces between charges"
      ]
     }
    ]
   },
   {
    "title": "Space Physics",
    "points": [
     {
      "code": "KS3-the-solar-system",
      "number": "1",
      "title": "The Solar System",
      "slug": "the-solar-system",
      "objectives": [
       "Describe the planets orbiting the Sun",
       "Explain the role of gravity in orbits"
      ]
     },
     {
      "code": "KS3-seasons-and-day-length",
      "number": "2",
      "title": "Seasons and day length",
      "slug": "seasons-and-day-length",
      "objectives": [
       "Explain how the Earth's tilt causes seasons and changing day length"
      ]
     },
     {
      "code": "KS3-stars-and-galaxies",
      "number": "3",
      "title": "Stars and galaxies",
      "slug": "stars-and-galaxies",
      "objectives": [
       "Describe stars, the Milky Way and the Universe",
       "Use light-years as a measure of distance"
      ]
     }
    ]
   }
  ]
 }
];
