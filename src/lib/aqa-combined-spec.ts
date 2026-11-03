// AQA GCSE Combined Science: Trilogy (8464) specification points. Titles match AQA wording; lessons are shared with OCR where the content matches.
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
       "eabd59d9-5158-45bf-b2c4-0333419c48d4"
      ]
     },
     {
      "code": "4.1.1.2",
      "text": "Animal and plant cells",
      "lessons": [
       "4ce4f3cc-62ff-488b-bd32-d8f06683b92b"
      ]
     },
     {
      "code": "4.1.1.3",
      "text": "Cell specialisation",
      "lessons": [
       "ae76f310-b976-4eab-9f65-403f505b9351"
      ]
     },
     {
      "code": "4.1.1.4",
      "text": "Cell differentiation",
      "lessons": [
       "ceccc04e-1bae-4721-99a5-3e824f479c9f"
      ]
     },
     {
      "code": "4.1.1.5",
      "text": "Microscopy",
      "lessons": [
       "1bd8c1bc-bde0-4643-a535-f7e7fbf1fefc"
      ]
     },
     {
      "code": "4.1.2.1",
      "text": "Chromosomes",
      "lessons": [
       "fb88fe24-7d3b-46bd-b36a-2684fec53915"
      ]
     },
     {
      "code": "4.1.2.2",
      "text": "Mitosis and the cell cycle",
      "lessons": [
       "af61e230-45d5-4de8-9666-0bd12d9c6fc5"
      ]
     },
     {
      "code": "4.1.2.3",
      "text": "Stem cells",
      "lessons": [
       "3d9c58d7-19df-4f97-9b92-d17813adb4b5",
       "a7471c7f-5504-445e-9711-fd010edc6953"
      ]
     },
     {
      "code": "4.1.3.1",
      "text": "Diffusion",
      "lessons": [
       "f5237c34-c265-40dd-9ac1-02437b9145fa",
       "cdbe93f3-2778-4b0c-a564-8394bce949d6"
      ]
     },
     {
      "code": "4.1.3.2",
      "text": "Osmosis",
      "lessons": [
       "6da3354c-0240-4d45-9060-ac02dbc257f7"
      ]
     },
     {
      "code": "4.1.3.3",
      "text": "Active transport",
      "lessons": [
       "c9011859-f8b1-4948-825e-d8ce540acba1"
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
       "c980e01c-bb82-4667-8281-00f2c69b9e3b"
      ]
     },
     {
      "code": "4.2.2.1",
      "text": "The human digestive system",
      "lessons": [
       "41b0aa5d-c521-4c5e-985d-87cc13caf090",
       "2a577de3-3166-4af9-a0e1-a43cd02cd5b0",
       "8dd0be4a-de8b-40cd-b920-10e236d7b5d5",
       "784cc086-ad71-43ec-bf7d-1d58ebcfd9a5"
      ]
     },
     {
      "code": "4.2.2.2",
      "text": "The heart and blood vessels",
      "lessons": [
       "edb2a47a-e537-4c80-8a14-076e40d54358",
       "30700569-8787-42a2-a5fe-d7f1c6dc066a"
      ]
     },
     {
      "code": "4.2.2.3",
      "text": "Blood",
      "lessons": [
       "51ce50af-3483-465a-bc4b-207a81890888"
      ]
     },
     {
      "code": "4.2.2.4",
      "text": "Coronary heart disease: a non-communicable disease",
      "lessons": [
       "73e5f1b0-dd18-497b-bf47-2f668a91dac0"
      ]
     },
     {
      "code": "4.2.2.5",
      "text": "Health issues",
      "lessons": [
       "40ca15d9-6375-4ab3-8504-516809f4c653"
      ]
     },
     {
      "code": "4.2.2.6",
      "text": "The effect of lifestyle on some non-communicable diseases",
      "lessons": [
       "3e039473-a09b-41e3-9090-a10671e8bced"
      ]
     },
     {
      "code": "4.2.2.7",
      "text": "Cancer",
      "lessons": [
       "5b96e3bb-4daf-4d1c-833d-d78c4c45f35c"
      ]
     },
     {
      "code": "4.2.3.1",
      "text": "Plant tissues",
      "lessons": [
       "587fa90b-c150-47f1-84be-b5093c4a3ea0"
      ]
     },
     {
      "code": "4.2.3.2",
      "text": "Plant organ system",
      "lessons": [
       "45ca8371-64ff-4a03-89e7-afd5bfdf6828",
       "a6a64902-f962-4ff2-8665-2e3bab2c4e25",
       "54d70da3-d9f9-4bd5-856d-391ee6489784"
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
       "f3c2df73-0758-4a9c-b1d8-52f765ab9a62"
      ]
     },
     {
      "code": "4.3.1.2",
      "text": "Viral diseases",
      "lessons": [
       "c895efda-51f2-40d7-b071-720b702f2aaf"
      ]
     },
     {
      "code": "4.3.1.3",
      "text": "Bacterial diseases",
      "lessons": [
       "303a5357-3ae7-490b-8ea6-ceb075482237"
      ]
     },
     {
      "code": "4.3.1.4",
      "text": "Fungal diseases",
      "lessons": [
       "3d164e30-6d2d-4164-8b18-62781056246d"
      ]
     },
     {
      "code": "4.3.1.5",
      "text": "Protist diseases",
      "lessons": [
       "6399c7de-65b3-4299-a52c-a3e88b04ff51"
      ]
     },
     {
      "code": "4.3.1.6",
      "text": "Human defence systems",
      "lessons": [
       "1430def2-0804-4b1d-9f5a-311b66c291ce",
       "3f0c2a30-e246-43bf-b1c4-5a9ec41bfc10"
      ]
     },
     {
      "code": "4.3.1.7",
      "text": "Vaccination",
      "lessons": [
       "e7eb3fb7-0314-4dca-a7ff-92eaf1c6876f"
      ]
     },
     {
      "code": "4.3.1.8",
      "text": "Antibiotics and painkillers",
      "lessons": [
       "e7eb3fb7-0314-4dca-a7ff-92eaf1c6876f"
      ]
     },
     {
      "code": "4.3.1.9",
      "text": "Discovery and development of drugs",
      "lessons": [
       "b5460400-fc99-468e-a928-6ff0ce6a7339"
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
       "3c71ce23-6000-4963-8a78-398aa2781438"
      ]
     },
     {
      "code": "4.4.1.2",
      "text": "Rate of photosynthesis",
      "lessons": [
       "d2a6ab20-d165-46bd-be9e-cdc0bb544be5",
       "d2c8f659-651c-43ec-b2fd-615ccaa644cf",
       "811d88d8-de25-418b-83b1-564a78d65ee3"
      ]
     },
     {
      "code": "4.4.1.3",
      "text": "Uses of glucose from photosynthesis",
      "lessons": [
       "b506ab33-464d-4491-95a6-7fe8f6e370e9"
      ]
     },
     {
      "code": "4.4.2.1",
      "text": "Aerobic and anaerobic respiration",
      "lessons": [
       "4209459e-2dc8-42a3-acd3-98a82c373b59",
       "7f231f30-8914-4dd2-9075-5a41cea72ff8"
      ]
     },
     {
      "code": "4.4.2.2",
      "text": "Response to exercise",
      "lessons": [
       "ceb6791a-c6c0-44e3-8b5a-960682419291"
      ]
     },
     {
      "code": "4.4.2.3",
      "text": "Metabolism",
      "lessons": [
       "38145e36-5112-4f60-92c2-93e48a885289"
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
       "dec91620-2987-4288-add3-3557335ceeae"
      ]
     },
     {
      "code": "4.5.2",
      "text": "The human nervous system",
      "lessons": [
       "0827c459-3a4e-4463-8ea8-2de1034593a6",
       "8720ec84-fac2-4172-ada1-4de657e69503"
      ]
     },
     {
      "code": "4.5.3.1",
      "text": "Human endocrine system",
      "lessons": [
       "d8b34af3-5ec4-4fcd-9f3e-ae3e70228fda"
      ]
     },
     {
      "code": "4.5.3.2",
      "text": "Control of blood glucose concentration",
      "lessons": [
       "a50daf0b-ace8-4364-ba83-c0bf1cd741d5",
       "81a6aa90-d4ee-46b9-8f8c-d325cc0950a9"
      ]
     },
     {
      "code": "4.5.3.3",
      "text": "Hormones in human reproduction",
      "lessons": [
       "379e3cdd-f615-41fe-b888-a304fd946421",
       "0265fb87-2ff2-4b7d-890f-ea460a25258a"
      ]
     },
     {
      "code": "4.5.3.4",
      "text": "Contraception",
      "lessons": [
       "6c2fc3eb-7dc5-4b97-bbc2-401b44e7c156"
      ]
     },
     {
      "code": "4.5.3.5",
      "text": "The use of hormones to treat infertility",
      "lessons": [
       "e0ce85a4-1fd4-401d-84cd-4e044b4547dd"
      ],
      "higher": true
     },
     {
      "code": "4.5.3.6",
      "text": "Feedback systems",
      "lessons": [
       "99944b27-7349-49d4-a31d-0d799a0df002"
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
       "de479370-cd20-4c88-a0a4-41e537e679ad"
      ]
     },
     {
      "code": "4.6.1.2",
      "text": "Meiosis",
      "lessons": [
       "29e7dbc6-4f26-4a13-aeae-83bcf26caa60"
      ]
     },
     {
      "code": "4.6.1.3",
      "text": "DNA and the genome",
      "lessons": [
       "f92383e8-261f-4a33-9210-2108f4392692",
       "d3ac303f-c14c-4971-8ee6-db571fb4f53d"
      ]
     },
     {
      "code": "4.6.1.4",
      "text": "Genetic inheritance",
      "lessons": [
       "84ddb33d-799f-466a-af03-24e94744e987"
      ]
     },
     {
      "code": "4.6.1.5",
      "text": "Inherited disorders",
      "lessons": [
       "0845b03d-77c7-448a-8efa-8a922654f44a"
      ]
     },
     {
      "code": "4.6.1.6",
      "text": "Sex determination",
      "lessons": [
       "081f71f4-0b4d-40a7-b088-ba986796aee2"
      ]
     },
     {
      "code": "4.6.2.1",
      "text": "Variation",
      "lessons": [
       "d6d7cb1d-e943-49ff-a160-dbc3fc196721"
      ]
     },
     {
      "code": "4.6.2.2",
      "text": "Evolution",
      "lessons": [
       "09b36bd5-9a85-4848-9f2c-809323b4b1bb"
      ]
     },
     {
      "code": "4.6.2.3",
      "text": "Selective breeding",
      "lessons": [
       "4282ea53-416a-4193-a450-a9c09ca047bc"
      ]
     },
     {
      "code": "4.6.2.4",
      "text": "Genetic engineering",
      "lessons": [
       "f2e2555a-2919-4490-9fc8-d33f54b5784b"
      ]
     },
     {
      "code": "4.6.3.1",
      "text": "Evidence for evolution",
      "lessons": [
       "2b98fa53-122c-47c1-8109-a038ae99e970"
      ]
     },
     {
      "code": "4.6.3.2",
      "text": "Fossils",
      "lessons": [
       "17db210f-4002-4b43-a6b8-59d8a244513e"
      ]
     },
     {
      "code": "4.6.3.3",
      "text": "Extinction",
      "lessons": [
       "57a4fece-e27d-4836-9254-54c4ebecbbe2"
      ]
     },
     {
      "code": "4.6.3.4",
      "text": "Resistant bacteria",
      "lessons": [
       "311b9e62-88ca-4483-9814-107852f4c3b3"
      ]
     },
     {
      "code": "4.6.4",
      "text": "Classification of living organisms",
      "lessons": [
       "3fc4baa6-53a6-4036-ae60-2f1b78a361c7"
      ]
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
       "8a1f3291-c329-413d-84d8-cf14f5935a7b"
      ]
     },
     {
      "code": "4.7.1.2",
      "text": "Abiotic factors",
      "lessons": [
       "eed3f484-dbed-4ae8-84d1-35304f5bd39a"
      ]
     },
     {
      "code": "4.7.1.3",
      "text": "Biotic factors",
      "lessons": [
       "8a1f3291-c329-413d-84d8-cf14f5935a7b"
      ]
     },
     {
      "code": "4.7.1.4",
      "text": "Adaptations",
      "lessons": [
       "a12eab65-560d-4cc3-a4a3-50e6a3e2546f"
      ]
     },
     {
      "code": "4.7.2.1",
      "text": "Levels of organisation",
      "lessons": [
       "eed3f484-dbed-4ae8-84d1-35304f5bd39a",
       "d011743b-581e-4b7f-9fa7-ca27f5ac8790"
      ]
     },
     {
      "code": "4.7.2.2",
      "text": "How materials are cycled",
      "lessons": [
       "dc8d1049-1f6b-40af-92e0-5c30eaeaf6d4",
       "15c89e8b-4c67-4e99-9a95-1d9f24d37aa7"
      ]
     },
     {
      "code": "4.7.3.1",
      "text": "Biodiversity",
      "lessons": [
       "8e0cd30e-1f5b-4162-a67d-ad3cd7d92068"
      ]
     },
     {
      "code": "4.7.3.2",
      "text": "Waste management",
      "lessons": [
       "d4b7c95d-46ae-46f6-8b25-74b3d2bd6e19"
      ]
     },
     {
      "code": "4.7.3.3",
      "text": "Land use",
      "lessons": [
       "e080bd8d-99c9-4b38-8fcd-1f043bac3b17"
      ]
     },
     {
      "code": "4.7.3.4",
      "text": "Deforestation",
      "lessons": [
       "7af5e1bc-09e9-46fe-87cc-aa7940944c16"
      ]
     },
     {
      "code": "4.7.3.5",
      "text": "Global warming",
      "lessons": [
       "a7c3931a-c6e6-4c82-bea3-741dc1e1121f"
      ]
     },
     {
      "code": "4.7.3.6",
      "text": "Maintaining biodiversity",
      "lessons": [
       "8e0cd30e-1f5b-4162-a67d-ad3cd7d92068"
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
       "009f5b01-7374-43ef-ac38-2628760fc4df"
      ]
     },
     {
      "code": "5.1.1.2",
      "text": "Mixtures",
      "lessons": [
       "fdae77ff-301e-47ab-bb98-7453460f0551",
       "0a902e79-5077-4712-bec5-3b5783f60ac7",
       "cb24b698-1fc9-445d-8280-cfbbbe0560f0"
      ]
     },
     {
      "code": "5.1.1.3",
      "text": "The development of the model of the atom",
      "lessons": [
       "54dd3b8b-85ab-4cd9-ba25-904cf9783830",
       "a57c59c4-ebc2-4e94-a75e-3d668f1894a7"
      ]
     },
     {
      "code": "5.1.1.4",
      "text": "Relative electrical charges of subatomic particles",
      "lessons": [
       "497f502e-bdbb-4fd9-b2ef-da126f71d10b"
      ]
     },
     {
      "code": "5.1.1.5",
      "text": "Size and mass of atoms",
      "lessons": [
       "497f502e-bdbb-4fd9-b2ef-da126f71d10b"
      ]
     },
     {
      "code": "5.1.1.6",
      "text": "Relative atomic mass",
      "lessons": [
       "50fc3100-e806-4baf-8a8d-0aab63b57dc8"
      ]
     },
     {
      "code": "5.1.1.7",
      "text": "Electronic structure",
      "lessons": [
       "44221de4-b93e-4e7f-a0f7-51897ee605b7"
      ]
     },
     {
      "code": "5.1.2.1",
      "text": "The periodic table",
      "lessons": [
       "44221de4-b93e-4e7f-a0f7-51897ee605b7"
      ]
     },
     {
      "code": "5.1.2.2",
      "text": "Development of the periodic table",
      "lessons": [
       "bec9dc1c-7e5c-4b10-a288-faac794018e0"
      ]
     },
     {
      "code": "5.1.2.3",
      "text": "Metals and non-metals",
      "lessons": [
       "827aa7f1-8d86-4e7f-99eb-6112697a2e54"
      ]
     },
     {
      "code": "5.1.2.4",
      "text": "Group 0",
      "lessons": [
       "69544758-4474-4aff-8822-433ec63ba776"
      ]
     },
     {
      "code": "5.1.2.5",
      "text": "Group 1",
      "lessons": [
       "bdc820d0-cb66-494d-8f09-6a7cde8c8372"
      ]
     },
     {
      "code": "5.1.2.6",
      "text": "Group 7",
      "lessons": [
       "69544758-4474-4aff-8822-433ec63ba776"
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
       "7c4247b5-0761-4a58-aa3b-d6a8444c53bd"
      ]
     },
     {
      "code": "5.2.1.2",
      "text": "Ionic bonding",
      "lessons": [
       "bd039757-0679-404b-81c9-0c8566c8b4f5"
      ]
     },
     {
      "code": "5.2.1.3",
      "text": "Ionic compounds",
      "lessons": [
       "bd039757-0679-404b-81c9-0c8566c8b4f5"
      ]
     },
     {
      "code": "5.2.1.4",
      "text": "Covalent bonding",
      "lessons": [
       "c242a3f0-04b4-4bb7-8ebc-075643d08023"
      ]
     },
     {
      "code": "5.2.1.5",
      "text": "Metallic bonding",
      "lessons": [
       "87f807a9-f899-4ed5-95ba-5a4b70d9b6b5"
      ]
     },
     {
      "code": "5.2.2.1",
      "text": "The three states of matter",
      "lessons": [
       "a3dea47b-b486-444a-ae2c-28de32f210d2"
      ]
     },
     {
      "code": "5.2.2.2",
      "text": "State symbols",
      "lessons": [
       "f3dc742d-f016-4de1-87e0-6a5065f0efa3"
      ]
     },
     {
      "code": "5.2.2.3",
      "text": "Properties of ionic compounds",
      "lessons": [
       "932d2e6c-f3d8-498e-93f0-d78c0953017b"
      ]
     },
     {
      "code": "5.2.2.4",
      "text": "Properties of small molecules",
      "lessons": [
       "932d2e6c-f3d8-498e-93f0-d78c0953017b"
      ]
     },
     {
      "code": "5.2.2.5",
      "text": "Polymers",
      "lessons": [
       "87f807a9-f899-4ed5-95ba-5a4b70d9b6b5"
      ]
     },
     {
      "code": "5.2.2.6",
      "text": "Giant covalent structures",
      "lessons": [
       "932d2e6c-f3d8-498e-93f0-d78c0953017b"
      ]
     },
     {
      "code": "5.2.2.7",
      "text": "Properties of metals and alloys",
      "lessons": [
       "932d2e6c-f3d8-498e-93f0-d78c0953017b"
      ]
     },
     {
      "code": "5.2.2.8",
      "text": "Metals as conductors",
      "lessons": [
       "932d2e6c-f3d8-498e-93f0-d78c0953017b"
      ]
     },
     {
      "code": "5.2.3.1",
      "text": "Diamond",
      "lessons": [
       "6339a7b4-e0a1-4127-9c7b-034c07d44843"
      ]
     },
     {
      "code": "5.2.3.2",
      "text": "Graphite",
      "lessons": [
       "6339a7b4-e0a1-4127-9c7b-034c07d44843"
      ]
     },
     {
      "code": "5.2.3.3",
      "text": "Graphene and fullerenes",
      "lessons": [
       "6339a7b4-e0a1-4127-9c7b-034c07d44843"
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
       "a44f1f04-528a-4732-ac5c-e7da82f253d1"
      ]
     },
     {
      "code": "5.3.1.2",
      "text": "Relative formula mass",
      "lessons": [
       "94ee44cf-a898-4743-9d1e-cd1d94f9253c"
      ]
     },
     {
      "code": "5.3.1.3",
      "text": "Mass changes when a reactant or product is a gas",
      "lessons": [
       "a4429ec1-aa56-4d6c-9cb5-3d5f3111e37f"
      ]
     },
     {
      "code": "5.3.1.4",
      "text": "Chemical measurements",
      "lessons": [
       "be84e169-ad2e-4710-9f3b-9b132b5ecfb7"
      ]
     },
     {
      "code": "5.3.2.1",
      "text": "Moles",
      "lessons": [
       "8387e62b-c8f5-402d-888e-7eba7bce85ed"
      ],
      "higher": true
     },
     {
      "code": "5.3.2.2",
      "text": "Amounts of substances in equations",
      "lessons": [
       "7567c889-37bf-4ccd-90d2-b2efd88af5cb"
      ],
      "higher": true
     },
     {
      "code": "5.3.2.3",
      "text": "Using moles to balance equations",
      "lessons": [
       "7567c889-37bf-4ccd-90d2-b2efd88af5cb"
      ],
      "higher": true
     },
     {
      "code": "5.3.2.4",
      "text": "Limiting reactants",
      "lessons": [
       "7567c889-37bf-4ccd-90d2-b2efd88af5cb"
      ],
      "higher": true
     },
     {
      "code": "5.3.2.5",
      "text": "Concentration of solutions",
      "lessons": [
       "14ae9c70-5cf9-4eab-b432-6bb704f73358"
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
       "095f6412-e49d-468d-b04e-80d35ab3aaf0"
      ]
     },
     {
      "code": "5.4.1.2",
      "text": "The reactivity series",
      "lessons": [
       "9317d292-2ba5-4f3f-856c-f80e526c4c59"
      ]
     },
     {
      "code": "5.4.1.3",
      "text": "Extraction of metals and reduction",
      "lessons": [
       "8fad13ad-5e72-4b56-a1cd-da095fd3f429"
      ]
     },
     {
      "code": "5.4.1.4",
      "text": "Oxidation and reduction in terms of electrons",
      "lessons": [
       "095f6412-e49d-468d-b04e-80d35ab3aaf0"
      ],
      "higher": true
     },
     {
      "code": "5.4.2.1",
      "text": "Reactions of acids with metals",
      "lessons": [
       "992615aa-15ab-44ee-8619-1415d51e9644"
      ]
     },
     {
      "code": "5.4.2.2",
      "text": "Neutralisation of acids and salt production",
      "lessons": [
       "b4e78f0b-beae-4b2c-86d2-032c7c982a5e",
       "3c7eb6e5-e10d-41ca-a8e6-f26c3ade96a6"
      ]
     },
     {
      "code": "5.4.2.3",
      "text": "Soluble salts",
      "lessons": [
       "3c7eb6e5-e10d-41ca-a8e6-f26c3ade96a6"
      ]
     },
     {
      "code": "5.4.2.4",
      "text": "The pH scale and neutralisation",
      "lessons": [
       "b89a9b93-44a8-4c66-a627-a671c09f4592"
      ]
     },
     {
      "code": "5.4.2.5",
      "text": "Strong and weak acids",
      "lessons": [
       "6ec64984-4301-4a86-820b-e2dee0599d4e"
      ],
      "higher": true
     },
     {
      "code": "5.4.3.1",
      "text": "The process of electrolysis",
      "lessons": [
       "e283e623-cb48-4596-8412-0cd6ed833b57"
      ]
     },
     {
      "code": "5.4.3.2",
      "text": "Electrolysis of molten ionic compounds",
      "lessons": [
       "e283e623-cb48-4596-8412-0cd6ed833b57"
      ]
     },
     {
      "code": "5.4.3.3",
      "text": "Using electrolysis to extract metals",
      "lessons": [
       "8fad13ad-5e72-4b56-a1cd-da095fd3f429"
      ]
     },
     {
      "code": "5.4.3.4",
      "text": "Electrolysis of aqueous solutions",
      "lessons": [
       "9c672c0e-ac18-45bd-aad2-b0be3687fbfb"
      ]
     },
     {
      "code": "5.4.3.5",
      "text": "Representation of reactions at electrodes as half equations",
      "lessons": [
       "9c672c0e-ac18-45bd-aad2-b0be3687fbfb"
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
       "38d978e4-4497-430c-9caa-9c45b1b3e418"
      ]
     },
     {
      "code": "5.5.1.2",
      "text": "Reaction profiles",
      "lessons": [
       "38d978e4-4497-430c-9caa-9c45b1b3e418"
      ]
     },
     {
      "code": "5.5.1.3",
      "text": "The energy change of reactions",
      "lessons": [
       "f7c5a938-d5a9-480e-897b-e7b83d794608"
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
       "23abcb24-04a6-4425-a406-158c814ca16b"
      ]
     },
     {
      "code": "5.6.1.2",
      "text": "Factors which affect the rates of chemical reactions",
      "lessons": [
       "23abcb24-04a6-4425-a406-158c814ca16b",
       "19847692-d548-484b-a6ef-83bfa7b6010f"
      ]
     },
     {
      "code": "5.6.1.3",
      "text": "Collision theory and activation energy",
      "lessons": [
       "19847692-d548-484b-a6ef-83bfa7b6010f"
      ]
     },
     {
      "code": "5.6.1.4",
      "text": "Catalysts",
      "lessons": [
       "da794f17-0ea7-4c44-a482-ae360531e485"
      ]
     },
     {
      "code": "5.6.2.1",
      "text": "Reversible reactions",
      "lessons": [
       "d9b4e749-8116-4a3f-8336-3e12abcd869b"
      ]
     },
     {
      "code": "5.6.2.2",
      "text": "Energy changes and reversible reactions",
      "lessons": [
       "d9b4e749-8116-4a3f-8336-3e12abcd869b"
      ]
     },
     {
      "code": "5.6.2.3",
      "text": "Equilibrium",
      "lessons": [
       "d9b4e749-8116-4a3f-8336-3e12abcd869b"
      ]
     },
     {
      "code": "5.6.2.4",
      "text": "The effect of changing conditions on equilibrium",
      "lessons": [
       "1d194a89-1772-45b9-bf53-d669f5b16c32"
      ],
      "higher": true
     },
     {
      "code": "5.6.2.5",
      "text": "The effect of changing concentration",
      "lessons": [
       "1d194a89-1772-45b9-bf53-d669f5b16c32"
      ],
      "higher": true
     },
     {
      "code": "5.6.2.6",
      "text": "The effect of temperature changes on equilibrium",
      "lessons": [
       "1d194a89-1772-45b9-bf53-d669f5b16c32"
      ],
      "higher": true
     },
     {
      "code": "5.6.2.7",
      "text": "The effect of pressure changes on equilibrium",
      "lessons": [
       "1d194a89-1772-45b9-bf53-d669f5b16c32"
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
       "7dae0cd0-250f-4b92-a6fa-e293b7f6469a"
      ]
     },
     {
      "code": "5.7.1.2",
      "text": "Fractional distillation and petrochemicals",
      "lessons": [
       "7dae0cd0-250f-4b92-a6fa-e293b7f6469a"
      ]
     },
     {
      "code": "5.7.1.3",
      "text": "Properties of hydrocarbons",
      "lessons": [
       "cc59e3ac-109e-4768-a784-a376baa5ef98"
      ]
     },
     {
      "code": "5.7.1.4",
      "text": "Cracking and alkenes",
      "lessons": [
       "0a9a65ac-ccad-4160-b693-6218f96a59fd"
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
       "988024af-bc95-484d-82ac-ec39e3b14402"
      ]
     },
     {
      "code": "5.8.1.2",
      "text": "Formulations",
      "lessons": [
       "bcae9928-4797-44bc-aa8f-43eefdbae703"
      ]
     },
     {
      "code": "5.8.1.3",
      "text": "Chromatography",
      "lessons": [
       "cb24b698-1fc9-445d-8280-cfbbbe0560f0"
      ]
     },
     {
      "code": "5.8.2.1",
      "text": "Test for hydrogen",
      "lessons": [
       "afb2aaf1-cf91-4a07-984e-ec0ec2695cd4"
      ]
     },
     {
      "code": "5.8.2.2",
      "text": "Test for oxygen",
      "lessons": [
       "afb2aaf1-cf91-4a07-984e-ec0ec2695cd4"
      ]
     },
     {
      "code": "5.8.2.3",
      "text": "Test for carbon dioxide",
      "lessons": [
       "afb2aaf1-cf91-4a07-984e-ec0ec2695cd4"
      ]
     },
     {
      "code": "5.8.2.4",
      "text": "Test for chlorine",
      "lessons": [
       "afb2aaf1-cf91-4a07-984e-ec0ec2695cd4"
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
       "52193d4f-821d-4fbe-8796-412438703440"
      ]
     },
     {
      "code": "5.9.1.2",
      "text": "The Earth's early atmosphere",
      "lessons": [
       "52193d4f-821d-4fbe-8796-412438703440"
      ]
     },
     {
      "code": "5.9.1.3",
      "text": "How oxygen increased",
      "lessons": [
       "52193d4f-821d-4fbe-8796-412438703440"
      ]
     },
     {
      "code": "5.9.1.4",
      "text": "How carbon dioxide decreased",
      "lessons": [
       "52193d4f-821d-4fbe-8796-412438703440"
      ]
     },
     {
      "code": "5.9.2.1",
      "text": "Greenhouse gases",
      "lessons": [
       "79761ea8-db75-4bfc-962b-5c631f80f907"
      ]
     },
     {
      "code": "5.9.2.2",
      "text": "Human activities which contribute to an increase in greenhouse gases in the atmosphere",
      "lessons": [
       "79761ea8-db75-4bfc-962b-5c631f80f907"
      ]
     },
     {
      "code": "5.9.2.3",
      "text": "Global climate change",
      "lessons": [
       "9dcd267b-7303-48c7-a846-41c60d6b0920"
      ]
     },
     {
      "code": "5.9.2.4",
      "text": "The carbon footprint and its reduction",
      "lessons": [
       "fef00989-1914-421c-b6a2-89b42a5a09e3"
      ]
     },
     {
      "code": "5.9.3.1",
      "text": "Atmospheric pollutants from fuels",
      "lessons": [
       "0f358a62-5918-436c-b60c-449ead4d724d"
      ]
     },
     {
      "code": "5.9.3.2",
      "text": "Properties and effects of atmospheric pollutants",
      "lessons": [
       "0f358a62-5918-436c-b60c-449ead4d724d"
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
       "87efefd3-361f-4523-91f5-c3430f0e87f1"
      ]
     },
     {
      "code": "5.10.1.2",
      "text": "Potable water",
      "lessons": [
       "8a153bcf-bf35-4d7d-b216-36675a4283ae"
      ]
     },
     {
      "code": "5.10.1.3",
      "text": "Waste water treatment",
      "lessons": [
       "5bce8e8c-b76e-497f-b2eb-acc62cc5759f"
      ]
     },
     {
      "code": "5.10.1.4",
      "text": "Alternative methods of extracting metals",
      "lessons": [
       "0b44a812-aaa9-495a-b6e7-9249ca74d1e8"
      ],
      "higher": true
     },
     {
      "code": "5.10.2.1",
      "text": "Life cycle assessment",
      "lessons": [
       "3768645c-6a50-4088-9375-db79e412c685"
      ]
     },
     {
      "code": "5.10.2.2",
      "text": "Ways of reducing the use of resources",
      "lessons": [
       "3768645c-6a50-4088-9375-db79e412c685"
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
       "8d3b6dde-056d-4520-8e43-07eb5a1902f8"
      ]
     },
     {
      "code": "6.1.1.2",
      "text": "Changes in energy",
      "lessons": [
       "7d888750-cbe3-4698-a273-af66373fdb5d"
      ]
     },
     {
      "code": "6.1.1.3",
      "text": "Energy changes in systems",
      "lessons": [
       "8b7ff336-a308-4437-a0a0-45a0d1e426dc"
      ]
     },
     {
      "code": "6.1.1.4",
      "text": "Power",
      "lessons": [
       "62971d8f-46e4-42ac-be00-4279c6a25868"
      ]
     },
     {
      "code": "6.1.2.1",
      "text": "Energy transfers in a system",
      "lessons": [
       "7485da68-94e0-46d7-a44d-953a9e93047e",
       "c08fab75-0477-4414-af01-297c367e7752"
      ]
     },
     {
      "code": "6.1.2.2",
      "text": "Efficiency",
      "lessons": [
       "ce375178-5698-4316-a184-960314571c55"
      ]
     },
     {
      "code": "6.1.3",
      "text": "National and global energy resources",
      "lessons": [
       "f3784ffd-8e13-4cdf-8e96-b37fc3ba4733"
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
       "02c7f01c-9381-4fc4-97b8-fb93ab8ad107"
      ]
     },
     {
      "code": "6.2.1.2",
      "text": "Electrical charge and current",
      "lessons": [
       "7c0f9577-26d4-4e8e-a33b-3f813ae8121d"
      ]
     },
     {
      "code": "6.2.1.3",
      "text": "Current, resistance and potential difference",
      "lessons": [
       "a0e6126f-f4aa-4adb-83dd-158d597e6e9c"
      ]
     },
     {
      "code": "6.2.1.4",
      "text": "Resistors",
      "lessons": [
       "093d74e3-833c-4490-af05-9dc261e79c7d"
      ]
     },
     {
      "code": "6.2.2",
      "text": "Series and parallel circuits",
      "lessons": [
       "bfaf6ff0-c573-44d7-b77d-81c7e03ab11a",
       "b80eadcc-69e1-440e-b8ac-529883aa1da4"
      ]
     },
     {
      "code": "6.2.3.1",
      "text": "Direct and alternating potential difference",
      "lessons": [
       "11c0c0a1-2361-4c14-aea0-80b2181e14d7"
      ]
     },
     {
      "code": "6.2.3.2",
      "text": "Mains electricity",
      "lessons": [
       "11c0c0a1-2361-4c14-aea0-80b2181e14d7",
       "bb1bcd58-7a45-45b2-8b83-018dbf8313c7"
      ]
     },
     {
      "code": "6.2.4.1",
      "text": "Power",
      "lessons": [
       "5faa2ca5-3dc2-42e0-9140-b9b259c9b3a9"
      ]
     },
     {
      "code": "6.2.4.2",
      "text": "Energy transfers in everyday appliances",
      "lessons": [
       "5faa2ca5-3dc2-42e0-9140-b9b259c9b3a9"
      ]
     },
     {
      "code": "6.2.4.3",
      "text": "The National Grid",
      "lessons": [
       "7293d791-392e-4df9-b17d-9f442010ad89"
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
       "2de8a046-d4a3-4ba7-a307-cba42a41ad08",
       "cfea9def-36cc-4d66-9c9f-b576d50f38bc"
      ]
     },
     {
      "code": "6.3.1.2",
      "text": "Changes of state",
      "lessons": [
       "63d36b7c-beb4-43d9-809a-721b79e99884"
      ]
     },
     {
      "code": "6.3.2.1",
      "text": "Internal energy",
      "lessons": [
       "63d36b7c-beb4-43d9-809a-721b79e99884"
      ]
     },
     {
      "code": "6.3.2.2",
      "text": "Temperature changes in a system and specific heat capacity",
      "lessons": [
       "8b7ff336-a308-4437-a0a0-45a0d1e426dc"
      ]
     },
     {
      "code": "6.3.2.3",
      "text": "Changes of state and specific latent heat",
      "lessons": [
       "7297e9af-53ea-4a49-8978-0c0b4d0e68d2"
      ]
     },
     {
      "code": "6.3.3.1",
      "text": "Particle motion in gases",
      "lessons": [
       "9055bb95-b581-4423-a8c8-65686845c008"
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
       "a57c59c4-ebc2-4e94-a75e-3d668f1894a7",
       "1ffe51e8-4105-4d83-9d49-c05a9e86c370"
      ]
     },
     {
      "code": "6.4.1.2",
      "text": "Mass number, atomic number and isotopes",
      "lessons": [
       "a1f2d9d8-d568-4de1-8dde-5e8108c27def"
      ]
     },
     {
      "code": "6.4.1.3",
      "text": "The development of the model of the atom",
      "lessons": [
       "a57c59c4-ebc2-4e94-a75e-3d668f1894a7",
       "54dd3b8b-85ab-4cd9-ba25-904cf9783830"
      ]
     },
     {
      "code": "6.4.2.1",
      "text": "Radioactive decay and nuclear radiation",
      "lessons": [
       "8dec107e-463a-4d1c-9fab-dc1623a4d3fc"
      ]
     },
     {
      "code": "6.4.2.2",
      "text": "Nuclear equations",
      "lessons": [
       "7f91477e-05ca-48cd-ae81-ace74d1b0777"
      ]
     },
     {
      "code": "6.4.2.3",
      "text": "Half-lives and the random nature of radioactive decay",
      "lessons": [
       "9b9a7b72-11c7-4651-802c-406b75b81467"
      ]
     },
     {
      "code": "6.4.2.4",
      "text": "Radioactive contamination",
      "lessons": [
       "efdcc8e5-49b8-4b95-9e1e-2d6b9b7f7d70"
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
       "9e98dc89-36a4-4f9f-ba0d-43117d5f7b49"
      ]
     },
     {
      "code": "6.5.1.2",
      "text": "Contact and non-contact forces",
      "lessons": [
       "719a5688-35f9-4749-9b91-92454fb45976"
      ]
     },
     {
      "code": "6.5.1.3",
      "text": "Gravity",
      "lessons": [
       "15783de7-696a-4b0b-ae42-41a134dfc919"
      ]
     },
     {
      "code": "6.5.1.4",
      "text": "Resultant forces",
      "lessons": [
       "719a5688-35f9-4749-9b91-92454fb45976"
      ]
     },
     {
      "code": "6.5.2",
      "text": "Work done and energy transfer",
      "lessons": [
       "62971d8f-46e4-42ac-be00-4279c6a25868"
      ]
     },
     {
      "code": "6.5.3",
      "text": "Forces and elasticity",
      "lessons": [
       "1924728d-ca1e-4240-8d55-8711fe02581e",
       "9bb1baaf-1002-46c5-b3e6-7908db734d6c"
      ]
     },
     {
      "code": "6.5.4.1.1",
      "text": "Distance and displacement",
      "lessons": [
       "9e98dc89-36a4-4f9f-ba0d-43117d5f7b49"
      ]
     },
     {
      "code": "6.5.4.1.2",
      "text": "Speed",
      "lessons": [
       "32cb1a0f-8454-49c4-b31f-ba26e2247df4",
       "9db98792-b453-49a8-8e01-faa050316215"
      ]
     },
     {
      "code": "6.5.4.1.3",
      "text": "Velocity",
      "lessons": [
       "9e98dc89-36a4-4f9f-ba0d-43117d5f7b49"
      ]
     },
     {
      "code": "6.5.4.1.4",
      "text": "The distance–time relationship",
      "lessons": [
       "164d6704-3af8-41ba-835d-c2d3d2a0641e"
      ]
     },
     {
      "code": "6.5.4.1.5",
      "text": "Acceleration",
      "lessons": [
       "1e94d038-8bf6-42c2-ac81-3d0b0f4e752e",
       "d1b17682-f099-4c1a-99a2-1f7e1073dc51"
      ]
     },
     {
      "code": "6.5.4.2.1",
      "text": "Newton's First Law",
      "lessons": [
       "0342e9f6-9731-4429-82bb-1a48faad6cb2"
      ]
     },
     {
      "code": "6.5.4.2.2",
      "text": "Newton's Second Law",
      "lessons": [
       "b53d15a2-6754-4edc-ade3-57561a5d4259"
      ]
     },
     {
      "code": "6.5.4.2.3",
      "text": "Newton's Third Law",
      "lessons": [
       "5e04e3dd-845e-4c91-aa2f-04a1e7069267"
      ]
     },
     {
      "code": "6.5.4.3.1",
      "text": "Stopping distance",
      "lessons": [
       "b09495a1-53ac-4abe-9821-ae379da404e2"
      ]
     },
     {
      "code": "6.5.4.3.2",
      "text": "Reaction time",
      "lessons": [
       "050a4a3e-6335-45d0-bdfb-e65eda1b161e"
      ]
     },
     {
      "code": "6.5.4.3.3",
      "text": "Factors affecting braking distance 1",
      "lessons": [
       "b09495a1-53ac-4abe-9821-ae379da404e2"
      ]
     },
     {
      "code": "6.5.4.3.4",
      "text": "Factors affecting braking distance 2",
      "lessons": [
       "b09495a1-53ac-4abe-9821-ae379da404e2"
      ]
     },
     {
      "code": "6.5.5.1",
      "text": "Momentum is a property of moving objects",
      "lessons": [
       "5a50ce83-2a15-4b83-8b27-8dbe5ef7e40c"
      ]
     },
     {
      "code": "6.5.5.2",
      "text": "Conservation of momentum",
      "lessons": [
       "5a50ce83-2a15-4b83-8b27-8dbe5ef7e40c"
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
       "c417537d-b0d4-4e44-8836-a5beef94518b"
      ]
     },
     {
      "code": "6.6.1.2",
      "text": "Properties of waves",
      "lessons": [
       "ddae05bd-e832-48f4-8240-568db7294bc5"
      ]
     },
     {
      "code": "6.6.2.1",
      "text": "Types of electromagnetic waves",
      "lessons": [
       "2d2cba68-efc0-4e46-952b-126e9772a196"
      ]
     },
     {
      "code": "6.6.2.2",
      "text": "Properties of electromagnetic waves 1",
      "lessons": [
       "c595a0d9-b76c-4416-bb08-dea4dec0ecaa"
      ]
     },
     {
      "code": "6.6.2.3",
      "text": "Properties of electromagnetic waves 2",
      "lessons": [
       "6a449a99-9038-4f4e-8038-f9b8efd14c32"
      ]
     },
     {
      "code": "6.6.2.4",
      "text": "Uses and applications of electromagnetic waves",
      "lessons": [
       "8bb61117-d01a-45ea-98a7-143a2b05eaac"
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
       "543a20d5-7d71-4a96-9ce9-fccfe267e506"
      ]
     },
     {
      "code": "6.7.1.2",
      "text": "Magnetic fields",
      "lessons": [
       "543a20d5-7d71-4a96-9ce9-fccfe267e506"
      ]
     },
     {
      "code": "6.7.2.1",
      "text": "Electromagnetism",
      "lessons": [
       "03c86ada-970b-4dcf-9e39-9da802016582"
      ]
     },
     {
      "code": "6.7.2.2",
      "text": "Fleming's left-hand rule",
      "lessons": [
       "e4556892-b973-4fbf-a5a4-784ef3a0a797"
      ],
      "higher": true
     },
     {
      "code": "6.7.2.3",
      "text": "Electric motors",
      "lessons": [
       "de8a368b-42fa-4973-8224-728c6bd076e5"
      ],
      "higher": true
     }
    ]
   }
  ]
 }
];
