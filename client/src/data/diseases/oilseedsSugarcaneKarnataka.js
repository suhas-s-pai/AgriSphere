const SAFETY_NOTE =
  'Follow CIBRC/state label dose strictly, wear PPE (gloves & mask), obey Pre-Harvest Interval (PHI), and avoid daytime bee-foraging sprays.';

export const oilseedsSugarcaneKarnataka = [
  // ================= GROUNDNUT DISEASES (6) =================
  {
    id: 'tikka-leaf-spot',
    name: 'Tikka Disease (Early & Late Leaf Spot)',
    scientificName: 'Passalora arachidicola (Early) & Nothopassalora personata (Late)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'cercospora-tikka',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Chitradurga, Ballari, Tumakuru, Gadag, Koppal, Dharwad & Raichur groundnut belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Circular dark brown to black spots ("Tikka") with bright yellow halos on upper leaf surfaces (Early Spot, ~15–20 DAS) or darker velvety black raised spots lacking wide yellow halos underneath (Late Spot, ~40+ DAS), leading to complete defoliation.',
    causes:
      'Conidia survive in volunteer groundnut plants and buried crop trash; spread by monsoon wind and rain splash.',
    favorableConditions:
      'Warm humid weather (25–30°C, >85% RH), heavy morning dew, and continuous groundnut cultivation.',
    earlyWarningSigns:
      'Small dark circular pinhead spots with bright yellow halo appearing on lowest leaves at 30–35 DAS.',
    prevention:
      'Rotate groundnut with bajra, jowar, or maize; grow resistant cultivars (e.g., GPBD-4 — UAS Dharwad benchmark!, GJG-22); deep-bury debris.',
    organicControl:
      'Treat seeds with Trichoderma viride (4 g/kg seed); spray 5% Neem Seed Kernel Extract (NSKE) or Trichoderma/Pseudomonas at 30 & 45 DAS.',
    managementPractices:
      'Intercrop Groundnut + Red Gram (4:1 or 7:1) to slow fungal spore spread across canopies.',
    chemicalControl: `When spots exceed 2–3 per leaflet at 35–45 DAS, spray CIBRC-approved Carbendazim + Mancozeb, Chlorothalonil 75% WP, or Hexaconazole / Tebuconazole per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Older-leaf yellowing without discrete dark circular velvet dots is Nitrogen/Sulphur stress rather than Tikka.',
    whenToSeekExpertAdvice:
      'Consult UAS Dharwad / KVK for GPBD-4 / Dh-256 resistant seed sourcing in endemic belts.',
    similarIssues: ['groundnut-rust', 'groundnut-stem-rot'],
  },
  {
    id: 'groundnut-rust',
    name: 'Groundnut Rust',
    scientificName: 'Puccinia arachidis',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'groundnut-rust',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kharif & Rabi groundnut across Karnataka (Chitradurga, Gadag, Dharwad, Kolar)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Orange-red to brick-brown raised powdery pustules primarily on the UNDERSIDE of leaflets; unlike Tikka leaf spot, rusted leaflets dry curled upward and remain clinging dead on the plant instead of shedding!',
    causes:
      'Airborne urediniospores travel long distances across continuous Kharif/Rabi/Summer groundnut belts.',
    favorableConditions:
      'Warm temperatures (22–28°C) with heavy dew or light drizzle; often appears alongside Late Tikka Leaf Spot.',
    earlyWarningSigns:
      'Tiny bright orange blisters bursting under lower leaves at 40–50 DAS.',
    prevention:
      'Grow rust-resistant varieties (GPBD-4, GPBD-5, Kadiri-9); keep a brief break between Rabi and Kharif crops.',
    organicControl:
      'Remove volunteer groundnut plants off-season; spray Wettable Sulphur 80% WP (below 30°C) on initial blisters.',
    managementPractices:
      'Intercrop with pigeonpea/sorghum and maintain clean field borders.',
    chemicalControl: `Triazoles control BOTH Rust and Late Tikka simultaneously! Spray Hexaconazole 5% EC, Tebuconazole, or Chlorothalonil per label & PHI. (Carbendazim alone does NOT control Rust!). ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Upper leaf speckles look pale yellow until flipping the leaf reveals dusty orange-red spore blisters.',
    whenToSeekExpertAdvice:
      'Seek KVK confirmation when combined Tikka + Rust strikes flowering/pegging stage.',
    similarIssues: ['tikka-leaf-spot', 'maize-common-rust'],
  },
  {
    id: 'groundnut-stem-rot',
    name: 'Groundnut Stem Rot ("Sclerotium Wilt")',
    scientificName: 'Athelia rolfsii (Sclerotium rolfsii)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut', 'Chilli', 'Tomato'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'sheath-blight',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Irrigated & Kharif black/red groundnut soils across Karnataka, Gujarat & AP',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Branches suddenly wilt and turn straw-brown; dense white fan-like feathery cottony fungus blankets the stem base near soil line, soon studded with tiny white-to-mustard-brown spherical sclerotia ("mustard seeds"), rotting pods underground.',
    causes:
      'Fungus survives indefinitely in upper topsoil as mustard-seed-like sclerotia, flaring when un-rotted plant trash is buried shallowly near collars.',
    favorableConditions:
      'Warm moist topsoil (28–35°C) alternating dry-wet cycles and deep earthing-up throwing raw trash against stems.',
    earlyWarningSigns:
      'White cottony mycelium + tiny round brown mustard-seed balls right at the collar soil surface.',
    prevention:
      'Deep summer ploughing buries sclerotia below 15 cm where they die; avoid throwing soil over lower stems during late weeding ("non-earthing").',
    organicControl:
      'Enrich 100 kg well-decomposed FYM + 100 kg Neem cake with 2 kg Trichoderma harzianum/acre and apply along rows at sowing and 35 DAS!',
    managementPractices:
      'Rotate with sorghum, bajra, or maize; pull and burn wilted plants cleanly before sclerotia drop.',
    chemicalControl: `Spot drench affected collar zones ONLY if caught early using Tebuconazole or Carboxin + Thiram seed treatment prior to sowing per KVK guidance. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Cannot be confused with drought or termite wilt once white silky fan mycelium and round brown "mustard seed" sclerotia are seen on the collar.',
    whenToSeekExpertAdvice:
      'Consult KVK for Trichoderma-enriched FYM soil protocol if stem rot causes >10% pod loss.',
    similarIssues: ['groundnut-collar-rot', 'groundnut-termites'],
  },
  {
    id: 'groundnut-collar-rot',
    name: 'Collar Rot / Aspergillus Seedling Blight',
    scientificName: 'Aspergillus niger',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'fusarium-blight',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Early Kharif & Summer sandy/red groundnut soils (Chitradurga, Tumakuru, Kolar)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Pre-emergence seed rotting in soil OR sudden seedling collapse 10–30 DAS showing shredded dark water-soaked rotting at the collar covered in dense black soot-like fungal spore powder.',
    causes:
      'Seed-borne and soil-borne fungus entering via damaged seed coats from rough mechanical shelling.',
    favorableConditions:
      'Hot topsoil (>32°C), dry moisture stress right after sowing, deep planting (>6 cm), and bruised/cracked kernels.',
    earlyWarningSigns:
      'Poor patchy plant emergence and seedlings toppling with jet-black fungal dust at the ground line.',
    prevention:
      'Shell pods gently ONLY 7–10 days before sowing; discard split/skinned kernels; sow shallow (4–5 cm) into moist soil.',
    organicControl:
      'Mandatory seed treatment with Trichoderma viride (4–10 g/kg kernel) and deep summer ploughing.',
    managementPractices:
      'Avoid sowing into hot dry soil without pre-sowing moisture.',
    chemicalControl: `Seed treatment BEFORE sowing with Tebuconazole 2% DS or Carboxin + Thiram or Mancozeb per label completely prevents early stand loss! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Jet-black powdery Aspergillus spores right at the stem base separate Collar Rot cleanly from Termites or drought.',
    whenToSeekExpertAdvice:
      'Seek KVK seed-testing guidance if emergence falls below 70%.',
    similarIssues: ['groundnut-stem-rot', 'groundnut-termites'],
  },
  {
    id: 'groundnut-bud-necrosis',
    name: 'Groundnut Bud Necrosis Disease (PBND)',
    scientificName: 'Groundnut bud necrosis orthotospovirus (GBNV)',
    type: 'Disease',
    categoryGroup: 'Viral / Phytoplasma Disease',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut', 'Tomato'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'leaf-curl-virus',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Raichur, Ballari, Chitradurga, Gadag & AP/Telangana ("dryland killer")',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Faint chlorotic rings/streaks on young leaflets turning into necrosis and sudden black death of the growing terminal bud ("bud necrosis"), stunting the entire bush into small yellow deformed leaves and tiny shrivelled seeds.',
    causes:
      'Tospovirus transmitted strictly by Thrips (Thrips palmi / Scirtothrips dorsalis); NOT seed-borne.',
    favorableConditions:
      'Low plant population gaps, hot dry spells attracting flying thrips, and delayed sowing.',
    earlyWarningSigns:
      'Chlorotic ring spots on young terminal leaves turning dark brown followed by withered black central buds.',
    prevention:
      'Maintain OPTIMUM thick plant stand (30×10 cm — gaps invite flying thrips to land!); intercrop 7:1 with Pearl Millet (Bajra) or Sorghum as barrier crop and sow early with monsoon onset.',
    organicControl:
      'Treat seeds with Imidacloprid 600 FS; install blue sticky traps; spray 5% NSKE at 15 & 30 DAS.',
    managementPractices:
      'Rogue early stunted infected plants before flowering ONLY if stand remains dense (otherwise leave intact so bare gaps don’t lure more thrips!).',
    chemicalControl: `Viruses have NO chemical cure! Early vector management using seed treatment + timely Neem or labeled Dimethoate/Imidacloprid against Thrips during the first 35 days prevents epidemic spread. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Calcium/Boron tip dieback lacks faint chlorotic ring patterns on leaflets and occurs uniformly in calcareous patches rather than scattered thrips-hit plants.',
    whenToSeekExpertAdvice:
      'Consult UAS Raichur / KVK for PBND-tolerant cultivars (e.g., R-2001-2, Kadiri-6/9) in endemic belts.',
    similarIssues: ['tomato-thrips', 'groundnut-peanut-mottle'],
  },
  {
    id: 'groundnut-peanut-mottle',
    name: 'Peanut Mottle Disease',
    scientificName: 'Peanut mottle virus (PeMoV)',
    type: 'Disease',
    categoryGroup: 'Viral / Phytoplasma Disease',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut', 'Soybean', 'Cowpea'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'rice-tungro',
    severity: 'Medium',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Scattered Kharif/Summer groundnut belts across Southern & Central India',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Irregular dark green mottled islands on pale-green young leaves, upward leaflet curling, slight stunting, and reduced pod size (typically milder than Bud Necrosis, without black bud death).',
    causes:
      'Seed-borne (up to 3–8%!) AND non-persistently transmitted plant-to-plant by Aphids (Aphis craccivora).',
    favorableConditions:
      'Planting farm-saved infected seed kernels alongside early aphid colonies.',
    earlyWarningSigns:
      'Dark-and-light green patchy leaf mottling on emerging seedlings within 2 weeks of germination.',
    prevention:
      'Use certified virus-free seed (discard small/mottled discolored kernels before sowing!); avoid planting near cowpea/soybean mottle sources.',
    organicControl:
      'Rogue out seed-infected mottled seedlings within 15–20 DAS; conserve ladybird beetles and spray Neem oil if aphids colonize terminals.',
    managementPractices:
      'Border cropping with 2 rows of bajra/maize slows winged aphid landing.',
    chemicalControl: `No chemical cures virus; suppress aphids only when sticky terminal colonies lack natural ladybird predators using labeled Imidacloprid/Dimethoate per PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Iron deficiency causes uniform pale-yellow leaves with dark green veins ("interveinal chlorosis"), whereas Peanut Mottle shows blotchy dark-green islands.',
    whenToSeekExpertAdvice:
      'Source fresh Foundation/Certified seed via KVK if seed-borne mottling exceeds 5% at emergence.',
    similarIssues: ['groundnut-bud-necrosis', 'groundnut-aphids'],
  },

  // ================= GROUNDNUT PESTS (6) =================
  {
    id: 'groundnut-red-hairy-caterpillar',
    name: 'Red Hairy Caterpillar (RHC — "Kutra")',
    scientificName: 'Amsacta albistriga / A. moorei',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut', 'Cowpea', 'Bajra (Pearl Millet)'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'hairy-caterpillar',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Chitradurga, Pavagada, Tumakuru, Kolar, Dharwad — major synchronous monsoon outbreak pest!',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Swarms of fast-moving orange/reddish-brown densely hairy caterpillars march across fields stripping leaves completely down to bare midribs and stems within days!',
    causes:
      'Pupae rest dormant in soil all summer and emerge synchronously AS MOTHS right after the FIRST heavy pre-monsoon/monsoon shower (40+ mm)!',
    favorableConditions:
      'Light red sandy soils in dryland belts, synchronous first monsoon showers in June–July, and lack of community light-trapping.',
    earlyWarningSigns:
      'Watch right after the FIRST good monsoon rain! White moths with black/orange spots gather around village streetlights — lay yellow egg clusters on cowpea/calotropis/groundnut leaves.',
    prevention:
      'Deep summer ploughing destroys soil pupae; set **Community Bonfires or Light Traps (1/acre)** on the very first 3 nights after monsoon showers to trap emerging female moths before egg laying!',
    organicControl:
      'Dig 30 cm deep vertical-walled trenches around field borders (dust with neem cake/barrier) to trap marching caterpillars; collect egg-laden leaves & plant Jatropha/Calotropis twigs as baits; spray Neem/Bacillus thuringiensis on TINY young larvae (grown hairy caterpillars resist sprays!).',
    managementPractices:
      'Grow 1 trap row of Cowpea every 5–6 groundnut rows to concentrate egg laying for easy manual removal.',
    chemicalControl: `Wait until big hairy caterpillars march and sprays fail! Target TINY 1st–2nd instar larvae early using Chlorpyrifos, Quinalphos, or Emamectin Benzoate per KVK/label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Complete overnight skeletonization/defoliation by armies of bright reddish-brown hairy caterpillars is unmistakable.',
    whenToSeekExpertAdvice:
      'Coordinate village-wide light-trapping immediately with KVK/Agriculture Dept right after first monsoon showers.',
    similarIssues: ['groundnut-tobacco-caterpillar', 'groundnut-leaf-miner'],
  },
  {
    id: 'groundnut-tobacco-caterpillar',
    name: 'Tobacco Caterpillar (Spodoptera)',
    scientificName: 'Spodoptera litura',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut', 'Chilli', 'Tomato', 'Soybean'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'tobacco-caterpillar',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Irrigated Summer & Kharif groundnut across Karnataka, AP & Gujarat',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Young green larvae skeletonize leaves into papery translucent windows in large clusters; older stout dark-brown caterpillars (with yellow dorsal stripe & black triangular spots) hide under soil clods by day and devour foliage, flowers, and tender pegs at night.',
    causes:
      'Female moths lay brownish fuzzy egg masses of 200–300 eggs on upper broad leaves and trap hosts.',
    favorableConditions:
      'Warm humid weather, dense irrigated foliage, and nearby castor/chilli/cabbage fields.',
    earlyWarningSigns:
      'Translucent skeletonized "white-mesh" leaves crowded with tiny black-headed green larvae + catches in Spodoptera pheromone traps.',
    prevention:
      'Plant Castor plants (10–15/acre) on bunds as a TRAP CROP — moths strongly prefer Castor leaves for egg laying, making mass destruction effortless!',
    organicControl:
      'Hand-collect and crush egg masses & skeletonized leaves from Castor/Groundnut weekly; install Spodoptera pheromone traps (5/acre) + bird perches; spray SlNPV (Spodoptera litura NPV) + 5% NSKE at dusk.',
    managementPractices:
      'Deep summer ploughing kills resting soil pupae.',
    chemicalControl: `Spray in LATE EVENING when older larvae come out to feed, using Emamectin Benzoate 5% SG, Chlorantraniliprole 18.5% SC, or Novaluron per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Leaf Miner (single tiny brown caterpillar inside folded leaflet), Spodoptera strips whole leaflets clean at night leaving large fat caterpillars hidden in soil cracks by day.',
    whenToSeekExpertAdvice:
      'Contact KVK if night-feeding larvae persist despite evening applications.',
    similarIssues: ['groundnut-red-hairy-caterpillar', 'chilli-fruit-borers'],
  },
  {
    id: 'groundnut-aphids',
    name: 'Groundnut Aphids (Cowpea Aphid)',
    scientificName: 'Aphis craccivora',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut', 'Cowpea', 'Green Gram'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'aphids',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Dry Kharif/Rabi spells in Chitradurga, Ballari, Gadag & Tumakuru',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Shiny jet-black aphids pack young terminal shoots, pegging flowers, and leaf undersides causing curled stunted leaves, sticky honeydew, black sooty mold, and transmission of Peanut Mottle / Rosette viruses.',
    causes:
      'Rapid clonal breeding on tender shoots when rain stops for 7–10 days.',
    favorableConditions:
      'Warm dry mid-season breaks in monsoon, dense lush canopies, and absence of rainfall wash.',
    earlyWarningSigns:
      'Shiny black clusters around tender growing buds + scurrying ants + hovering orange-spotted Ladybird Beetles.',
    prevention:
      'Intercrop with Pearl Millet (Bajra) or Sorghum; encourage natural ladybird & syrphid predators (Wait 4–5 days if >1 ladybird per 2 shoots — predators wipe aphids fast!).',
    organicControl:
      'Spray Neem oil (5 ml/L) or 5% NSKE or Lecanicillium lecanii only if predators are absent and shoots wilt.',
    managementPractices:
      'Avoid broad-spectrum spraying that wipes out beneficial ladybirds.',
    chemicalControl: `Only if >25–30% terminals are heavily black-crusted without predators, apply Imidacloprid 17.8% SL or Dimethoate per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Tiny shiny jet-black insects clustering thickly along green pegs and growing tips are unmistakable.',
    whenToSeekExpertAdvice:
      'Consult agronomist if viral leaf mottling spreads alongside aphids.',
    similarIssues: ['groundnut-peanut-mottle', 'wheat-aphids'],
  },
  {
    id: 'groundnut-leaf-miner',
    name: 'Groundnut Leaf Miner',
    scientificName: 'Aproaerema modicella',
    type: 'Pest',
    categoryGroup: 'Leaf-Mining Pest',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut', 'Soybean', 'Red Gram'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'leaf-miner',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Rainfed & Rabi/Summer Karnataka (Dharwad, Raichur, Chitradurga, Belagavi)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Tiny greenish-brown caterpillars first mine small blotchy blisters inside leaflets, then emerge to web/fold entire leaflets together feeding inside so whole fields look scorched brown as if burnt by fire!',
    causes:
      'Tiny grey moths with white forewing dots lay eggs under leaves across overlapping Kharif/Rabi/Summer crops.',
    favorableConditions:
      'Prolonged dry sunny spells during Kharif, high temperatures (30–35°C), and continuous soybean-groundnut rotation.',
    earlyWarningSigns:
      'Small brown blistered leaf mines at 25–35 DAS turning into webbed folded leaflets (>5 mines/plant).',
    prevention:
      'Rotate with non-legumes (maize/bajra); sow early; intercrop with Bajra or Cowpea (4:1).',
    organicControl:
      'Install light traps (1/acre) or pheromone traps; conserve parasitic Braconid wasps (naturally parasitize up to 40%!); spray 5% NSKE at initial small-mine stage.',
    managementPractices:
      'Supplemental irrigation during mid-season dry spells reduces moth fecundity.',
    chemicalControl: `Once >5 folded/mined leaflets per plant appear, apply translaminar CIBRC-approved Chlorantraniliprole, Emamectin Benzoate, or Quinalphos per label before leaves scorch brown. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Scorched brown appearance looks like severe drought/Potash fire, until unfolding webbed leaflets reveals tiny wriggling caterpillars or brown pupae inside.',
    whenToSeekExpertAdvice:
      'Consult KVK immediately if leaf miner fires hit before pod filling.',
    similarIssues: ['tomato-leaf-miner', 'groundnut-tobacco-caterpillar'],
  },
  {
    id: 'groundnut-termites',
    name: 'Groundnut Termites (Pod & Root Scarification)',
    scientificName: 'Odontotermes obesus / Microtermes spp.',
    type: 'Pest',
    categoryGroup: 'Soil / Root Pest',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut', 'Wheat', 'Sugarcane'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'termites',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Light red sandy soils of Chitradurga, Kolar, Tumakuru & Rajasthan',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Plants wilt suddenly and die cleanly ("dead plants"); additionally, termites scrape outer pod shells ("scarification") or bore neat holes into underground pods allowing Aspergillus aflatoxin mold to contaminate kernels!',
    causes:
      'Subterranean worker termites tunnel into dry root collars and developing pods during moisture deficits.',
    favorableConditions:
      'Light sandy/red soils, mid-to-late dry spells, raw un-rotted FYM, and delayed harvesting.',
    earlyWarningSigns:
      'Isolated dry wilted bushes with pale worker termites inside hollowed taproots.',
    prevention:
      'Apply ONLY thoroughly decomposed FYM; harvest timely without leaving mature pods sitting weeks in dry soil.',
    organicControl:
      'Apply Neem cake (100 kg/acre) or Metarhizium anisopliae in seed furrows; provide protective irrigation during dry pod maturity.',
    managementPractices:
      'Destroy visible surface termite mounds around field borders.',
    chemicalControl: `In chronic termite sandy soils, seed treatment with Imidacloprid / Chlorpyrifos or furrow drenching as advised by KVK prevents pod boring and aflatoxin risk. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Stem Rot (white feathery fan fungus + brown mustard sclerotia), Termite wilts show soil-filled hollowed roots and scraped pod shells.',
    whenToSeekExpertAdvice:
      'Consult KVK for safe pre-sowing soil/seed protection if scarified/bored pods exceed 10% at harvest.',
    similarIssues: ['groundnut-white-grubs', 'wheat-termites'],
  },
  {
    id: 'groundnut-white-grubs',
    name: 'Groundnut White Grubs ("Root Grubs")',
    scientificName: 'Holotrichia consanguinea / H. serrata',
    type: 'Pest',
    categoryGroup: 'Soil / Root Pest',
    crop: 'Groundnut',
    affectedCrops: ['Groundnut', 'Sugarcane', 'Maize'],
    cropImage: '/assets/crops/groundnut.jpg',
    specimenKey: 'white-grubs',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Belagavi, Dharwad, Haveri, Chitradurga, Gujarat & Rajasthan light-soil belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Large patches of plants yellow, wilt, and die progressively down a row; dead plants lift up effortlessly WITHOUT any lateral roots ("cleanly sheared taproot") because fat creamy-white C-shaped grubs chew underground roots and pods!',
    causes:
      'Adult May/June cockchafer beetles emerge right after first monsoon rains, feed and mate at dusk on Neem/Ber/Acacia trees along bunds, and lay eggs in loose soil.',
    favorableConditions:
      'Loose sandy/loamy soils near Neem/Ber host trees and raw cow-dung heaps.',
    earlyWarningSigns:
      'Swarms of brown May beetles buzzing around Neem/Ber trees at dusk right after first pre-monsoon rains!',
    prevention:
      'Shaking Neem/Acacia host branches at night right after first rains onto kerosene/soap water buckets OR community pheromone trapping (Anisole lures) slashes egg laying dramatically! Deep summer ploughing exposes grubs to birds.',
    organicControl:
      'Apply Metarhizium anisopliae or Heterorhabditis (EPNs) enriched with FYM along root rows during monsoon showers; rotate with paddy where irrigated.',
    managementPractices:
      'Remove un-decomposed FYM heaps beside field bunds.',
    chemicalControl: `Once fat C-shaped grubs reach 3rd instar deep underground, drenches struggle! Seed treatment (Imidacloprid / Clothianidin) at sowing OR early-instar furrow drenching with Chlorpyrifos / Fipronil + Imidacloprid during July rains per KVK advisory works best. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Rootless plants pulled straight from soil alongside fat fleshy white C-shaped grubs with brown heads leave zero doubt.',
    whenToSeekExpertAdvice:
      'Organize community Neem-tree beetle collection with KVK within 3 days of first monsoon rain.',
    similarIssues: ['sugarcane-white-grubs', 'groundnut-termites'],
  },

  // ================= SUGARCANE DISEASES (6) =================
  {
    id: 'sugarcane-red-rot',
    name: 'Red Rot of Sugarcane ("Cancer of Sugarcane")',
    scientificName: 'Colletotrichum falcatum',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'sugarcane-red-rot',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Belagavi, Bagalkot, Mandya, UP & Bihar sugarcane factory belts',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Third or fourth crown leaves yellow and dry along margins before entire shoots wither; splitting mature canes lengthwise reveals dull RED internal tissues interrupted by crisp **white horizontal cross-bands** and a sour alcoholic fermentation smell!',
    causes:
      'Fungus spreads primarily inside infected planting setts and floats down flood irrigation water from diseased clumps.',
    favorableConditions:
      'Monoculture ratooning of susceptible clones (e.g., old Co-0238 pockets), waterlogging, and uncertified sett transport.',
    earlyWarningSigns:
      'Yellowing/drying of middle crown spindle leaves during monsoon + sour smell and reddish cross-banded pith on splitting stalk.',
    prevention:
      'STRICTLY plant clean 3-tier nursery healthy seed cane or resistant clones (Co-86032, Co-0118, Co-15023); NEVER ratoon a field showing >5% Red Rot!',
    organicControl:
      'Aerated Steam / Moist Hot Air Treatment (MHAT 54°C for 2.5 hrs at factory seed nurseries); rogue whole stools cleanly and apply Trichoderma harzianum compost in planting furrows.',
    managementPractices:
      'Do NOT flow irrigation water from an infected plot into healthy cane plots; rotate badly infected fields with paddy or green-manure pulses.',
    chemicalControl: `Foliar sprays CANNOT cure Red Rot inside stalks! Dip cut 2-bud planting setts for 10–15 minutes in Carbendazim 50% WP or Thiophanate Methyl solution before planting. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Wilt turns pith dull brownish-hollow WITHOUT crisp horizontal white cross-bands or alcoholic odor; Top borer leaves dry dead-hearts with visible bore holes.',
    whenToSeekExpertAdvice:
      'Notify sugar factory cane officer & KVK immediately when white cross-banded red pith appears so seed replacement begins.',
    similarIssues: ['sugarcane-wilt', 'sugarcane-smut'],
  },
  {
    id: 'sugarcane-smut',
    name: 'Whip Smut of Sugarcane',
    scientificName: 'Sporisorium scitamineum',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'sugarcane-smut',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Belagavi, Bagalkot, Vijayapura, Mandya & Maharashtra ratoon cane belts',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Growing apex of infected shoots transforms into a long, curved, black whip-like structure (30–120 cm) initially encased in silvery membrane that bursts to scatter clouds of soot-black smut spores, paired with thin grassy stunted tillers.',
    causes:
      'Windborne smut spores infect dormant nodal buds of standing cane or planted setts; spreads rapidly through ratooning.',
    favorableConditions:
      'Hot dry weather (28–35°C), water stress, multiple consecutive ratoons, and susceptible varieties.',
    earlyWarningSigns:
      'Slender narrow grassy shoots carrying an emerging silvery-grey curved whip at the tip.',
    prevention:
      'Use healthy MHAT/hot-water treated nursery setts and grow tolerant clones; limit consecutive ratoons to 1–2 cycles.',
    organicControl:
      'Carefully slip a cloth/polythene bag OVER emerging black whips BEFORE they burst, cut below soil/clump, uproot the entire stool, and burn outside field! Avoid shaking whips while walking.',
    managementPractices:
      'Avoid using setts from any plot that showed smut whips.',
    chemicalControl: `Pre-planting sett dip in Propiconazole or Triadimefon / Carbendazim per sugar-institute protocol protects buds during germination. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Impossible to confuse with deficiency — long curved soot-black "whips" rising above the canopy are completely diagnostic.',
    whenToSeekExpertAdvice:
      'Consult sugar mill agronomy unit if >5% clumps show whips in 1st ratoon.',
    similarIssues: ['sugarcane-grassy-shoot', 'sugarcane-red-rot'],
  },
  {
    id: 'sugarcane-wilt',
    name: 'Sugarcane Wilt',
    scientificName: 'Fusarium sacchari (Cephalosporium sacchari)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'fusarium-blight',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Irrigated & drought-stressed cane belts across India including North Karnataka',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Crown leaves gradually turn dull yellow and dry up around 6–8 months ("near maturity"), stalks become lightweight and hollow; splitting shows muddy purple-red/brown diffuse pith discoloration WITHOUT white cross-bands and with boat-shaped hollow pith cavities.',
    causes:
      'Soil- and sett-borne fungus invades through root damage, nematodes, early drought, and stalk-borer holes.',
    favorableConditions:
      'Moisture stress followed by waterlogging, alkaline/saline soils, and heavy borer damage.',
    earlyWarningSigns:
      'Shrivelled lightweight standing canes with dull brownish pith cavities.',
    prevention:
      'Plant clean setts from disease-free nurseries; control stalk borers/white grubs; maintain steady drip irrigation and rotate out of cane every 3–4 years.',
    organicControl:
      'Apply 2–4 kg Trichoderma harzianum mixed with 100 kg press-mud/FYM per acre in furrows; dip setts in bio-agent.',
    managementPractices:
      'Crush wilt-affected standing fields early in factory schedule before total weight loss.',
    chemicalControl: `Sett treatment with Carbendazim + Boric acid (or Thiophanate Methyl) before planting helps curb sett-borne inoculum; field sprays are ineffective. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Differs from Red Rot by lacking crisp horizontal WHITE bands and sour alcoholic odor inside red pith, instead showing dry boat-shaped pith cavities.',
    whenToSeekExpertAdvice:
      'Report to mill cane department for priority harvesting & soil nematode check.',
    similarIssues: ['sugarcane-red-rot', 'sugarcane-internode-borer'],
  },
  {
    id: 'sugarcane-pokkah-boeng',
    name: 'Pokkah Boeng ("Tangled Top")',
    scientificName: 'Fusarium moniliforme (F. verticillioides / F. proliferatum)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'bakanae',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Belagavi, Mandya, Maharashtra & UP during warm monsoon onset (July–Sept)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Base of young emerging spindle leaves shows pale whitish-yellow chlorotic bands, crinkling, twisting ("tangled top"), reddish ladder-like knife-cut streaks on stalks, and occasionally top rotting if rain stagnates inside the spindle.',
    causes:
      'Airborne Fusarium spores wash down into the young tender central leaf spindle with early monsoon showers after dry heat.',
    favorableConditions:
      'Sudden warm monsoon rains following hot dry summer months (June–August) and excess nitrogen.',
    earlyWarningSigns:
      'Chlorotic wrinkled leaf bases on newly unfurling top spindle leaves in July.',
    prevention:
      'Avoid excessive urea top-dressing just before monsoon onset; select tolerant clones.',
    organicControl:
      'Note: Mild chlorotic Pokkah Boeng frequently recovers naturally once rains settle! Spray Trichoderma or Copper only if top-rot progression begins.',
    managementPractices:
      'Monitor weekly during July–August; avoid mistaking mild temporary leaf wrinkling for Red Rot.',
    chemicalControl: `ONLY in severe spreading knife-cut/top-rot cases (>5% stalks), spray Carbendazim 50% WP or Copper Oxychloride directed into upper spindle whorl per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Calcium/Boron lack twists tops too, but Pokkah Boeng shows whitish leaf-base blotches paired with characteristic red cross-hatched "knife-cut" stem lesions.',
    whenToSeekExpertAdvice:
      'Consult KVK if top rotting kills central growing points instead of growing out cleanly.',
    similarIssues: ['sugarcane-top-borer', 'sugarcane-red-rot'],
  },
  {
    id: 'sugarcane-grassy-shoot',
    name: 'Sugarcane Grassy Shoot Disease (GSD)',
    scientificName: 'Candidatus Phytoplasma sacchari',
    type: 'Disease',
    categoryGroup: 'Viral / Phytoplasma Disease',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'rice-tungro',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Mandya, Belagavi, Bagalkot & Maharashtra (especially ratoon crops)',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Clumps sprout dozens of thin, pale-yellow to pure-white narrow grassy tillers ("no millable canes formed"), giving the stool a dense stunted grass-clump appearance.',
    causes:
      'Phytoplasma survives in planting setts and ratoon clumps, spread plant-to-plant by Sap-Sucking Leafhoppers (Deltocephalus vulgaris) and cutting knives.',
    favorableConditions:
      'Using uncertified ratoon seed cane, multiple ratoons, and leafhopper presence.',
    earlyWarningSigns:
      'Clusters of thin albino/cream-white narrow grassy shoots emerging from germinating buds or ratoon stubble.',
    prevention:
      'Use certified tissue-culture or Aerated-Steam / Moist Hot Air (54°C) treated nursery seed cane! Sterilize cutting knives in Lysol/detergent between clumps in nurseries.',
    organicControl:
      'Rogue and burn entire grassy-shoot stools immediately upon spotting so leafhoppers cannot carry phytoplasma to healthy rows!',
    managementPractices:
      'Do NOT keep ratoon if GSD exceeds 10% stools.',
    chemicalControl: `Chemical sprays do NOT cure Phytoplasma inside cane! Thermal sett therapy + strict roguing + leafhopper vector control in seed nurseries only. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Iron chlorosis also turns young sugarcane leaves white/yellow, but Iron-deficient canes remain normal thickness and green up rapidly after Ferrous Sulphate spray, whereas GSD makes tiny crowded grassy tillers!',
    whenToSeekExpertAdvice:
      'Source clean tissue-culture / breeder seed through KVK or sugar mill R&D.',
    similarIssues: ['sugarcane-smut', 'sugarcane-red-rot'],
  },
  {
    id: 'sugarcane-red-stripe',
    name: 'Red Stripe / Top Rot of Sugarcane',
    scientificName: 'Acidovorax avenae subsp. avenae',
    type: 'Disease',
    categoryGroup: 'Bacterial Disease',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'bacterial-leaf-blight',
    severity: 'Medium',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Irrigated heavy-manured cane belts during humid summer/monsoon',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Long narrow dark-red longitudinal stripes (1–3 mm wide) running parallel along leaf blades (sometimes coalescing into broad reddish bands), and in humid weather causing foul-smelling watery rotting of the top spindle.',
    causes:
      'Bacterium splashes via rainstorms and enters leaf stomata and whorl crevices.',
    favorableConditions:
      'Warm humid weather (28–32°C), strong winds tearing leaves, and heavy nitrogen doses.',
    earlyWarningSigns:
      'Fine brick-red straight stripes on young leaves + sour rotting odor if top-rot phase initiates.',
    prevention:
      'Choose tolerant cultivars; avoid excess urea before monsoon rains and ensure proper field drainage.',
    organicControl:
      'Remove and burn top-rotted stalks cleanly before rains splash bacteria down rows.',
    managementPractices:
      'Balanced NPK with adequate Potash improves leaf resistance.',
    chemicalControl: `Most leaf-stripe cases outgrow naturally; if bacterial top rot threatens nursery crops, consult KVK on Copper Hydroxide bactericide use. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Phosphorus deficiency causes diffuse purplish-red tint along leaf margins, whereas Red Stripe draws crisp straight narrow brick-red lines along veins.',
    whenToSeekExpertAdvice:
      'Consult sugar mill pathologist if spindle top-rot spreads across young 4-month crops.',
    similarIssues: ['sugarcane-pokkah-boeng', 'sugarcane-red-rot'],
  },

  // ================= SUGARCANE PESTS (6) =================
  {
    id: 'sugarcane-early-shoot-borer',
    name: 'Early Shoot Borer (ESB)',
    scientificName: 'Chilo infuscatellus',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'stem-borer',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Mandya, Belagavi, Bagalkot, Ballari — severe in Feb–May dry hot planted cane!',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Central spindle leaf of young 1–3 month old shoots dries straw-white ("Dead Heart") and pulls out easily with a foul rotting smell and a tiny neat bore hole near ground level.',
    causes:
      'Straw-colored moths lay flat overlapping scale-like egg masses under lower leaves during hot pre-monsoon months.',
    favorableConditions:
      'High temperature (32–40°C), dry soil stress (late planting Feb–March), and lack of trash mulching.',
    earlyWarningSigns:
      'Dried central spindle leaves in 30–75 day old cane ("Dead Hearts") paired with >2–3 moths/pheromone trap.',
    prevention:
      'Plant early (Oct–Jan); **Trash Mulch (10 cm sugarcane dry trash between rows)** immediately after planting — lowers topsoil heat and cuts ESB up to 60%! Light earthing-up at 45 DAP covers lower entry sites.',
    organicControl:
      'Install ESB pheromone traps (5/acre); apply Granulosis Virus (Chilo infuscatellus GV) or release Trichogramma chilonis; pull out dead hearts below ground level with a curved knife to kill enclosed larvae!',
    managementPractices:
      'Frequent light irrigation during hot March–May months reduces ESB dramatically.',
    chemicalControl: `If Dead Hearts exceed 15% before tillering finishes, apply whorl/soil-root application of Chlorantraniliprole 0.4% GR / 18.5% SC or Fipronil granules per label + light irrigation. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Pokkah Boeng or Top Borer (shot-holes across leaves + reddish streak on midrib), ESB Dead Hearts pull out easily from below ground with a wet foul smell.',
    whenToSeekExpertAdvice:
      'Contact KVK if dry hot spring plantings suffer >20% dead hearts.',
    similarIssues: ['sugarcane-top-borer', 'sugarcane-internode-borer'],
  },
  {
    id: 'sugarcane-internode-borer',
    name: 'Sugarcane Internode Borer (INB)',
    scientificName: 'Chilo sacchariphagus indicus',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'stem-borer',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Mandya, Mysuru, Belagavi, Tamil Nadu & AP (post-monsoon cane formation stage)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Caterpillars bore into tender upper cane internodes from 4 months onwards, plugging exit holes with wet sawdust-like reddish frass, constricting/shortening internodes and letting Red Rot/Wilt fungi enter!',
    causes:
      'Moths lay eggs on upper leaves once cane internodes begin elongating (120+ DAP); larvae feed inside leaf sheaths before boring joints.',
    favorableConditions:
      'High humidity, lodged dense tangled cane, excess nitrogen, and waterlogging.',
    earlyWarningSigns:
      'Fresh wet sawdust-like frass sticking out of tiny holes on upper tender green internodes.',
    prevention:
      'Detrash dry lower leaves at 5th and 7th months (exposes larvae to predators & cuts sheltering!); tie canes ("propping") to prevent lodging.',
    organicControl:
      'Release **Trichogramma chilonis** egg cards (20,000/acre) every 10 days starting 4th month (6 releases — gold-standard ICAR/SBI biocontrol!) + INB pheromone traps (5/acre).',
    managementPractices:
      'Avoid excessive urea after 120 DAP; collect & destroy water-shoots at harvest.',
    chemicalControl: `In tall 6–9 month dense cane, spraying is hazardous and poorly reaches hidden sheaths! Rely primarily on detrashing + Trichogramma chilonis + pheromone traps; use Chlorantraniliprole ONLY early on accessible 4-month crops if severe. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Distinct bore holes packed with fresh wet frass cleanly separate INB from Wilt or Red Rot (though INB wounds often invite secondary Red Rot).',
    whenToSeekExpertAdvice:
      'Partner with your sugar factory bio-lab for continuous Trichogramma chilonis cards from 4th month onward.',
    similarIssues: ['sugarcane-early-shoot-borer', 'sugarcane-wilt'],
  },
  {
    id: 'sugarcane-top-borer',
    name: 'Sugarcane Top Shoot Borer',
    scientificName: 'Scirpophaga excerptalis',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'yellow-stem-borer',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Irrigated cane belts across UP, Bihar, Maharashtra & Karnataka',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Parallel rows of neat "shot-holes" across unfolded upper leaves paired with a reddish-brown tunnel inside the white leaf midrib, followed by central Dead Heart and a bushy "Bunchy Top" crown sprouting below the dead point.',
    causes:
      'Pure snow-white moths with a red/orange tail tuft lay white wool-covered egg masses underneath upper leaves.',
    favorableConditions:
      'High humidity, mild warm nights during grand growth (May–Sept), and continuous cropping.',
    earlyWarningSigns:
      'Silky white egg clusters under upper leaves + bright reddish-brown tunnel streak running down the leaf midrib!',
    prevention:
      'Select tolerant varieties and avoid late excess urea.',
    organicControl:
      'Collect and destroy silvery-white egg masses on upper leaves and cut off top-bored "bunchy tops" below the 2nd node during 3rd/4th brood; release Trichogramma japonicum & Isotima javensis parasitoids.',
    managementPractices:
      'Monitor moth broods via light/pheromone traps.',
    chemicalControl: `Wait until Bunchy Top appears and sprays fail! Apply targeted Chlorantraniliprole 18.5% SC soil/root drench or 0.4% GR at 3rd brood emergence (~June–July) ONLY if >5% incidence per ICAR-IISR advisory. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Bunchy top + parallel leaf shot-holes + midrib reddish tunnel clearly distinguish Top Borer from Pokkah Boeng and Early Shoot Borer.',
    whenToSeekExpertAdvice:
      'Check exact brood timing with local sugar mill entomologist before soil drenching.',
    similarIssues: ['sugarcane-early-shoot-borer', 'sugarcane-pokkah-boeng'],
  },
  {
    id: 'sugarcane-woolly-aphid',
    name: 'Sugarcane Woolly Aphid (SWA)',
    scientificName: 'Ceratovacuna lanigera',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'aphids',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Belagavi, Bagalkot, Mandya, Kolhapur & Sangli — famous Karnataka biocontrol success!',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Undersides of leaves turn coated in dense snow-white cottony woolly wax colonies sucking phloem sap, raining sticky honeydew onto lower leaves that turn jet-black with thick Sooty Mold ("blackened cane")!',
    causes:
      'Winged nymphs blow from border fields during humid monsoon; rapid crowding stops photosynthesis and crashes sugar recovery.',
    favorableConditions:
      'Humid cloudy weather (20–30°C), waterlogged dense un-detrashed crops, and indiscriminate pesticide spraying that kills predators.',
    earlyWarningSigns:
      'Look under lower/middle leaves in July–September for white cottony flakes + black sooty droplets on lower foliage.',
    prevention:
      'Leave wider spacing (4–5 ft paired rows), detrash old leaves, avoid excess nitrogen, and NEVER blanket-spray chemicals (spraying kills natural predators and sparks worst SWA explosions!).',
    organicControl:
      'GOLD-STANDARD BIOCONTROL: Release **Dipha aphidivora** (caterpillar predator — 1,000 cocoons/larvae per ha) or **Micromus igorotus** (brown lacewing)! Within 4–6 weeks, predators wipe out woolly colonies cleanly across entire villages!',
    managementPractices:
      'Harvest/cut out initial localized border clumps early if Dipha is not yet established.',
    chemicalControl: `Avoid blanket chemical spraying in tall cane! Spot-treat ONLY early localized border patches if Dipha/Micromus predators are absent using Neem oil or labeled Acephate/Thiamethoxam per KVK guidance, keeping refuge strips untouched for predators. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'White woolly colonies on underside + thick black sooty mold on top of lower leaves cannot be confused with any nutrient issue.',
    whenToSeekExpertAdvice:
      'Obtain Dipha aphidivora or Micromus igorotus predator cards directly from UAS Dharwad / Mandya ZARS / sugar factory bio-lab!',
    similarIssues: ['sugarcane-pyrilla', 'coconut-rugose-whitefly'],
  },
  {
    id: 'sugarcane-white-grubs',
    name: 'Sugarcane White Grubs',
    scientificName: 'Holotrichia serrata / Leucopholis lepidophora',
    type: 'Pest',
    categoryGroup: 'Soil / Root Pest',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane', 'Groundnut', 'Arecanut'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'white-grubs',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Belagavi, Bagalkot, Vijayapura, Mandya & Riverine sandy/alluvial cane belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Standing tall canes yellow suddenly during July–October, dry out completely, and lodge/pull clean out of soil with NO fibrous roots ("zero root hold"), showing fat white C-shaped grubs chewing root crowns and lower setts.',
    causes:
      'Cockchafer beetles feed on Neem/Acacia/Babul trees at night after first April–May showers and lay eggs in loose mulched cane soils.',
    favorableConditions:
      'Riverine sandy/light loams, un-rotated ratoon cane, raw FYM heaps, and nearby Neem/Babul host trees.',
    earlyWarningSigns:
      'Beetles swarming Neem/Acacia trees right after first April–June showers + sudden drying patches in 4–6 month cane.',
    prevention:
      'Organize dusk beetle-shaking campaigns on Neem/Acacia trees after first showers; flood irrigation for 24–48 hrs suffocates young grubs in heavy soils; rotate badly affected plots with puddled paddy!',
    organicControl:
      'Drench root rows along drip/furrows in June–July with **Metarhizium anisopliae** or **Heterorhabditis indica (EPN)** bio-formulations.',
    managementPractices:
      'Deep-plough out severely damaged ratoon fields right after harvest so birds pick exposed pupae/grubs.',
    chemicalControl: `Target young 1st-instar grubs in June–July via root-zone drenching with Fipronil + Imidacloprid or Chlorantraniliprole or Clothianidin per label — chemicals applied in Oct against huge 3rd-instar grubs largely fail! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Drought/Red Rot drying still leaves roots anchored solidly in soil, whereas White-Grub-killed canes topple effortlessly with sheared bare root stumps.',
    whenToSeekExpertAdvice:
      'Contact sugar factory / KVK for EPN (Heterorhabditis) / Metarhizium bio-drench supply right after first monsoon showers.',
    similarIssues: ['groundnut-white-grubs', 'sugarcane-wilt'],
  },
  {
    id: 'sugarcane-pyrilla',
    name: 'Sugarcane Leafhopper (Pyrilla)',
    scientificName: 'Pyrilla perpusilla',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Sugarcane',
    affectedCrops: ['Sugarcane', 'Maize', 'Jowar (Sorghum)'],
    cropImage: '/assets/crops/sugarcane.jpg',
    specimenKey: 'sugarcane-pyrilla',
    severity: 'High',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Northern/Central plains & irrigated Karnataka cane during warm humid July–Sept',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Straw-brown pointed-snout hoppers and white-tailed leaping nymphs suck undersides of leaves, turning foliage pale yellow, coating leaves in sticky honeydew and black sooty mold, and slashing sucrose juice Brix sharply.',
    causes:
      'Broad-spectrum spraying wipes out natural **Epiricania melanoleuca** parasitoids, allowing Pyrilla populations to explode.',
    favorableConditions:
      'Lush irrigated nitrogen-rich cane, humid weather following dry July–August breaks, and lodged crops.',
    earlyWarningSigns:
      'Clusters of white waxy cottony egg bands under lower leaves + jumping white-feathered nymphs.',
    prevention:
      'Avoid excess nitrogen and never spray broad-spectrum insecticides if **Epiricania melanoleuca** white cocoons are visible on leaves!',
    organicControl:
      'Redistribute leaves carrying **Epiricania melanoleuca** egg masses/cocoons (4,000–5,000 cocoons/ha) across infested fields — the most effective, zero-cost natural bio-agent in Indian sugarcane! Detrash old lower leaves.',
    managementPractices:
      'Encourage field drainage and propping to keep canopies open.',
    chemicalControl: `ONLY if Pyrilla >5–10/leaf AND Epiricania parasitoids are absent (<1 cocoon/leaf), spot-apply selective options per KVK advisory without harming nearby biocontrol blocks. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Leaping snouted hoppers, white twin-tailed nymphs, and sticky black sooty leaves clearly separate Pyrilla from nutrient yellowing.',
    whenToSeekExpertAdvice:
      'Check Epiricania cocoon count with mill field officer BEFORE deciding to spray!',
    similarIssues: ['sugarcane-woolly-aphid', 'rice-brown-planthopper'],
  },

  // ================= KARNATAKA PRIORITY CROPS: ARECANUT, COCONUT, PEPPER, COFFEE, BANANA =================
  {
    id: 'arecanut-koleroga',
    name: 'Arecanut Koleroga (Mahali / Fruit Rot)',
    scientificName: 'Phytophthora meadii (P. palmivora)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Arecanut',
    affectedCrops: ['Arecanut', 'Black Pepper', 'Coconut'],
    cropImage: '/assets/crops/arecanut.jpg',
    specimenKey: 'arecanut-koleroga',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Shivamogga, Chikkamagaluru, Uttara Kannada, Dakshina Kannada, Udupi, Sirsi — #1 Malnad monsoon crisis!',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Dark green water-soaked lesions appear near the calyx of young tender green nuts during heavy monsoon rains; white cottony mycelial mats coat rotting nuts which drop in carpets around palm bases ("Koleroga"), and untreated infection can climb up into the crown ("Bud Rot") killing the whole palm!',
    causes:
      'Water-mold oospores/sporangia survive on dropped mummified nuts & crown debris and splash violently upward during continuous Southwest monsoon downpours.',
    favorableConditions:
      'Heavy continuous Malnad/Coastal monsoon rain (2,000+ mm), 20–24°C cool air, >90% humidity, and zero sunlight breaks.',
    earlyWarningSigns:
      'Water-soaked dark green discoloration at nut calyx + first handful of dropped green nuts under palms in June.',
    prevention:
      'Sanitize crowns before monsoon (burn dead dried bunches & fallen nuts!); cover bunches in heavy rain pockets with **polythene / biodegradable bunch covers** ("Kotte") where climbers can apply.',
    organicControl:
      'Collect and burn ALL fallen Koleroga-rotted nuts; apply **1% Bordeaux Mixture** (freshly prepared Copper Sulphate + Quicklime checked with litmus/knife test!) + Rosin/Soap sticker thoroughly drenching bunches BEFORE monsoon (May-end) and repeat at 40–45 days during dry breaks!',
    managementPractices:
      'Dig deep inter-row drainage channels to carry away stagnant monsoon runoff and check Phytophthora inoculum buildup.',
    chemicalControl: `Prophylactic **1% Bordeaux Mixture** (1 kg CuSO4 + 1 kg Lime in 100 L water) remains the ICAR-CPCRI/UAHS Shivamogga gold standard! For high-pressure Bud Rot/crown protection or continuous rain breaks where Bordeaux washes off, alternate labeled Metalaxyl-M + Mancozeb or Potassium Phosphonate per KVK guidance. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Button shedding from Boron lack or summer drought drops small clean dried buttons without dark water-soaked rot or white cottony fungal growth.',
    whenToSeekExpertAdvice:
      'Contact CPCRI Regional Station Vittal / UAHS Shivamogga immediately if crown spear leaves turn yellow (Bud Rot stage!).',
    similarIssues: ['pepper-quick-wilt', 'arecanut-anabe-roga'],
  },
  {
    id: 'arecanut-yellow-leaf',
    name: 'Arecanut Yellow Leaf Disease (YLD)',
    scientificName: 'Phytoplasma / Complex (Drainage & Nutrient Stress Associated)',
    type: 'Disease',
    categoryGroup: 'Viral / Phytoplasma Disease',
    crop: 'Arecanut',
    affectedCrops: ['Arecanut'],
    cropImage: '/assets/crops/arecanut.jpg',
    specimenKey: 'rice-tungro',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Sringeri, Koppa, Thirthahalli, Mudigere, Dakshina Kannada & Kerala borders',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Distinct golden-yellowing starting strictly at the tips of outer middle-whorl leaflets moving inward along blades while midribs stay green initially; tips turn necrotic brown, crowns shrink ("pencil-point stem"), nuts turn small/blackish inside ("soft kernel"), and yields drop gradually over years.',
    causes:
      'Associated with Phytoplasma transmitted by plant hoppers (Proutista moesta), severely worsened by waterlogged acidic laterite soils lacking Magnesium, Boron, and organic carbon.',
    favorableConditions:
      'Poorly drained valleys, high water table, acidic nutrient-leached soils, and neglected orchards.',
    earlyWarningSigns:
      'Bright golden-yellow leaf-tip bands on middle-aged fronds right after monsoon rains ending (Oct–Dec).',
    prevention:
      'No single chemical cure exists — adopt integrated CPCRI garden rejuvenation! Provide deep 1 m drainage trenches in valleys and avoid planting new gardens from YLD-affected mother palms.',
    organicControl:
      'Apply 15–20 kg enriched organic compost/green leaf manure + 500 g Neem cake + Trichoderma per palm annually; grow cover crops in interspaces.',
    managementPractices:
      'Integrate multi-tier crops (banana, pepper, cocoa, nutmeg) to sustain farm income while gradually under-planting tolerant selections in severely declined gardens.',
    chemicalControl: `Antibiotics/sprays do NOT cure field YLD! Instead apply soil-test based **Lime/Dolomite** (for pH <5.5), balanced NPK + **500g Magnesium Sulphate + 50g Borax + Zinc Sulphate** per palm annually to keep palms productive! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Nitrogen/Magnesium lack ALSO yellows older arecanut fronds, so test soil pH/Mg/Zn first: pure nutritional yellowing greens up after MgSO4 + Dolomite + NPK, whereas YLD also turns nuts kernel-black and stunts crown.',
    whenToSeekExpertAdvice:
      'Consult CPCRI Vittal / UAHS Shivamogga for Yellow Leaf Disease management & tolerant seedling lines.',
    similarIssues: ['arecanut-anabe-roga', 'arecanut-koleroga'],
  },
  {
    id: 'arecanut-anabe-roga',
    name: 'Arecanut Anabe Roga (Foot Rot / Ganoderma Wilt)',
    scientificName: 'Ganoderma lucidum',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Arecanut',
    affectedCrops: ['Arecanut', 'Coconut'],
    cropImage: '/assets/crops/arecanut.jpg',
    specimenKey: 'sheath-blight',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Maidan & Semi-Malnad belts (Tumakuru, Chitradurga, Davanagere, Mysuru, Shivamogga)',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Lower older leaves droop, turn yellow, and hang down around the trunk leaving only a tiny upright central spindle ("umbrella drying"); brownish gummy bleeding oozes near the trunk base followed by hard shelf-like woody bracket mushrooms ("Anabe") fruiting at the collar!',
    causes:
      'Wood-rotting soil fungus spreads slowly root-to-root underground from dead rotting palm/forest tree stumps.',
    favorableConditions:
      'Neglected old dead stumps left rotting in gardens, flood basin-to-basin irrigation, and neglected drainage.',
    earlyWarningSigns:
      'Gummy brown bleeding cracks within 1 m of palm base + drooping skirt of dead lower fronds.',
    prevention:
      'Dig deep **1 m isolation trenches** (30 cm wide) cleanly around infected palms so roots cannot touch healthy neighboring palms! NEVER flow basin water from infected palms to healthy ones.',
    organicControl:
      'Apply **2 kg Neem cake + 100 g Trichoderma harzianum** per palm in circular trenches twice a year; remove and burn dead palms including ALL stump roots completely!',
    managementPractices:
      'Avoid planting new palms directly inside old Anabe-infected pits without burning out roots and resting soil 1–2 years.',
    chemicalControl: `Once wooden Ganoderma brackets appear, the palm cannot be saved — cut & burn roots cleanly! Protect adjacent healthy palms in the ring via **Hexaconazole / Tridemorph** root-zone soil drench or root-feeding strictly per UAHS/CPCRI protocol. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike YLD (no trunk bleeding or brackets) or drought drooping, Anabe Roga produces woody reddish-brown shiny shelf mushrooms ("Anabe") around the palm base.',
    whenToSeekExpertAdvice:
      'Alert UAHS/KVK immediately on first basal bleeding or bracket fungi to map isolation trenches.',
    similarIssues: ['arecanut-yellow-leaf', 'arecanut-koleroga'],
  },
  {
    id: 'coconut-rhinoceros-beetle',
    name: 'Coconut Rhinoceros Beetle ("Black Beetle")',
    scientificName: 'Oryctes rhinoceros',
    type: 'Pest',
    categoryGroup: 'Beetle / Weevil Pest',
    crop: 'Coconut',
    affectedCrops: ['Coconut', 'Arecanut'],
    cropImage: '/assets/crops/coconut.jpg',
    specimenKey: 'rhinoceros-beetle',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'All Karnataka coconut belts (Tumakuru, Hassan, Mandya, Chitradurga, Coastal districts)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Unopened central fronds emerge showing crisp **geometric triangular V-shaped cuts** chewed out cleanly along leaflets, paired with chewed fibrous frass pushed out of palm crown bores — often opening entry for deadly Red Palm Weevil and Bud Rot!',
    causes:
      'Large shiny black horned beetles breed in rotting cow-dung compost pits, decaying coconut logs, and sawdust heaps nearby.',
    favorableConditions:
      'Open uncovered farmyard manure heaps and decaying felled coconut trunks left unburned in gardens.',
    earlyWarningSigns:
      'Distinct V-cut fan-like fronds on young 2–8 year palms + fresh chewed fiber piles at top leaf axils.',
    prevention:
      'Eliminate breeding grounds! Treat all farmyard manure/compost pits every 3 months with **Metarhizium anisopliae (Green Muscardine Fungus)** so white grubs die inside manure!',
    organicControl:
      'Hook out adult beetles cleanly from crown bores using a barbed iron beetle hook; fill top 3 leaf axils with **Neem cake (250 g) + coarse dry sand (250 g)** before monsoon; hang Rhinoclure aggregation pheromone bucket traps (1/2 acres)!',
    managementPractices:
      'Release Oryctes rhinoceros nudivirus (OrNV)-infected beetles through CPCRI/KVK where severe.',
    chemicalControl: `Chemical sprays over tall coconut canopies are ineffective and hazardous! Where Neem+sand axil filling isn’t enough in young nurseries/gardens, place recommended Naphthalene balls (3–4 balls at leaf axil base covered with sand every 45 days) or labeled granular placement inside axils per CPCRI guide. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Boron deficiency twists young fronds crinkled ("little leaf"), whereas Rhinoceros Beetle cuts crisp straight geometric V-shapes through emerging leaflets.',
    whenToSeekExpertAdvice:
      'Contact CPCRI / Horticulture Dept for Metarhizium manure-pit inoculant and Rhinoclure traps.',
    similarIssues: ['coconut-red-palm-weevil', 'coconut-black-headed-caterpillar'],
  },
  {
    id: 'coconut-red-palm-weevil',
    name: 'Coconut Red Palm Weevil',
    scientificName: 'Rhynchophorus ferrugineus',
    type: 'Pest',
    categoryGroup: 'Beetle / Weevil Pest',
    crop: 'Coconut',
    affectedCrops: ['Coconut', 'Arecanut'],
    cropImage: '/assets/crops/coconut.jpg',
    specimenKey: 'red-palm-weevil',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Coastal & Southern Maidan Karnataka young 5–20 year coconut orchards',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Hidden killer inside palm trunks! Yellowing and sudden drooping/toppling of central crown shoot, tiny bore holes on trunks oozing thick dark-brown fermented fluid + chewed fiber, and audible **gnawing/crunching sound** when placing an ear against the trunk!',
    causes:
      'Reddish-brown snouted weevils lay eggs inside fresh stem cuts, pruning scars, or Rhinoceros Beetle wounds; fat legless grubs tunnel through growing soft cabbage heart.',
    favorableConditions:
      'Cutting green petioles close to trunk ("step cutting"), Rhinoceros beetle injury, and rotting dead palms left standing.',
    earlyWarningSigns:
      'Listen for larval chewing sounds inside young trunks + reddish-brown ooze holes + wilting central spear leaf.',
    prevention:
      'NEVER cut green leaf stalks closer than 1–1.2 m from trunk; paint all pruning wounds cleanly with tar/Bordeaux paste + insecticide; control Rhinoceros Beetle promptly.',
    organicControl:
      'Install Ferrugineol aggregation pheromone bucket traps with fermenting banana/coconut-petiole bait (1 trap/2 acres, placed away from young susceptible palms so weevils don’t land on nearby trunks!).',
    managementPractices:
      'Cut down and burn dead/heart-collapsed palms cleanly (never leave trunks lying around!).',
    chemicalControl: `Early-caught palms (before central cabbage heart dies!) can be saved via **Trunk Injection / Root Feeding**: drill a downward 45° hole above infested trunk zone, pour CIBRC-approved Imidacloprid 17.8% SL or Indoxacarb/Chlorpyrifos solution per CPCRI protocol, and plug hole tightly with cement/clay! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Gradual drought yellowing drops lowest oldest leaves first, whereas Red Palm Weevil collapses the CENTRAL green upright growing shoot first with trunk ooze holes.',
    whenToSeekExpertAdvice:
      'Ask local Horticulture Officer / KVK immediately for trunk-injection demonstration before crown collapses.',
    similarIssues: ['coconut-rhinoceros-beetle', 'arecanut-anabe-roga'],
  },
  {
    id: 'coconut-black-headed-caterpillar',
    name: 'Coconut Black-Headed Caterpillar',
    scientificName: 'Opisina arenosella',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Coconut',
    affectedCrops: ['Coconut'],
    cropImage: '/assets/crops/coconut.jpg',
    specimenKey: 'armyworms',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Tumakuru, Hassan, Mandya, Chitradurga, Ramanagara & Coastal Karnataka ("dry-season scorcher")',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Lower and middle fronds turn completely dry burnt grey-brown ("burnt orchard look") because caterpillars live inside silken fecal galleries along the underside of leaflets scraping away all green chlorophyll!',
    causes:
      'Outbreaks flare during hot dry summer months near coastal/tank canals where natural parasitoids are depleted.',
    favorableConditions:
      'Hot dry Dec–May summer months and absence of natural larval parasitoids.',
    earlyWarningSigns:
      'Silky brownish frass-covered tunnels glued underneath lowest green leaflets starting along orchard edges.',
    prevention:
      'Trim and burn heavily dried lowest 2–3 infested fronds during early outbreak (do NOT wait until whole crown scorches!).',
    organicControl:
      'PROVEN CPCRI / NBAIR BIOCONTROL: Release **Goniozus nephantidis** (bethylid wasp) and **Bracon brevicornis** larval parasitoid cards onto palm trunks (20 parasitoids/palm at 15-day intervals)! Never spray toxic pesticides that kill these wasps!',
    managementPractices:
      'Maintain steady summer basin/drip irrigation so palms recover lush green canopy rapidly after parasitoid suppression.',
    chemicalControl: `Avoid climbing sprays over tall coconut canopies! Only in extreme 5–8 year young outbreaks before biocontrol arrives, follow Horticulture Dept/CPCRI guidance (e.g., selective root feeding ONLY on non-bearing palms; NEVER root-feed palms whose tender nuts or copra will be harvested within 45–60 days!). ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Potash/drought leaf drying lacks underside silken tunnels packed with black-brown pellet frass and black-headed caterpillars.',
    whenToSeekExpertAdvice:
      'Obtain Goniozus nephantidis parasitoid cards directly from nearest Horticulture Bio-Control Lab / KVK!',
    similarIssues: ['coconut-rhinoceros-beetle', 'coconut-eriophyid-mite'],
  },
  {
    id: 'coconut-eriophyid-mite',
    name: 'Coconut Eriophyid Mite & Rugose Whitefly',
    scientificName: 'Aceria guerreronis / Aleurodicus rugioperculatus',
    type: 'Pest',
    categoryGroup: 'Mite Pest',
    crop: 'Coconut',
    affectedCrops: ['Coconut'],
    cropImage: '/assets/crops/coconut.jpg',
    specimenKey: 'broad-mites',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Statewide across Karnataka coconut tracts (Tumakuru, Hassan, Mandya, Coastal)',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Eriophyid Mite: Pale triangular yellow streaks under perianth (bracts) of young buttons turn into brown warty longitudinal cracks, oozing gum, and stunted deformed nuts. Rugose Whitefly: Spiralling white wax rings underneath leaflets coated in black sooty mold.',
    causes:
      'Microscopic worm-like mites shelter deep beneath tight nut bracts; spiralling whiteflies spread on wind currents.',
    favorableConditions:
      'Dry hot windy weather (mite), humid calm seasons (rugose whitefly), and Potash-starved palms.',
    earlyWarningSigns:
      'Triangular pale patches right beside young button caps (mite) or concentric white wax spirals underneath fronds (whitefly).',
    prevention:
      'Keep palms well-nourished with high Potash (1.2 kg K2O/palm/year!) + Boron + organic mulch + steady drip moisture — healthy palms resist mite scarring far better!',
    organicControl:
      'For Eriophyid Mite: Root-zone/crown-targeted **Azadirachtin (Neem) / Neem oil + Garlic emulsion** sprays aimed onto young 2–4 month button bunches! For Rugose Whitefly: Conserve **Encarsia guadeloupae** parasitoid (NEVER spray insecticides against Rugose Whitefly!) and jet plain water or starch solution to peel off black mold!',
    managementPractices:
      'Plant yellow sticky sheets lightly and conserve natural Encarsia wasps across farms.',
    chemicalControl: `Avoid toxic sprays on Rugose Whitefly completely (kills Encarsia!). For Eriophyid Mite on accessible bunches, neem-azadirachtin (1% at 5 ml/L) + Wettable Sulphur or CPCRI root/bunch schedule is safest. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Boron lack causes nut cracking/gumming too, but Eriophyid Mite scarring always begins as pale triangular wedges emerging cleanly from underneath the button cap.',
    whenToSeekExpertAdvice:
      'Consult CPCRI / Horticulture Dept for Encarsia wasp conservation or Neem bunch-spray scheduling.',
    similarIssues: ['coconut-black-headed-caterpillar', 'coconut-rhinoceros-beetle'],
  },
  {
    id: 'pepper-quick-wilt',
    name: 'Black Pepper Quick Wilt (Phytophthora Foot Rot)',
    scientificName: 'Phytophthora capsici',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Black Pepper',
    affectedCrops: ['Black Pepper', 'Arecanut'],
    cropImage: '/assets/crops/black-pepper.jpg',
    specimenKey: 'arecanut-koleroga',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kodagu, Chikkamagaluru, Hassan, Shivamogga, Uttara Kannada — devastating Malnad/Coorg vine killer!',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Water-soaked dark black blotches with fimbriate (feathery) borders appear on lower leaves and vines during monsoon rains, leading to rapid shedding of green leaves & berry spikes and sudden collar/root rotting that kills mature vines within days ("Quick Wilt")!',
    causes:
      'Water-mold zoospores splash from contaminated soil up onto trailing runner shoots during heavy SW monsoon rain.',
    favorableConditions:
      'Heavy continuous rain (22–28°C, >90% RH), stagnant drainage, dense shade, and runner vines trailing along bare wet soil.',
    earlyWarningSigns:
      'Dark black radiating water-soaked spots on bottom leaves within 1 meter of ground right after June monsoon starts.',
    prevention:
      'Tie trailing runner vines cleanly UP standards BEFORE monsoon so none touch splashing soil! Prune shade trees to let dappled sunlight dry foliage and dig deep drainage trenches.',
    organicControl:
      'Apply **Trichoderma harzianum + Neem cake** (50 g Trichoderma + 1 kg Neem cake per vine) in basins at pre-monsoon (May) and post-monsoon (Sept); spray **1% Bordeaux Mixture** + drench collar base with **Copper Oxychloride** / Bordeaux twice during monsoon!',
    managementPractices:
      'Do NOT dig basins deeply during wet monsoon (cuts feeder roots and lets Phytophthora enter immediately!). Grow grass mulch cover cleanly in interspaces.',
    chemicalControl: `Pre-monsoon + mid-monsoon **1% Bordeaux spray + Copper Oxychloride / Potassium Phosphonate (0.3%)** foliar + collar drench per IISR Kozhikode / UAHS Shivamogga schedule! Metalaxyl-M + Mancozeb is also labeled for severe nursery/field rescue observing PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Slow Decline causes gradual multi-year yellowing and leaf thinning without black wet leaf blotches, whereas Quick Wilt drops fresh green leaves and rots stem collars black within weeks.',
    whenToSeekExpertAdvice:
      'Consult IISR Appangala (Kodagu) / UAHS Mudigere immediately on first monsoon collar rot.',
    similarIssues: ['pepper-slow-decline', 'arecanut-koleroga'],
  },
  {
    id: 'pepper-pollu-disease',
    name: 'Black Pepper Pollu Disease (Anthracnose)',
    scientificName: 'Colletotrichum gloeosporioides (Fungal Pollu) vs. Longitarsus nigripennis (Pollu Beetle)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Black Pepper',
    affectedCrops: ['Black Pepper'],
    cropImage: '/assets/crops/black-pepper.jpg',
    specimenKey: 'anthracnose',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kodagu, Chikkamagaluru, Hassan & Uttara Kannada pepper-arecanut gardens',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Fungal Pollu: Irregular dark brownish-black angular spots on leaves and dark sunken browning of young spikes & berries that turn hollow, cracked, and drop prematurely. (Pollu Beetle makes neat tiny pinholes in hollow black berries with no sunken fungal rings).',
    causes:
      'Warm monsoon rains splash Colletotrichum spores from dead twigs onto emerging fruiting spikes.',
    favorableConditions:
      'Warm humid weather (25–30°C), dense shade, and continuous rain during berry development (July–Oct).',
    earlyWarningSigns:
      'Dark necrotic browning along pepper spike stalks ("spike shedding") and cracked hollow brown berries.',
    prevention:
      'Prune dead dry twigs and regulate standard tree shade (~50% filtered light).',
    organicControl:
      'Spray **1% Bordeaux Mixture** cleanly covering berry spikes in June and August (also protects against Quick Wilt!) and Neem/Pongamia oil if Pollu Beetle feeding holes accompany berries.',
    managementPractices:
      'Separate fungal Pollu (cross-cracks + sunken necrosis on berries) from Pollu Beetle (clean tiny round exit hole + grub inside berry) before spraying!',
    chemicalControl: `1% Bordeaux spray covers both Quick Wilt and Fungal Pollu simultaneously! If severe spike shedding persists despite Bordeaux, spray Carbendazim + Mancozeb per IISR/PHI guidance. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Pollination failure/drought drops clean small berries evenly, whereas Fungal Pollu shows dark necrotic spike discoloration and sunken berry cracks.',
    whenToSeekExpertAdvice:
      'Check hollow berries with KVK/IISR Appangala to confirm Fungal vs. Beetle Pollu.',
    similarIssues: ['pepper-quick-wilt', 'chilli-anthracnose'],
  },
  {
    id: 'pepper-slow-decline',
    name: 'Black Pepper Slow Decline (Slow Wilt)',
    scientificName: 'Radopholus similis + Meloidogyne incognita (Nematodes) + Fusarium',
    type: 'Disease',
    categoryGroup: 'Nematode / Wilt Complex',
    crop: 'Black Pepper',
    affectedCrops: ['Black Pepper', 'Banana', 'Arecanut'],
    cropImage: '/assets/crops/black-pepper.jpg',
    specimenKey: 'fusarium-blight',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kodagu, Chikkamagaluru, Hassan & old pepper-areca gardens across Karnataka',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Gradual yellowing ("pale foliar decline"), shedding of older leaves, stunted spikes, and dieback of branches over 2–4 years as burrowing/root-knot nematodes rot and knot away fine white feeder roots underground.',
    causes:
      'Plant-parasitic nematodes (burrowing & root-knot) destroy feeder roots, allowing secondary Fusarium & Pythium fungi to decay the root system.',
    favorableConditions:
      'Planting nematode-infected rooted cuttings, sandy soils, and intercropping susceptible old banana without soil care.',
    earlyWarningSigns:
      'Dig lightly at 15 cm around vine base — healthy feeder roots look creamy white, whereas Slow Decline shows black rotting roots and beaded root-knot galls!',
    prevention:
      'Always use nematode-free cuttings raised in solarized potting mix fortified with Trichoderma + Pochonia chlamydosporia!',
    organicControl:
      'Apply **Neem cake (1 kg/vine) + Pochonia chlamydosporia / Paecilomyces lilacinus + Trichoderma harzianum** around root basins at pre-monsoon (May) and post-monsoon (Sept–Oct); mulching with green leaves helps feeder root regeneration.',
    managementPractices:
      'Uproot completely dead unproductive vines cleanly including old knotted roots before replanting.',
    chemicalControl: `Foliar fungicides do NOT cure Slow Decline! In severe early-stage nematode decline where bio-agents alone aren’t enough, apply IISR-recommended nematicide/fungicide soil protocol strictly honoring harvest waiting periods. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Looks identical above-ground to severe Nitrogen/Magnesium starvation! Always inspect feeder roots 15 cm underground for bead-like galls & black necrosis before buying extra fertilizers.',
    whenToSeekExpertAdvice:
      'Send root + soil sample to IISR Appangala / KVK for nematode count before replanting.',
    similarIssues: ['pepper-quick-wilt', 'banana-panama-wilt'],
  },
  {
    id: 'coffee-leaf-rust',
    name: 'Coffee Leaf Rust (CLR — "Hemeleia")',
    scientificName: 'Hemileia vastatrix',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Coffee',
    affectedCrops: ['Coffee'],
    cropImage: '/assets/crops/coffee.jpg',
    specimenKey: 'coffee-leaf-rust',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Chikkamagaluru, Kodagu, Hassan (Arabica estates — Karnataka produces ~70% of India’s coffee!)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Pale chlorotic spots on upper leaf surfaces correspond directly to bright **orange-yellow powdery rust spore pustules** on the UNDERSIDE of leaves, triggering catastrophic leaf defoliation ("bare stems") and severe crop loss the following year!',
    causes:
      'Windborne and rain-splashed rust urediniospores infect lower stomata of susceptible Arabica cultivars.',
    favorableConditions:
      'Warm humid temperatures (21–25°C), monsoon rains (June–Nov), heavy crop load stress, and insufficient shade.',
    earlyWarningSigns:
      'Tiny translucent pale-yellow "oil spots" on Arabica leaves turning orange-dusty underneath right at June–July monsoon onset.',
    prevention:
      'Plant Coffee Board tolerant Arabica lines (e.g., Chandragiri, Sln.9, Sln.5B, Cauvery/Catimor lines) or Robusta where suited; maintain balanced 2-tier filtered shade and post-harvest pruning.',
    organicControl:
      'Classic Coffee Board of India standard: **0.5% Neutral Bordeaux Mixture** (pH 7.0 checked carefully!) pre-monsoon (May) and post-monsoon (Sept–Oct) thoroughly coating leaf UNDERSIDES!',
    managementPractices:
      'Avoid nitrogen-only excesses without adequate Potash and zinc/boron; handle pruning cleanly.',
    chemicalControl: `In heavy rust pressure on susceptible Arabica during mid/late monsoon breaks, alternate **0.5% Bordeaux Mixture** with systemic CIBRC/Coffee-Board-approved **Hexaconazole 5% EC, Propiconazole, or Azoxystrobin + Epoxiconazole** per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Flip yellow spotted leaves over: bright dusty orange powder wiping onto fingers confirms Leaf Rust instantly.',
    whenToSeekExpertAdvice:
      'Consult Central Coffee Research Institute (CCRI Balehonnur / Coffee Board Extension) for current CLR race advisories.',
    similarIssues: ['wheat-rust', 'coffee-berry-borer'],
  },
  {
    id: 'coffee-berry-borer',
    name: 'Coffee Berry Borer (CBB)',
    scientificName: 'Hypothenemus hampei',
    type: 'Pest',
    categoryGroup: 'Beetle / Weevil Pest',
    crop: 'Coffee',
    affectedCrops: ['Coffee'],
    cropImage: '/assets/crops/coffee.jpg',
    specimenKey: 'coffee-berry-borer',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kodagu, Wayanad-border, Chikkamagaluru & Hassan Arabica/Robusta estates',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Minute jet-black beetles (size of a pinhead, ~1.5 mm) drill a neat circular pinhole **strictly at the navel/blossom tip** of green and ripening coffee berries, hollowing out beans inside and dropping prematurely!',
    causes:
      'Female beetles survive inside dry leftover fallen/gleaned berries ("black berries") during the off-season and emerge when new monsoon berries harden (>20% dry weight).',
    favorableConditions:
      'Unpicked dried leftover berries left on bushes/ground after harvest ("poor gleaning"), dense excessive shade, and >22°C warm humid estate pockets.',
    earlyWarningSigns:
      'Tiny pinpoint hole right at the berry navel tip surrounded by fine whitish-grey bore dust at 90–120 days after blossom.',
    prevention:
      'THE #1 PRACTICE (**Clean Picking & Gleaning**): Pick every single berry cleanly — NEVER leave dried black berries on bushes or fallen on estate floors! Maintain gunny bags/drying yards cleanly sealed and soak infested gleaned berries in boiling water (or sun-dry below 11% moisture!).',
    organicControl:
      'Hang **Broca Alcohol Traps** (1:1 Methanol:Ethanol attractant in red/white bottle traps @ 25/acre during post-harvest to early monsoon) + spray **Beauveria bassiana** bio-pesticide during humid berry formation.',
    managementPractices:
      'Regulate shade to optimal filtered levels and harvest timely.',
    chemicalControl: `Chemical sprays CANNOT easily kill beetles tucked deep inside hard berries and risk export residue violations! Rely strictly on clean gleaning, Broca alcohol traps, and Beauveria; consult Coffee Board ONLY if emergency threshold (>5% berries bored) requires approved intervention respecting strict PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Only CBB drills that exact clean pinpoint hole right through the berry navel apex!',
    whenToSeekExpertAdvice:
      'Obtain Broca trap lures and Beauveria strain kits via Coffee Board / CCRI Balehonnur.',
    similarIssues: ['coffee-white-stem-borer', 'coffee-leaf-rust'],
  },
  {
    id: 'coffee-white-stem-borer',
    name: 'Coffee White Stem Borer (WSB)',
    scientificName: 'Xylotrechus quadripes',
    type: 'Pest',
    categoryGroup: 'Beetle / Weevil Pest',
    crop: 'Coffee',
    affectedCrops: ['Coffee'],
    cropImage: '/assets/crops/coffee.jpg',
    specimenKey: 'coffee-white-stem-borer',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Chikkamagaluru, Hassan, Kodagu — #1 devastating Arabica trunk pest in Karnataka!',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Characteristic **raised spiral ridges** circling the lower woody Arabica main trunk and thick primaries ("ribbed bark"), paired with wilted yellow leaves and stems snapping easily to expose sawdust-packed tunnels made by cream-white grubs!',
    causes:
      'Black-and-white striped longhorn beetles emerge in TWO major flight seasons (**April–May** and **October–December**), seek open sunny warm trunks, and lay eggs in rough bark crevices.',
    favorableConditions:
      'Thin/broken overhead shade (beetles love bright warm sun-baked trunks!), neglected rough scaly bark, and leaving cut bored stems stacked inside the estate.',
    earlyWarningSigns:
      'Look closely around lower 1.2 m of Arabica trunks in Aug–Sept and Feb–March for **raised hard spiral ridges** beneath loose bark!',
    prevention:
      'Maintain **optimal two-tier overhead shade** (Silver oak + Dadap/Ficus — beetles avoid well-shaded cool trunks!). **Bark Scrubbing** (gently rubbing loose rough bark with coir/jute gloves BEFORE April & October flight windows removes egg-laying crevices!).',
    organicControl:
      'Trace, uproot cleanly, and BURN every single WSB-ridging Arabica plant BEFORE flight season starts (never stack bored firewood inside estate — beetles emerge out of cut wood!); spray **10% Lime swab** onto scrubbed main trunks + hang WSB pheromone traps (monitoring flight peaks).',
    managementPractices:
      'Collar-prune only lightly affected single primaries cleanly.',
    chemicalControl: `Foliar sprays are USELESS against grubs inside hardwood trunks! Main trunk swabbing with Coffee Board recommended insecticide ONLY during peak April–May / Oct–Nov beetle flight windows alongside shade + bark scrubbing + uprooting. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Leaves turn yellow & wilt just like root rot, so run fingers up and down the lower trunk — raised hard spiral ridges under the bark are unmistakable.',
    whenToSeekExpertAdvice:
      'Follow CCRI/Coffee Board seasonal flight-peak alerts for Chikkamagaluru/Kodagu/Hassan.',
    similarIssues: ['coffee-berry-borer', 'coffee-leaf-rust'],
  },
  {
    id: 'banana-panama-wilt',
    name: 'Banana Panama Wilt (Fusarium Wilt / TR4)',
    scientificName: 'Fusarium oxysporum f. sp. cubense (Foc Race 1 & TR4)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Banana',
    affectedCrops: ['Banana'],
    cropImage: '/assets/crops/banana.jpg',
    specimenKey: 'banana-panama-wilt',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Mysuru, Chamarajanagar, Mandya, Hassan, Belagavi & Tamil Nadu borders (Nanjangud Rasabale / Yelakki!)',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Bright yellow discoloration begins at the margins of OLDEST lower leaves moving inward, leaves buckle cleanly at the petiole forming a dead hanging skirt around the pseudostem, **longitudinal splitting** appears near the stem base, and cutting the corm/pseudostem shows reddish-brown/purple-black rings!',
    causes:
      'Soil-borne chlamydospores survive 20+ years in soil; spread violently via infected suckers, contaminated boots/tractor tires, and flood irrigation water.',
    favorableConditions:
      'Planting infected suckers, poorly drained acidic soils, nematode injury, and flood irrigation.',
    earlyWarningSigns:
      'Oldest outer leaves yellowing brightly from margin inward + basal pseudostem bark cracking vertically.',
    prevention:
      'STRICTLY plant **certified virus- & wilt-free Tissue Culture (TC) plants**! Disinfect farm tools & footwear; avoid flood irrigation carrying water across plots.',
    organicControl:
      'Apply **Trichoderma viride / Bacillus subtilis (Bio-primed / ICAR-CSSRI Fusicont)** enriched FYM into planting pits; rotate badly Race-1/TR4 affected soils with flooded paddy for 1–2 seasons.',
    managementPractices:
      'Destroy infected mats in place cleanly (do NOT drag split corms across field!). Choose resistant Grand Naine for Race-1 belts (though TR4 threatens Cavendish too — maintain strict quarantine!).',
    chemicalControl: `NO chemical fungicide can cure Panama Wilt once established! Prevent via TC plants, bio-priming (ICAR-Fusicont), drainage, and strict farm biosecurity. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Potassium deficiency yellows oldest leaf tips too, but NEVER causes vertical pseudostem splitting or deep reddish-purple vascular rings inside the cut rhizome/stem.',
    whenToSeekExpertAdvice:
      'Alert IIHR / UHS Bagalkot / KVK immediately if Grand Naine (Cavendish) plants show Panama Wilt symptoms (possible TR4 quarantine race!).',
    similarIssues: ['banana-sigatoka', 'banana-bunchy-top'],
  },
  {
    id: 'banana-sigatoka',
    name: 'Banana Yellow & Black Sigatoka Leaf Spot',
    scientificName: 'Pseudocercospora musicola / P. fijiensis',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Banana',
    affectedCrops: ['Banana'],
    cropImage: '/assets/crops/banana.jpg',
    specimenKey: 'banana-sigatoka',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Coastal, Malnad & irrigated Grand Naine/Yelakki banana belts of Karnataka',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Tiny pale yellow streaks parallel to leaf veins turn into elongated rusty-brown to black necrotic blotches with bright yellow halos on older leaves, coalescing to dry entire leaves prematurely — starving filling bunches and causing uneven premature yellow ripening!',
    causes:
      'Windborne fungal ascospores and rain-splashed conidia explode during wet humid monsoon months.',
    favorableConditions:
      'Warm humid rainy weather (25–30°C, >90% RH), close crowded spacing, un-pruned side suckers, and poor drainage.',
    earlyWarningSigns:
      'Faint yellow-brown parallel streaks 5–10 mm long appearing on the 3rd–5th youngest open leaf.',
    prevention:
      'Follow strict de-suckering (leave only 1 follower!), maintain recommended spacing (1.8×1.8 m), clean drainage trenches, and balanced Potash.',
    organicControl:
      'De-leafing ("sanitation"): cleanly cut and remove ONLY heavily dried/spotted dead leaf parts every 15 days so spores can’t rain down; spray Pseudomonas fluorescens / horticultural mineral oil emulsion.',
    managementPractices:
      'Ensure clean airflow across rows and monitor the youngest 4 leaves (YLS) closely during monsoon.',
    chemicalControl: `Protect functional leaves during rainy months by alternating CIBRC-approved **Propiconazole 25% EC, Azoxystrobin, Carbendazim, or Mancozeb (+ non-ionic sticker/mineral oil)** per NRCB/IIHR advisory & PHI — NEVER repeat same triazole continuously! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Water stress/Potash scorches leaf margins uniformly, whereas Sigatoka always starts as discrete parallel rusty-brown oval eye-spots across the blade.',
    whenToSeekExpertAdvice:
      'Consult Horticulture Officer if <6 healthy green leaves remain at bunch shooting (leads to poor finger filling!).',
    similarIssues: ['banana-panama-wilt', 'banana-bunchy-top'],
  },
  {
    id: 'banana-bunchy-top',
    name: 'Banana Bunchy Top Virus (BBTV)',
    scientificName: 'Banana bunchy top virus (Babuvirus)',
    type: 'Disease',
    categoryGroup: 'Viral / Phytoplasma Disease',
    crop: 'Banana',
    affectedCrops: ['Banana'],
    cropImage: '/assets/crops/banana.jpg',
    specimenKey: 'leaf-curl-virus',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Hill banana, Virupakshi, Yelakki & kitchen-garden/commercial banana belts of South India',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Dark green broken "Morse-code" dashed streaks along leaf veins and petioles; newly emerging leaves stay narrow, upright, stiff, brittle, with pale yellow wavy margins bunched tightly at the crown ("rosette / bunchy top") and plants NEVER produce bunches!',
    causes:
      'Virus persists permanently in planting suckers and is transmitted strictly by the dark Banana Aphid (Pentalonia nigronervosa) hiding under leaf sheaths.',
    favorableConditions:
      'Planting uncertified farm suckers from old gardens and unchecked banana aphids.',
    earlyWarningSigns:
      'Hold young leaf blades against sky — crisp dark green "dot-dash Morse code" streaks beside the midrib!',
    prevention:
      'Plant ONLY **virus-indexed certified Tissue Culture plants** (NEVER transplant suckers from unverified old fields!).',
    organicControl:
      'Immediately uproot and chop up/destroy the ENTIRE infected mat including mother and side suckers as soon as Morse-code streaks appear!',
    managementPractices:
      'Control banana aphids hiding around stem bases BEFORE roguing/chopping infected plants so winged aphids don’t scatter onto healthy neighbors!',
    chemicalControl: `Viruses have NO cure! Spot-spray aphid vectors on infected mats first (Imidacloprid/Dimethoate or Neem soap) BEFORE uprooting and destroying the mat cleanly. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Zinc deficiency causes narrow small bunched leaves ("rosette") too, so hold leaves against sunlight: ONLY BBTV shows dark green "Morse-code dot-dash" streaks along veins.',
    whenToSeekExpertAdvice:
      'Alert local Horticulture Officer immediately so community-wide roguing saves neighboring orchards.',
    similarIssues: ['banana-panama-wilt', 'banana-sigatoka'],
  },
];
