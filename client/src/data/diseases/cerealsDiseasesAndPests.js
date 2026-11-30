const SAFETY_NOTE =
  'Follow CIBRC/state label dose strictly, wear protective mask & gloves, respect Pre-Harvest Interval (PHI), and avoid spraying during bee foraging hours.';

export const cerealsDiseasesAndPests = [
  // ================= RICE DISEASES (9) =================
  {
    id: 'rice-leaf-blast',
    name: 'Rice Blast (Leaf, Node & Neck Blast)',
    scientificName: 'Magnaporthe oryzae (Pyricularia oryzae)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'rice-blast',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Malnad, Coastal Karnataka, Cauvery & Tungabhadra basins',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Characteristic spindle- or diamond-shaped spots with greyish-white centers and reddish-brown margins on leaves; dark necrotic rotting at panicle neck ("neck blast") causing chaffy white earheads.',
    causes:
      'Airborne fungal conidia spread rapidly by wind and rain splash from infected crop residues, collateral grass weeds, and untreated seed.',
    favorableConditions:
      'High relative humidity (>90%), prolonged leaf wetness from morning dew, cloudy skies, night temperatures of 20–24°C, and excessive nitrogen fertilizer.',
    earlyWarningSigns:
      'Small water-soaked bluish-green flecks on lower nursery or tillering leaves during misty mornings.',
    prevention:
      'Use blast-tolerant varieties (e.g., Jaya, Sahbhagi, IET-13901); avoid excess split urea; keep field bunds clean of grass hosts.',
    organicControl:
      'Seed treatment with Pseudomonas fluorescens (10 g/kg seed) or Trichoderma viride; foliar spray of Pseudomonas bio-formulation at tillering.',
    managementPractices:
      'Apply nitrogen strictly in balanced splits as per Soil Health Card; maintain optimum plant spacing for airflow and avoid prolonged field drying.',
    chemicalControl: `Apply CIBRC-approved systemic fungicides such as Tricyclazole 75% WP or Isoprothiolane 40% EC or Azoxystrobin + Difenoconazole at early leaf blast or prophylactic booting stage per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Distinguish from Nitrogen/Potassium deficiency: N deficiency causes uniform pale-yellow older leaves without discrete grey-centered diamond spots; K deficiency causes continuous leaf-tip scorching.',
    whenToSeekExpertAdvice:
      'If neck blast exceeds 5% panicles at heading or leaf blast spreads rapidly across adjacent plots despite split-N correction, contact local KVK or UAS pathologist.',
    similarIssues: ['rice-brown-spot', 'rice-sheath-blight'],
  },
  {
    id: 'rice-bacterial-leaf-blight',
    name: 'Bacterial Leaf Blight (BLB)',
    scientificName: 'Xanthomonas oryzae pv. oryzae',
    type: 'Disease',
    categoryGroup: 'Bacterial Disease',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'bacterial-leaf-blight',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Tungabhadra, Cauvery Command & Krishna irrigated belts',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Water-soaked yellow-orange stripes starting at leaf tips and wavy margins, coalescing downward and drying straw-white; severe "Kresek" seedling wilting in young transplanted hills.',
    causes:
      'Bacterium enters through hydathodes and leaf wounds caused by wind friction or insects; spreads via irrigation water, rainstorms, and infected straw.',
    favorableConditions:
      'Warm temperatures (25–34°C), heavy monsoon storms/cyclonic winds, deep standing water, and excessive nitrogen.',
    earlyWarningSigns:
      'Milky or opaque bacterial ooze droplets visible on young leaf lesions early in humid mornings, drying into tiny yellow beads.',
    prevention:
      'Grow resistant varieties (e.g., Improved Samba Mahsuri / BPT-5204 BLB-resistant lines); avoid clipping seedling tips during transplanting.',
    organicControl:
      'Seed soak in Streptocycline + Copper or Pseudomonas fluorescens; drain excess standing water for 2–3 days and spray fresh cow-dung slurry (20 g/L decanted clear extract) as traditional ICAR-tested suppressant.',
    managementPractices:
      'Halt nitrogen top-dressing immediately on symptom appearance; block field-to-field flood irrigation flow from infected plots and apply extra Potash.',
    chemicalControl: `Fungal sprays do NOT control bacteria. Where recommended by KVK under severe outbreak, use labeled Copper Hydroxide 77% WP or Streptocycline + Copper Oxychloride strictly as advised; avoid antibiotic overuse to prevent resistance. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Potassium deficiency also causes marginal leaf tip drying, but BLB margins look wavy/water-soaked and show morning bacterial ooze in cut leaf-tip glass test.',
    whenToSeekExpertAdvice:
      'Seek immediate KVK advice if Kresek wilting kills >10% young hills or milky bacterial ooze appears across irrigated blocks.',
    similarIssues: ['rice-bacterial-leaf-streak', 'rice-tungro'],
  },
  {
    id: 'rice-brown-spot',
    name: 'Brown Spot of Rice',
    scientificName: 'Bipolaris oryzae (Helminthosporium oryzae)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'brown-spot',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Upland rainfed & coastal belts of Karnataka, Eastern & Southern India',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Numerous oval-to-circular sesame-seed-like dark brown spots with a distinct yellow halo across leaf blades, sheaths, and dark discolored glumes on grains.',
    causes:
      'Seed-borne and debris-borne fungus spread by airborne spores.',
    favorableConditions:
      'Poor, nutrient-deficient, leached or sandy soils low in Potassium/Silicon/Nitrogen, drought stress, and 25–30°C humid weather.',
    earlyWarningSigns:
      'Tiny pinhead-sized dark brown spots appearing on seedlings or older leaves in unfertilized patches.',
    prevention:
      'Correct underlying soil nutrient deficiencies via Soil Health Card; treat seeds before nursery sowing with Carbendazim or Trichoderma.',
    organicControl:
      'Seed treatment with Trichoderma viride / Pseudomonas fluorescens (10 g/kg seed); enrich nursery beds with well-decomposed compost or neem cake.',
    managementPractices:
      'Improve soil fertility with balanced NPK, Silicon/rice-husk ash, and supplemental irrigation during dry spells because Brown Spot is primarily a stress-indicator disease.',
    chemicalControl: `When severe foliar spotting exceeds 10% leaf area, spray CIBRC-approved Mancozeb 75% WP or Propiconazole 25% EC or Azoxystrobin + Tebuconazole per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Often co-occurs with Nitrogen/Potassium starvation or Zinc deficiency; unlike pure nutrient bronzing, Brown Spot lesions are discrete sesame-shaped oval brown spots with dark centers.',
    whenToSeekExpertAdvice:
      'Consult local agronomist for soil nutrient testing if Brown Spot recurs every season in the same field.',
    similarIssues: ['rice-blast', 'rice-bacterial-leaf-streak'],
  },
  {
    id: 'rice-sheath-blight',
    name: 'Rice Sheath Blight',
    scientificName: 'Rhizoctonia solani',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'sheath-blight',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Cauvery, Tungabhadra & Upper Krishna dense irrigated paddy belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Oval greenish-grey water-soaked lesions near the waterline on leaf sheaths that turn straw-colored with dark brown borders ("cobra-skin" mottling), climbing up to flag leaf.',
    causes:
      'Soil-borne sclerotia floating on irrigation water attach to stems at tillering and produce spreading fungal mycelium.',
    favorableConditions:
      'Dense planting, high humidity (>95%) inside canopy, high temperature (28–32°C), and heavy nitrogen application.',
    earlyWarningSigns:
      'Elliptical water-soaked blotches just above water level on outer leaf sheaths at maximum tillering, often with brown mustard-like sclerotia.',
    prevention:
      'Avoid overly dense transplanting; adopt wider row spacing (20×15 cm or SRI) and keep bunds free of grassy weeds.',
    organicControl:
      'Soil incorporation of Trichoderma viride enriched compost and spraying Pseudomonas fluorescens at boot stage.',
    managementPractices:
      'Drain standing water periodically (AWD), avoid excess urea, and apply Potassium to strengthen stem sheaths.',
    chemicalControl: `At >10% affected tillers, direct spray toward lower stem base using CIBRC-approved Validamycin 3% L, Hexaconazole 5% EC, or Azoxystrobin per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike lower-leaf natural senescence or Nitrogen deficiency, Sheath Blight displays crisp irregular brown-bordered "snakeskin" patches on green sheaths and tiny round brown sclerotia.',
    whenToSeekExpertAdvice:
      'Contact KVK immediately if lesions climb above the upper third leaf sheath near booting, as flag-leaf blight causes heavy grain chaffiness.',
    similarIssues: ['rice-sheath-rot', 'rice-blast'],
  },
  {
    id: 'rice-false-smut',
    name: 'False Smut of Rice',
    scientificName: 'Ustilaginoidea virens',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'false-smut',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Cauvery basin, Shivamogga, Mandya & coastal paddy belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Individual rice grains inside panicles transform into velvety orange-yellow spore balls that later turn olive-green or greenish-black, twice normal grain size.',
    causes:
      'Fungal ascospores/chlamydospores infect young flowers precisely at booting/flowering stage.',
    favorableConditions:
      'Rainy, cloudy weather and high humidity during flowering/anthesis alongside heavy late nitrogen.',
    earlyWarningSigns:
      'No foliar symptoms prior to heading — watch weather forecasts for humid rains during booting stage in historically affected fields.',
    prevention:
      'Use clean seed free of smut balls; avoid late nitrogen application after panicle initiation; clean bunds and plow deeply after harvest.',
    organicControl:
      'Rogue and destroy smutted panicles in polythene bags BEFORE dark green spores scatter across the field; treat seeds with Trichoderma.',
    managementPractices:
      'Schedule transplanting so flowering avoids peak heavy late-monsoon humidity where possible; manage irrigation without excess stagnant moisture at heading.',
    chemicalControl: `Curative spraying AFTER orange smut balls appear is ineffective! In endemic blocks, one prophylactic spray at booting/50% panicle emergence using Copper Hydroxide or Propiconazole 25% EC per label reduces infection. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Cannot be confused with nutrient deficiency because individual kernels physically swell into bright orange/olive powdery spore balls.',
    whenToSeekExpertAdvice:
      'Discard heavily smut-contaminated grains from human/livestock feed (ustiloxins) and consult KVK for varietal resistance options next season.',
    similarIssues: ['rice-sheath-rot', 'wheat-karnal-bunt'],
  },
  {
    id: 'rice-tungro',
    name: 'Rice Tungro Disease (RTD)',
    scientificName: 'Rice Tungro Bacilliform & Spherical Viruses (RTBV + RTSV)',
    type: 'Disease',
    categoryGroup: 'Viral / Phytoplasma Disease',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'rice-tungro',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Southern Transition & Coastal Karnataka, AP, TN irrigated double-crop rice',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Severe plant stunting, reduced tillering, and striking yellow-to-orange discoloration starting from leaf tips downward; delayed flowering with small sterile/discolored panicles.',
    causes:
      'Viral complex transmitted solely in a semi-persistent manner by Green Leafhopper (Nephotettix virescens). Not transmitted by seed or soil.',
    favorableConditions:
      'Overlapping asynchronous rice planting across neighboring farms, abundant ratoon stubbles, and surges in Green Leafhopper populations.',
    earlyWarningSigns:
      'Presence of wedge-shaped green leafhoppers in nurseries combined with isolated stunted yellow-orange young plants.',
    prevention:
      'Synchronize transplanting within a village cluster; plow under ratoon stubbles right after harvest; plant tungro-tolerant varieties (e.g., Vikramarya, Nidhi).',
    organicControl:
      'Cover nursery beds with nylon insect-proof net; immediately pull and bury early infected hills ("roguing"); set light traps for leafhoppers.',
    managementPractices:
      'Maintain a 3-week crop-free fallow break between consecutive rice crops and eliminate grassy weeds along bunds.',
    chemicalControl: `Viruses have NO chemical cure! Control vector Green Leafhoppers at >2 hoppers/hill using Neem oil/NSKE or labeled Imidacloprid / Thiamethoxam / Buprofezin in nurseries/early crop per KVK advisory. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Nitrogen or Iron/Zinc deficiency also causes leaf yellowing, but Tungro turns leaves distinctly bright yellow-orange from tip down in scattered stunted patches with Green Leafhoppers present.',
    whenToSeekExpertAdvice:
      'Alert village agricultural officer or KVK immediately when scattered orange stunted hills appear so vector control can be coordinated community-wide.',
    similarIssues: ['rice-green-leafhopper', 'rice-bacterial-leaf-blight'],
  },
  {
    id: 'rice-sheath-rot',
    name: 'Rice Sheath Rot',
    scientificName: 'Sarocladium oryzae',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'sheath-blight',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Malnad, Cauvery & Coastal Karnataka during late Kharif',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Oblong dark reddish-brown lesions on the uppermost flag-leaf sheath enclosing the emerging panicle, leaving panicles partially choked, unemerged, or filled with chaffy discolored grains.',
    causes:
      'Fungus enters mainly through feeding punctures made by panicle mites, stem borers, or mealybugs on the flag leaf sheath.',
    favorableConditions:
      'Cool humid nights (20–26°C), high planting density, excess nitrogen, and stem borer / sheath mite injury at booting.',
    earlyWarningSigns:
      'Reddish-brown necrotic blotches on the boot leaf sheath accompanied by powdery white fungal growth inside the sheath.',
    prevention:
      'Use clean healthy seed; avoid high plant density; manage stem borers and panicle mites early before booting.',
    organicControl:
      'Treat seeds with Pseudomonas fluorescens; foliar spray Neem Seed Kernel Extract (5%) or Pseudomonas at booting to suppress mites and fungi.',
    managementPractices:
      'Apply balanced Potash and Gypsum; avoid moisture stress at panicle emergence and plow infected stubbles after harvest.',
    chemicalControl: `Spray at booting/panicle emergence if symptoms initiate using Carbendazim 50% WP or Propiconazole 25% EC or Azoxystrobin per label, paired with acaricide only if panicle mite damage is confirmed. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Boron/water-stress incomplete emergence, Sheath Rot always shows dark reddish-brown rotten lesions with white mycelial powder inside the boot sheath.',
    whenToSeekExpertAdvice:
      'Consult KVK if >10% boot leaves show choked/rotting panicles to confirm whether panicle mites are driving secondary infection.',
    similarIssues: ['rice-sheath-blight', 'rice-yellow-stem-borer'],
  },
  {
    id: 'rice-bakanae',
    name: 'Bakanae ("Foolish Seedling") Disease',
    scientificName: 'Fusarium fujikuroi (Gibberella fujikuroi)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'bakanae',
    severity: 'High',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Basmati & fine-grain pockets across India including irrigated Karnataka',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Infected seedlings and tillers grow abnormally tall, lanky, and pale yellow-green ("foolish seedlings"), towering above healthy plants before drying up or producing white/pink fungal growth at lower nodes.',
    causes:
      'Seed-borne fungus produces gibberellic acid hormone inside the plant causing excessive stem elongation; spores spread via wind/water to contaminate seeds at flowering.',
    favorableConditions:
      'Warm temperatures (30–35°C) during nursery and early tillering, and saving seed from infected fields without treatment.',
    earlyWarningSigns:
      'Isolated pale, spindly, over-tall seedlings standing 1.5× higher than neighboring seedlings in the nursery or 2–3 weeks after transplanting.',
    prevention:
      'NEVER save seed from infected fields; use fresh certified seed and treat seeds strictly before nursery soaking.',
    organicControl:
      'Seed biopriming with Trichoderma harzianum / Pseudomonas fluorescens; pull and destroy abnormally tall seedlings carefully in the nursery BEFORE transplanting.',
    managementPractices:
      'Use salt-water flotation sorting to discard light infected seeds and avoid reusing paddy straw from bakanae plots.',
    chemicalControl: `Because Bakanae is primarily seed-borne, seed treatment (soaking/slurry) with Carbendazim 50% WP or Carboxin + Thiram before sowing is the single most effective step. Foliar sprays later rarely save infected plants. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Nitrogen toxicity makes whole patches dark green and lush, whereas Bakanae causes individual scattered plants to look pale thin-stemmed and abnormally tall with aerial roots at nodes.',
    whenToSeekExpertAdvice:
      'Contact seed certification agency or KVK if >5% hills show Bakanae despite seed treatment, as carbendazim-resistant strains may exist.',
    similarIssues: ['rice-yellow-stem-borer', 'rice-brown-spot'],
  },
  {
    id: 'rice-bacterial-leaf-streak',
    name: 'Bacterial Leaf Streak (BLS)',
    scientificName: 'Xanthomonas oryzae pv. oryzicola',
    type: 'Disease',
    categoryGroup: 'Bacterial Disease',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'bacterial-leaf-blight',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Coastal & irrigated Malnad valleys during warm rainy spells',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Narrow, dark green water-soaked interveinal streaks (never crossing leaf veins initially) that turn translucent orange-yellow with tiny crusty yellow bacterial exudate beads on the surface.',
    causes:
      'Bacterial ooze spreads rapidly between leaves via wind-driven rain splash, heavy dew, and mechanical abrasion.',
    favorableConditions:
      'High temperatures (28–34°C), frequent monsoon drizzles, strong winds, and high nitrogen canopy.',
    earlyWarningSigns:
      'Translucent pinpoint streaks visible when holding a paddy leaf against sunlight.',
    prevention:
      'Use clean certified seed, avoid excessive nitrogen fertilization, and do not work in fields while foliage is wet.',
    organicControl:
      'Drain excess water, apply balanced Potassium, and avoid excess urea; spray Pseudomonas fluorescens protectively.',
    managementPractices:
      'Unlike BLB, BLS rarely kills whole hills ("no Kresek") and plants frequently recover once sunny dry weather returns.',
    chemicalControl: `Avoid unnecessary antibiotic sprays; if severe outbreaks threaten flag leaves during continuous rains, consult KVK regarding approved Copper Hydroxide bactericides. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Iron/Zinc interveinal chlorosis (soft uniform striping without exudates), BLS streaks are sharply bounded by veins, translucent against light, and bear shiny dried bacterial beads.',
    whenToSeekExpertAdvice:
      'Seek expert differentiation from Bacterial Leaf Blight if lesions cross leaf margins or seedling wilting begins.',
    similarIssues: ['rice-bacterial-leaf-blight', 'rice-brown-spot'],
  },

  // ================= RICE PESTS (8) =================
  {
    id: 'rice-brown-planthopper',
    name: 'Brown Planthopper (BPH)',
    scientificName: 'Nilaparvata lugens',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'brown-planthopper',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Tungabhadra (Ballari/Koppal/Raichur) & Cauvery Command paddy belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Tiny brown hoppers cluster hidden at the stem base near water level sucking phloem sap; circular patches of paddy suddenly turn yellow, dry brown, and lodge ("Hopper Burn").',
    causes:
      'High-fecundity hoppers multiply rapidly inside thick canopies, especially when indiscriminate pyrethroid/organophosphate sprays wipe out natural wolf spiders and mirid bugs.',
    favorableConditions:
      'Continuous stagnant water, dense narrow spacing, excessive nitrogen, cloudy humid weather, and broad-spectrum early spraying ("pest resurgence").',
    earlyWarningSigns:
      'Count >10 hoppers per hill by gently tapping rice bases over a white plate/water; notice black sooty mold on lower stems.',
    prevention:
      'Leave 30 cm unplanted "alleyways" every 2 m (8–10 rows) for sunlight and airflow; adopt BPH-tolerant varieties and avoid early prophylactic sprays.',
    organicControl:
      'Drain field water cleanly for 3–4 days to break hopper microclimate! Conserve spiders & mirid bugs; spray Neem oil / Metarhizium anisopliae aimed strictly at stem base.',
    managementPractices:
      'Practice Alternate Wetting and Drying (AWD) irrigation and avoid excess nitrogen top-dressing after active tillering.',
    chemicalControl: `Do NOT use synthetic pyrethroids (cause severe resurgence!). Above threshold (10–15 hoppers/hill), direct nozzle strictly at plant BASE using CIBRC-approved Pymetrozine 50% WG, Dinotefuran 20% SG, or Buprofezin 25% SC per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Hopper burn looks like sudden circular drought patches even in flooded fields! Always part paddy stems at water level to check for swimming/hopping brown nymphs before blaming soil.',
    whenToSeekExpertAdvice:
      'Contact KVK immediately when circular hopper burn patches begin expanding so base-directed non-resurgent insecticides can be selected.',
    similarIssues: ['rice-white-backed-planthopper', 'rice-green-leafhopper'],
  },
  {
    id: 'rice-green-leafhopper',
    name: 'Green Leafhopper (GLH)',
    scientificName: 'Nephotettix virescens / N. nigropictus',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'green-leafhopper',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Irrigated rice zones of Southern & Coastal Karnataka, AP, TN',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Active wedge-shaped bright green hoppers (often with black wing tips) feeding on upper leaves, causing mild leaf tip yellowing and critically transmitting Rice Tungro Virus.',
    causes:
      'Migratory leafhoppers move from grassy bunds and infected ratoon fields into fresh paddy nurseries and newly transplanted crops.',
    favorableConditions:
      'Staggered planting dates, lush fertilized nurseries, and warm humid weather.',
    earlyWarningSigns:
      'Adults attracted to farm/village lights at dusk; >2 hoppers/hill in nursery or young crop in Tungro-endemic zones.',
    prevention:
      'Synchronize transplanting across adjacent plots; cover nurseries with 40-mesh insect net; clear bund grasses.',
    organicControl:
      'Install light traps (1/acre) or yellow sticky cards in nurseries; spray Neem Seed Kernel Extract (5% NSKE) and conserve predatory dragonflies & spiders.',
    managementPractices:
      'Rogue Tungro-symptomatic plants promptly and avoid excessive nitrogen top-dressing.',
    chemicalControl: `Only if population exceeds threshold (2 hoppers/hill in Tungro belts or 10/hill elsewhere), use labeled Imidacloprid, Thiamethoxam, or Buprofezin per advisory. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Mild tip yellowing mimics Nitrogen lack, but presence of darting green wedge-shaped leafhoppers and scattered Tungro stunting confirms pest damage.',
    whenToSeekExpertAdvice:
      'Alert KVK if high GLH numbers appear alongside orange leaf discoloration in young transplanted fields.',
    similarIssues: ['rice-tungro', 'rice-brown-planthopper'],
  },
  {
    id: 'rice-yellow-stem-borer',
    name: 'Yellow Stem Borer (YSB)',
    scientificName: 'Scirpophaga incertulas',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'yellow-stem-borer',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'All Karnataka irrigated & rainfed paddy zones (Mandya, Mysuru, Raichur, Shivamogga)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Central shoot dries up and pulls out easily ("Dead Heart") during vegetative stage; at panicle stage, entire emerging panicles turn dried empty white ("White Ear").',
    causes:
      'Straw-yellow female moths lay buff-colored hairy egg masses near leaf tips; hatched larvae bore inside hollow rice stems.',
    favorableConditions:
      'Continuous rice cropping, tall crop stubbles left unplowed after harvest, and heavy nitrogen nutrition.',
    earlyWarningSigns:
      'Notice buff-colored hairy egg clusters near leaf tips in nursery/early tillering or >5 moths/trap/day in pheromone traps.',
    prevention:
      'Clip seedling leaf tips (removes egg masses!) right before transplanting; harvest paddy close to ground and plow stubbles promptly.',
    organicControl:
      'Install YSB pheromone traps (4–5/acre for monitoring, 8–10/acre for mass trapping) and release Trichogramma japonicum egg parasitoid cards (20,000/acre weekly during moth peaks).',
    managementPractices:
      'Avoid excessive urea; use balanced Potash and silicon to harden stem walls.',
    chemicalControl: `If Dead Hearts exceed 5–10% or >1 egg mass/sq.m, apply CIBRC-approved Chlorantraniliprole 0.4% GR / 18.5% SC or Cartap Hydrochloride 4G strictly per label before larvae bore deep inside stalks. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike drought or root rot drying entire hills uniformly, YSB Dead Hearts dry ONLY the single central inner whorl leaf while outer leaves stay green, and pulling the dead shoot reveals a chewed base.',
    whenToSeekExpertAdvice:
      'Consult KVK if white-ear damage persists despite pheromone trapping to time next-season Trichogramma releases accurately.',
    similarIssues: ['rice-sheath-rot', 'rice-gall-midge'],
  },
  {
    id: 'rice-leaf-folder',
    name: 'Rice Leaf Folder',
    scientificName: 'Cnaphalocrocis medinalis',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'rice-leaf-folder',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Coastal, Malnad & irrigated command paddy areas of Karnataka',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Caterpillars stitch leaf margins lengthwise with silk threads into tubes and scrape green chlorophyll from inside, leaving longitudinal white transparent papery streaks.',
    causes:
      'Small golden-brown moths lay eggs under shaded lush paddy leaves; active green larvae fold leaves for shelter while feeding.',
    favorableConditions:
      'Shaded plots near trees, heavy nitrogen applications, humid weather, and early insecticide sprays that kill natural wasps.',
    earlyWarningSigns:
      'Longitudinal white window-like scraped streaks and rolled leaf blades during tillering or flag-leaf stage.',
    prevention:
      'Avoid excess nitrogen; keep bunds clear of grassy host weeds; refrain from early spraying (rice compensates up to 15% vegetative leaf damage naturally!).',
    organicControl:
      'Drag a rope gently across flooded paddy leaves at early tillering to dislodge larvae into water, release Trichogramma chilonis, and spray Neem oil / Bt.',
    managementPractices:
      'Install bird perches (10–15/acre) and preserve spiders and braconid wasps.',
    chemicalControl: `Chemical spraying is ONLY justified if >10% flag leaves (panicle stage) or >2 freshly damaged folded leaves/hill occur! Use labeled Flubendiamide or Chlorantraniliprole or Cartap per advisory. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike sunscald or herbicide drift, leaf-folder damage physically folds the blade edge together with silk threads and contains dark frass pellets and a green wriggling caterpillar inside.',
    whenToSeekExpertAdvice:
      'Consult agronomist if heavy folding strikes flag leaves at booting stage.',
    similarIssues: ['rice-hispa', 'rice-yellow-stem-borer'],
  },
  {
    id: 'rice-hispa',
    name: 'Rice Hispa',
    scientificName: 'Dicladispa armigera',
    type: 'Pest',
    categoryGroup: 'Beetle / Weevil Pest',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'rice-hispa',
    severity: 'High',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Eastern, Northeastern & pockets of Coastal/Malnad wetland paddy',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Shiny small blue-black spiny beetles scrape parallel white streaks along upper leaf tissue, while tiny grubs mine inside leaf blades creating wide papery whitish blotches that wither and turn fields burnt-white.',
    causes:
      'Overwintering/off-season beetles breed on perennial bund grasses and move rapidly into young transplanted rice.',
    favorableConditions:
      'Heavy monsoon rains following hot dry spells, flooded low-lying wetlands, and weed-choked bunds.',
    earlyWarningSigns:
      'Metallic spiny black beetles sitting on young rice tips plus white parallel scrape lines on leaves.',
    prevention:
      'Clip and burn severely mined leaf tips (kills enclosed grubs/pupae!) during early vegetative stage; keep bunds free of wild grass.',
    organicControl:
      'Sweep spiny adults out of nurseries/early fields using hand insect nets; spray 5% Neem Seed Kernel Extract.',
    managementPractices:
      'Avoid close dense spacing and excessive nitrogen.',
    chemicalControl: `When adult counts exceed 1–2 beetles/hill or >10% damaged leaves, use CIBRC-approved Chlorpyrifos / Quinalphos / Thiamethoxam per label — avoid spraying near fish/prawn paddy fields! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Distinguished easily from leaf folder (no folded silk tube) and deficiency (presence of flat spiny black beetles and hollow leaf-blade mines).',
    whenToSeekExpertAdvice:
      'Contact KVK if young crops suffer severe white leaf scorching within 30 days of transplanting.',
    similarIssues: ['rice-leaf-folder', 'rice-yellow-stem-borer'],
  },
  {
    id: 'rice-gall-midge',
    name: 'Rice Gall Midge',
    scientificName: 'Orseolia oryzae',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'gall-midge',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Coastal Karnataka (Dakshina Kannada, Udupi, Uttara Kannada) & Malnad Kharif belts',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Infected vegetative tillers fail to form normal leaves or panicles, transforming instead into hollow pale silvery-white tubular galls resembling onion leaves ("Silver Shoot" / "Anaikombu").',
    causes:
      'Mosquito-like tiny fly maggots creep down into growing tiller buds and inject growth-altering saliva.',
    favorableConditions:
      'Cloudy skies, drizzling monsoon rains, high humidity (>85%), and late transplanting.',
    earlyWarningSigns:
      'Hollow silvery-white onion-like shoots emerging in young tillers; once Silver Shoot is visible, the maggot has already finished feeding inside!',
    prevention:
      'Plant early synchronously and strictly choose locally recommended Gall Midge resistant rice varieties (e.g., Shakti, Phalguna, Abhaya, Suraksha, MO-series in coastal belts).',
    organicControl:
      'Conserve Platygaster oryzae parasitic wasps (natural biocontrol suppresses late-season gall midge heavily!); remove grassy weed hosts like wild rice.',
    managementPractices:
      'Avoid delayed transplanting and excessive urea during cloudy wet tillering weeks.',
    chemicalControl: `Foliar sprays CANNOT reach maggots hidden inside galls once Silver Shoots appear! In endemic hotspots (>5% silver shoots early), granular nursery/early-field Carbofuran/Fipronil/Chlorantraniliprole applied at recommended stage protects emerging tillers. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Cannot be confused with nutrient deficiency — hollow silvery onion-pipe tubular shoots are completely unique to Gall Midge.',
    whenToSeekExpertAdvice:
      'Ask local KVK/Coastal Agricultural Research Station for current region-specific Gall Midge biotype-resistant paddy cultivars.',
    similarIssues: ['rice-yellow-stem-borer', 'rice-bakanae'],
  },
  {
    id: 'rice-gundhi-bug',
    name: 'Rice Earhead Bug (Gundhi Bug)',
    scientificName: 'Leptocorisa oratorius / L. acuta',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'gundhi-bug',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Malnad, Coastal & rainfed upland paddy belts of Karnataka',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Slender greenish-brown long-legged bugs emit a foul odor and pierce developing milky grains, leaving empty chaffy husks or brown-spotted shrivelled "pecky rice" kernels.',
    causes:
      'Adults breed on Echinochloa barnyard grasses along bunds and converge onto rice precisely at milky grain stage.',
    favorableConditions:
      'Staggered flowering times across nearby fields, warm humid mornings, and weed-covered borders.',
    earlyWarningSigns:
      'Distinctive foul bug smell while walking field bunds during panicle milking stage; >1–2 bugs/hill.',
    prevention:
      'Clear barnyard grass and millets on bunds BEFORE rice heading; synchronize flowering across plots.',
    organicControl:
      'Hang rotting crab/fish/neem-oil bait traps along edges or dust wood ash + neem cake powder lightly at morning milk stage; sweep nets early morning.',
    managementPractices:
      'Act quickly ONLY during the critical 2-week milky grain window (hard dough grains are safe from bug piercing).',
    chemicalControl: `If >2 bugs/hill during milky grain stage, spray/dust CIBRC-approved Malathion or Lambda-cyhalothrin or Thiamethoxam carefully observing Pre-Harvest Interval (PHI) before cutting! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike heat sterility or Boron lack (clean unfilled spikelets), Gundhi Bug grains show tiny dark brown feeding puncture halos and bitter smell.',
    whenToSeekExpertAdvice:
      'Consult KVK on safe short-PHI options if bug outbreaks hit close to harvest.',
    similarIssues: ['rice-blast', 'rice-brown-planthopper'],
  },
  {
    id: 'rice-white-backed-planthopper',
    name: 'White-backed Planthopper (WBPH)',
    scientificName: 'Sogatella furcifera',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Rice',
    affectedCrops: ['Rice'],
    cropImage: '/assets/crops/rice.jpg',
    specimenKey: 'brown-planthopper',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Tungabhadra & Cauvery irrigated rice belts (often mixed with BPH)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Small dark hoppers with a distinct white stripe down the middle of their back suck sap from upper tillers and leaf bases, turning plants orange-yellow and causing lodging & sooty mold.',
    causes:
      'Windborne adults infest young transplanted paddy earlier in the season than BPH, exploding after broad-spectrum spraying kills natural predators.',
    favorableConditions:
      'Dense irrigated hybrid paddy, high nitrogen application, and warm humid weather.',
    earlyWarningSigns:
      'White-backed hoppers jumping onto water surface when tapping tillers during active tillering to booting.',
    prevention:
      'Leave 30 cm alleyways every 2 m; avoid high nitrogen and refrain from prophylactic pyrethroid sprays.',
    organicControl:
      'Drain standing water for 3–4 days, conserve predatory spiders and mirid bugs, and spray Neem/Metarhizium directed toward lower stems.',
    managementPractices:
      'Adopt Alternate Wetting and Drying and balanced NPK with Potash.',
    chemicalControl: `If >10 hoppers/hill, use selective non-resurgent insecticides like Pymetrozine 50% WG, Buprofezin 25% SC, or Dinotefuran 20% SG aimed at stem bases. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Yellow-orange leaf tips resemble Nitrogen lack or Tungro, but WBPH produces sticky honeydew, black sooty mold, and abundant white-striped hoppers on lower stems.',
    whenToSeekExpertAdvice:
      'Seek KVK confirmation when mixed BPH + WBPH populations build up past booting.',
    similarIssues: ['rice-brown-planthopper', 'rice-tungro'],
  },

  // ================= WHEAT DISEASES (6) =================
  {
    id: 'wheat-rust',
    name: 'Wheat Rust (Yellow, Brown & Black Rust)',
    scientificName: 'Puccinia striiformis (Yellow), P. triticina (Brown), P. graminis (Black)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Wheat',
    affectedCrops: ['Wheat', 'Barley'],
    cropImage: '/assets/crops/wheat.jpg',
    specimenKey: 'wheat-rust',
    severity: 'Severe',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Northern Karnataka (Dharwad, Belagavi, Bagalkot, Vijayapura) & All India Wheat Belt',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Yellow Rust: lemon-yellow powdery stripes along leaf veins; Brown Rust: scattered orange-brown oval pustules on leaves; Black/Stem Rust: dark reddish-brown to black bursting blisters on stems and leaf sheaths.',
    causes:
      'Obligate windborne fungal urediniospores blow hundreds of kilometers from Himalayan/Nilgiri summer reservoirs.',
    favorableConditions:
      'Yellow rust thrives in cool winter dew (10–18°C); Brown rust prefers 18–25°C; Black rust peaks in warm late winters (25–30°C).',
    earlyWarningSigns:
      'Bright yellow or orange-rust powdery dust rubbing off onto fingers when brushing leaves in winter mornings.',
    prevention:
      'Grow regionally recommended rust-resistant cultivars (e.g., DBW-187, HD-3086; UAS-304 / DWR-162 in Karnataka); avoid monoculturing old susceptible varieties.',
    organicControl:
      'Remove volunteer wheat plants during off-season and avoid late over-irrigation/nitrogen; preventive spray of Wettable Sulphur or Neem extract only slows very mild onset.',
    managementPractices:
      'Scout fields weekly from January–March especially along shaded tree lines where Yellow Rust starts first.',
    chemicalControl: `Do NOT panic-spray resistant varieties! On susceptible crops showing active spreading rust pustules, spray CIBRC-approved Propiconazole 25% EC or Tebuconazole 25.9% EC or Azoxystrobin + Tebuconazole per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Nitrogen/Sulphur yellowing never leaves dusty orange, yellow, or black fungal spores on fingers when wiped.',
    whenToSeekExpertAdvice:
      'Report yellow or black rust immediately to local KVK/IIWBR rust watch so new virulent pathotypes are tracked.',
    similarIssues: ['wheat-spot-blotch', 'wheat-powdery-mildew'],
  },
  {
    id: 'wheat-loose-smut',
    name: 'Loose Smut of Wheat',
    scientificName: 'Ustilago tritici (Ustilago nuda f. sp. tritici)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Wheat',
    affectedCrops: ['Wheat', 'Barley'],
    cropImage: '/assets/crops/wheat.jpg',
    specimenKey: 'loose-smut',
    severity: 'High',
    isKarnatakaPriority: false,
    karnatakaRegions: 'North & Central Plains; occasional in North Karnataka wheat',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Affected wheat earheads emerge early completely replaced by dusty black masses of smut spores that blow away in the wind, leaving only a bare naked central rachis.',
    causes:
      'Internally seed-borne fungus: windblown black spores land on healthy open flowers, infect the developing seed embryo silently, and appear as smutted heads next season.',
    favorableConditions:
      'Cool humid weather (18–23°C) during anthesis (flowering) and planting untreated farm-saved seed.',
    earlyWarningSigns:
      'Earheads emerging slightly earlier than healthy spikes, encased briefly in silvery membrane before bursting into black dust.',
    prevention:
      'Use certified disease-free seed or apply hot-water / solar seed treatment before storing/sowing.',
    organicControl:
      'Solar Heat Seed Treatment (ICAR): Soak seed 4 hours in cold water (8 AM–12 Noon on hot May/June day), then spread in thin layer on black polythene in scorching sun (12–4 PM) to kill internal mycelium! Also carefully bag and burn smutted heads before spores scatter.',
    managementPractices:
      'Rogue out smutted spikes cleanly enclosed in paper bags so neighboring healthy flowers don’t get infected.',
    chemicalControl: `Foliar sprays do NOTHING once smutted ears emerge! Treat seeds prior to sowing with systemic fungicide Carboxin + Thiram or Tebuconazole 2% DS per label (surface fungicides won’t reach deep embryo infection). ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Cannot be mistaken for nutrient deficiency — entire spikes convert cleanly into soot-black powdery spore heads.',
    whenToSeekExpertAdvice:
      'Do NOT save seed for replanting if >1% smutted heads appeared; consult KVK for certified replacement seed.',
    similarIssues: ['wheat-karnal-bunt', 'wheat-fusarium-head-blight'],
  },
  {
    id: 'wheat-karnal-bunt',
    name: 'Karnal Bunt of Wheat',
    scientificName: 'Tilletia indica (Neovossia indica)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Wheat',
    affectedCrops: ['Wheat'],
    cropImage: '/assets/crops/wheat.jpg',
    specimenKey: 'karnal-bunt',
    severity: 'High',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Northwestern Indo-Gangetic Plains (Punjab, Haryana, UP, MP)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Only a few spikelets per earhead are partially converted into black powdery masses smelling strongly of rotten fish (trimethylamine); grains turn partially blackened ("bunted") along the ventral groove.',
    causes:
      'Soil- and seed-borne teliospores germinate at soil surface during wheat booting/heading and infect individual florets via air currents.',
    favorableConditions:
      'Cool cloudy rainy weather (18–22°C, >70% RH) right during ear emergence and anthesis in February–March, plus heavy irrigation and high nitrogen.',
    earlyWarningSigns:
      'Usually detected at harvest/threshing via black bunted kernels and fishy odor.',
    prevention:
      'Sow disease-free seed from bunt-free zones; prefer durum wheat or resistant cultivars in endemic belts; avoid overhead/excess irrigation at heading.',
    organicControl:
      'Rotate with non-host Rabi crops (mustard/chickpea), practice zero-tillage (buried spores germinate less when undisturbed under mulch), and use Trichoderma seed treatment.',
    managementPractices:
      'Time sowing timely in early November so flowering escapes late February humid rains.',
    chemicalControl: `For seed production crops in endemic regions under rainy forecast, one prophylactic spray at ear emergence (boot-split) with Propiconazole 25% EC per IIWBR label protects florets. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Distinct from heat-shrivelled grain or black point by the unmistakable fishy odor and greasy black powdery spore mass replacing the embryo groove.',
    whenToSeekExpertAdvice:
      'Consult grain procurement / KVK lab if >0.5% bunted grains appear, as Karnal bunt affects export grading & seed certification.',
    similarIssues: ['wheat-loose-smut', 'wheat-fusarium-head-blight'],
  },
  {
    id: 'wheat-powdery-mildew',
    name: 'Wheat Powdery Mildew',
    scientificName: 'Blumeria graminis f. sp. tritici',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Wheat',
    affectedCrops: ['Wheat', 'Barley'],
    cropImage: '/assets/crops/wheat.jpg',
    specimenKey: 'powdery-mildew',
    severity: 'Medium',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Northern hills, foothills & dense irrigated plains',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Superficial fluffy white-to-grey powdery patches on upper surfaces of lower leaves and sheaths, later showing tiny black dot cleistothecia and turning leaves yellow.',
    causes:
      'Wind-dispersed fungal conidia colonizing epidermal leaf tissue (fungus does not even need free rain water to germinate!).',
    favorableConditions:
      'Cool humid shaded canopy (15–22°C), high nitrogen lushness, and dense sowing.',
    earlyWarningSigns:
      'Cottony white talcum-like circular spots on lower shaded leaves near tillering/jointing.',
    prevention:
      'Avoid overly dense seed rates and excessive nitrogen; select tolerant cultivars.',
    organicControl:
      'Spray Wettable Sulphur 80% WP or potassium bicarbonate / neem formulations on early white patches in cool hours (never apply sulphur above 32°C!).',
    managementPractices:
      'Maintain balanced NPK nutrition and remove weeds crowding lower stems.',
    chemicalControl: `If powdery colonies spread onto upper leaves near booting, spray CIBRC-approved Propiconazole 25% EC or Triadimefon or Wettable Sulphur per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike abiotic chlorosis, powdery white mycelium rubs off cleanly when touched with a finger.',
    whenToSeekExpertAdvice:
      'Contact KVK if powdery mildew reaches flag leaves before grain filling.',
    similarIssues: ['wheat-rust', 'wheat-spot-blotch'],
  },
  {
    id: 'wheat-spot-blotch',
    name: 'Wheat Spot Blotch (Foliar Blight)',
    scientificName: 'Bipolaris sorokiniana (Cochliobolus sativus)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Wheat',
    affectedCrops: ['Wheat', 'Barley'],
    cropImage: '/assets/crops/wheat.jpg',
    specimenKey: 'brown-spot',
    severity: 'High',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Warm humid Eastern/Central plains & Peninsular irrigated belts (Karnataka/Maharashtra)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Dark brown elongated oval-to-oblong lesions on lower leaves that coalesce into irregular large dead blighted patches and cause premature drying & shrivelled "black point" seeds.',
    causes:
      'Seed-borne and stubble-borne fungus spread by rain splash and wind.',
    favorableConditions:
      'Warm humid temperatures (26–32°C) late in the wheat season, late sowing, and low soil Potassium/Organic Carbon.',
    earlyWarningSigns:
      'Small dark brown oval spots on lower 2 leaves around flowering or late warm February spells.',
    prevention:
      'Avoid late December sowing; ensure adequate Potassium and organic matter; treat seeds before sowing.',
    organicControl:
      'Treat seeds with Trichoderma viride or Carboxin + Thiram; rotate rice-wheat with pulses/mustard and keep field crop residue decomposed.',
    managementPractices:
      'Avoid water and heat stress during grain filling through timely final winter irrigation.',
    chemicalControl: `Spray Propiconazole 25% EC or Azoxystrobin + Tebuconazole or Mancozeb at heading if upper leaves begin spotting rapidly. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Heat stress and Potassium deficiency scorch leaf tips uniformly, whereas Spot Blotch builds discrete chocolate-brown spots with faint yellow margins.',
    whenToSeekExpertAdvice:
      'Consult agronomist if premature flag-leaf blight occurs across warm Peninsular or Eastern wheat fields.',
    similarIssues: ['wheat-rust', 'wheat-fusarium-head-blight'],
  },
  {
    id: 'wheat-fusarium-head-blight',
    name: 'Fusarium Head Blight (Head Scab)',
    scientificName: 'Fusarium graminearum',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Wheat',
    affectedCrops: ['Wheat', 'Maize', 'Barley'],
    cropImage: '/assets/crops/wheat.jpg',
    specimenKey: 'fusarium-blight',
    severity: 'High',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Irrigated wheat following maize & unseasonal spring-rain belts',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Individual spikelets or upper halves of green wheat heads bleach prematurely straw-white with pinkish-salmon fungal spore cushions at glume bases; kernels turn shrunken chalky "tombstone" grains.',
    causes:
      'Fungus overwinters on maize/wheat crop stubbles and splashes airborne spores onto open anthers during flowering rains.',
    favorableConditions:
      'Warm wet rains or heavy sprinkler misting (22–28°C) precisely during anthesis (flowering).',
    earlyWarningSigns:
      'Premature bleached white spikelets contrasting sharply against green heads 10–15 days after flowering rains.',
    prevention:
      'Avoid continuous maize-wheat zero-till without residue management in scab-prone pockets; rotate with pulses or oilseeds.',
    organicControl:
      'Incorporate Trichoderma-enriched compost to accelerate stubble breakdown; raise fan speed during combine harvesting to blow away lightweight toxin-contaminated shrunken grains.',
    managementPractices:
      'Avoid sprinkler irrigation during open flowering.',
    chemicalControl: `Late sprays after bleaching appears are ineffective! Where flowering rains threaten seed crops, Tebuconazole or Metconazole at early anthesis reduces mycotoxins (DON). Do NOT use strobilurins alone as they can raise DON levels! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Pink Stem Borer / drought causes the ENTIRE earhead to bleach white cleanly from stem cut; Head Scab bleaches partial spikelets with salmon-pink spore mold at bases.',
    whenToSeekExpertAdvice:
      'Test heavily scabby grain lots for DON mycotoxin before feeding livestock or milling.',
    similarIssues: ['wheat-pink-stem-borer', 'wheat-loose-smut'],
  },

  // ================= WHEAT PESTS (4) =================
  {
    id: 'wheat-aphids',
    name: 'Wheat Aphids',
    scientificName: 'Sitobion avenae / Rhopalosiphum maidis',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Wheat',
    affectedCrops: ['Wheat', 'Barley', 'Maize'],
    cropImage: '/assets/crops/wheat.jpg',
    specimenKey: 'aphids',
    severity: 'Medium',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Northern, Central & Karnataka winter wheat pockets',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Clusters of soft-bodied greenish/pale aphids colonize upper leaves and ripening earheads, sucking sap, twisting flag leaves, and secreting sticky honeydew causing black sooty mold.',
    causes:
      'Parthenogenetic rapid reproduction during mild cloudy winters; winged forms migrate from surrounding grasses/mustard.',
    favorableConditions:
      'Cool humid cloudy weather (15–22°C) during January–February heading and heavy nitrogen foliage.',
    earlyWarningSigns:
      'Colonies forming on emerging earheads; check also for shiny black-spotted Ladybird Beetles and hoverfly larvae already eating them!',
    prevention:
      'Timely November sowing avoids late February aphid surge; avoid excessive urea.',
    organicControl:
      'Do NOT spray insecticides if Ladybird Beetles are actively feeding! Spray plain water jet or 5% NSKE / Neem oil if natural predators are absent.',
    managementPractices:
      'Preserve field borders with flowering mustard/coriander refuges for hoverflies and parasitoid wasps.',
    chemicalControl: `Economic threshold is HIGH (~10–15 aphids/earhead across >50% tillers). Only if exceeded near milk stage, apply Imidacloprid 17.8% SL or Thiamethoxam 25% WG along border/hotspots per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Flag-leaf yellowing near maturity can mimic senescence or N lack, but aphids and sticky shiny droplets on earheads are unmistakable.',
    whenToSeekExpertAdvice:
      'Consult agronomist before spraying late-season wheat so PHI is strictly honored.',
    similarIssues: ['maize-aphids', 'wheat-rust'],
  },
  {
    id: 'wheat-termites',
    name: 'Wheat Termites (White Ants)',
    scientificName: 'Odontotermes obesus / Microtermes obesi',
    type: 'Pest',
    categoryGroup: 'Soil / Root Pest',
    crop: 'Wheat',
    affectedCrops: ['Wheat', 'Groundnut', 'Sugarcane'],
    cropImage: '/assets/crops/wheat.jpg',
    specimenKey: 'termites',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Dry sandy/red soils in Rajasthan, Haryana, MP, and rainfed Karnataka',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Entire plants wilt, yellow, and dry up cleanly in patches both at seedling stage and near earhead maturity; dried plants pull out effortlessly showing hollowed roots filled with soil and pale worker termites.',
    causes:
      'Subterranean colonies feed on underground roots and dry organic crop residues, attacking living wheat stems especially under moisture stress.',
    favorableConditions:
      'Light sandy/red soils, rainfed dry spells, and application of un-decomposed raw farmyard manure ("kacha gobar").',
    earlyWarningSigns:
      'Sudden single or patchy dried-up plants at 20–30 DAS without foliar lesions.',
    prevention:
      'NEVER apply raw un-rotted FYM or leave woody crop stubble on surface; ensure complete decomposition before plowing.',
    organicControl:
      'Irrigate immediately when moisture stress occurs (water drives termites deeper!); incorporate Neem cake / castor cake (100 kg/acre) or Metarhizium anisopliae soil drench.',
    managementPractices:
      'Destroy visible surface termite mounds and queens around field bunds.',
    chemicalControl: `In endemic sandy/dryland belts, pre-sowing seed treatment with Fipronil 5% SC or Thiamethoxam or post-sowing sand-mix Chlorpyrifos soil application with light irrigation per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Dry patchy death mimics severe drought or root rot; pull wilted plants carefully to reveal hollowed root crown packed with mud galleries.',
    whenToSeekExpertAdvice:
      'Consult KVK for safe termiticide seed-treatment calibration in chronic rainfed drylands.',
    similarIssues: ['groundnut-termites', 'wheat-pink-stem-borer'],
  },
  {
    id: 'wheat-armyworms',
    name: 'Wheat Armyworms / Climbing Cutworms',
    scientificName: 'Mythimna separata / Spodoptera spp.',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Wheat',
    affectedCrops: ['Wheat', 'Maize', 'Rice'],
    cropImage: '/assets/crops/wheat.jpg',
    specimenKey: 'armyworms',
    severity: 'High',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Irrigated zero-till wheat & coastal/river basin cereals',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Caterpillars hide under soil clods/mulch by day and climb stems at night to chew ragged notches in leaves, cut awns, and nip off developing green earheads near harvest.',
    causes:
      'Nocturnal moths lay egg masses in dense grassy weeds or thick rice-straw mulch; caterpillars march across fields when food finishes.',
    favorableConditions:
      'Heavy surface crop residue, mild humid winters, and dense lodged wheat patches.',
    earlyWarningSigns:
      'Fresh ragged chewed leaves, cut green spikes on ground, and greenish-brown fecal pellets under plants at dawn.',
    prevention:
      'Keep fields weed-free and install bird perches (insectivorous birds like mynas/crows devour armyworms quickly!).',
    organicControl:
      'Dig narrow deep trenches around marching edges, spray Bacillus thuringiensis (Bt) or Metarhizium/Nomuraea bio-pesticides in late evening.',
    managementPractices:
      'Avoid lodging via balanced nitrogen and timely light irrigation.',
    chemicalControl: `If >1–2 caterpillars/sq.m or spike-cutting starts, spray in late evening/dusk (when larvae climb!) using Chlorantraniliprole or Emamectin Benzoate per label and PHI rules. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Clearly distinct physical chewing damage with cut earheads and nocturnal caterpillars hiding in soil cracks.',
    whenToSeekExpertAdvice:
      'Contact KVK if late-season ear-cutting occurs within 15 days of harvest for safe PHI compliance.',
    similarIssues: ['maize-fall-armyworm', 'onion-cutworms'],
  },
  {
    id: 'wheat-pink-stem-borer',
    name: 'Wheat Pink Stem Borer',
    scientificName: 'Sesamia inferens',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Wheat',
    affectedCrops: ['Wheat', 'Maize', 'Rice', 'Sugarcane'],
    cropImage: '/assets/crops/wheat.jpg',
    specimenKey: 'stem-borer',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Zero-tillage rice-wheat & Peninsular/Karnataka irrigated wheat',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Pinkish smooth caterpillars bore into lower tillers causing "Dead Hearts" at seedling stage and completely bleached white empty earheads ("White Ears") after heading.',
    causes:
      'Overwintering/off-season larvae survive inside un-shredded rice or maize stubbles and attack emerging wheat.',
    favorableConditions:
      'Warm winter belts (Karnataka/MP/Zero-till rice-wheat) with undisturbed stubbles.',
    earlyWarningSigns:
      'Single completely bleached white spike sticking upright amid green crop, pulling out easily from a chewed lower stem.',
    prevention:
      'Chop rice stubbles cleanly with Happy Seeder/chopper; timely sowing in November reduces severe injury.',
    organicControl:
      'Pull and burn/compost dead-heart tillers holding pink larvae; install bird perches and conserve Ichneumonid parasitoids.',
    managementPractices:
      'Avoid continuous unrotated cereal cropping without stubble decomposition.',
    chemicalControl: `Apply control only in hotspots exceeding 5% Dead Hearts using labeled Fipronil or Chlorantraniliprole early — sprays after White Ears appear cannot recover lost spikes. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Head Scab (partial bleached spikelets with pink mold) or Termites (whole plant dry roots), Pink Stem Borer kills individual stems cleanly with an entry hole and frass inside the stalk.',
    whenToSeekExpertAdvice:
      'Seek KVK guidance on stubble management in zero-till rice-wheat rotations.',
    similarIssues: ['wheat-fusarium-head-blight', 'maize-stem-borer'],
  },

  // ================= MAIZE DISEASES (6) =================
  {
    id: 'maize-turcicum-leaf-blight',
    name: 'Turcicum Leaf Blight (Northern Corn Leaf Blight)',
    scientificName: 'Exserohilum turcicum',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Maize',
    affectedCrops: ['Maize', 'Jowar (Sorghum)'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'turcicum-blight',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Haveri, Belagavi, Davanagere, Bagalkot, Mysuru & Hassan Kharif/Rabi maize',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Long, elliptical, greyish-green to tan "cigar-shaped" lesions (3–15 cm long) starting on lower leaves and spreading upward; heavy blighting gives fields a frost-bitten scorched look before cob maturity.',
    causes:
      'Fungus survives on old infected maize stalks/debris and spreads via windborne conidia.',
    favorableConditions:
      'Moderate temperatures (18–27°C), heavy morning dew, fog, and high humidity during Kharif/Rabi transition.',
    earlyWarningSigns:
      'Water-soaked greyish-green narrow boat-shaped streaks on bottom 2–3 leaves around knee-high to pre-tasseling.',
    prevention:
      'Grow tolerant single-cross hybrids; rotate with pulses/oilseeds and deep-bury infected maize stover.',
    organicControl:
      'Apply Trichoderma-enriched compost and balanced Potash nutrition.',
    managementPractices:
      'Keep fields well-drained and properly spaced (60×20 cm) for rapid morning leaf drying.',
    chemicalControl: `If lesions climb toward ear-leaf before silking, spray Mancozeb 75% WP or Azoxystrobin + Difenoconazole or Propiconazole per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Potassium deficiency scorches leaf edges uniformly in an inverted V, whereas Turcicum creates distinct 5–15 cm boat/cigar-shaped dead islands anywhere on the blade.',
    whenToSeekExpertAdvice:
      'Contact UAS/KVK if blight wipes out ear-leaves right at silking.',
    similarIssues: ['maize-maydis-leaf-blight', 'maize-common-rust'],
  },
  {
    id: 'maize-maydis-leaf-blight',
    name: 'Maydis Leaf Blight (Southern Corn Leaf Blight)',
    scientificName: 'Bipolaris maydis (Cochliobolus heterostrophus)',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Maize',
    affectedCrops: ['Maize'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'brown-spot',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Warm Kharif maize across Karnataka, Maharashtra, Bihar & UP',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Numerous smaller (1–3 cm) rectangular-to-oval tan lesions with reddish-brown borders strictly parallel-sided between leaf veins, sometimes affecting husks and cobs.',
    causes:
      'Overwintering spores on crop trash & seed spread by monsoon wind and splash.',
    favorableConditions:
      'Warm humid weather (25–32°C) and continuous monsoon cloud cover.',
    earlyWarningSigns:
      'Pinpoint diamond/rectangular reddish-bordered tan specks scattered densely on lower leaves.',
    prevention:
      'Select resistant hybrids and rotate with soybean, groundnut, or pulses.',
    organicControl:
      'Plow down maize debris immediately after harvest; treat seeds before sowing.',
    managementPractices:
      'Ensure balanced NPK fertilization and avoid planting susceptible varieties in humid lowlands.',
    chemicalControl: `When lesions spread above lower leaves at pre-tasseling, spray Mancozeb 75% WP or Zineb per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Turcicum (large 10 cm cigar lesions) or Magnesium striping, Maydis spots are small (1–2 cm), rectangular, and neatly bordered by veins.',
    whenToSeekExpertAdvice:
      'Seek KVK guidance if ear-husks show dark black velvety fungal rotting.',
    similarIssues: ['maize-turcicum-leaf-blight', 'maize-common-rust'],
  },
  {
    id: 'maize-downy-mildew',
    name: 'Maize Downy Mildew (Sorghum / Rajasthan / Crazy Top)',
    scientificName: 'Peronosclerospora sorghi / P. philippinensis',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Maize',
    affectedCrops: ['Maize', 'Jowar (Sorghum)'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'downy-mildew',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Mandya, Mysuru, Davanagere, Belagavi & Chitradurga (Karnataka hotspot!)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Systemic pale yellow longitudinal streaks starting strictly at the base of young leaves ("half-leaf chlorosis"), white powdery downy growth on leaf undersides at dawn, stunted narrow stiff leaves, and malformed leafy tassels ("Crazy Top").',
    causes:
      'Oomycete fungus spreads via soil oospores, airborne nocturnal conidia from neighboring sorghum/maize, and untreated seed.',
    favorableConditions:
      'High night humidity (>90%), cool nights (18–24°C), and staggered maize-sorghum planting.',
    earlyWarningSigns:
      'Crisp chlorotic pale streak at the base of 3rd–5th leaf with fine white downy fuzz underneath early in the morning.',
    prevention:
      'Grow resistant cultivars (e.g., Nithyashree / Hema in Karnataka); treat seed mandatorily before sowing; eliminate sorghum/wild Johnson grass neighbors.',
    organicControl:
      'Pull out and bury early infected systemic plants immediately at 15–20 DAS before they rain spores onto neighbors!',
    managementPractices:
      'Maintain ridge-furrow drainage (waterlogging worsens Crazy Top!) and rotate with non-cereal crops.',
    chemicalControl: `Seed treatment with Metalaxyl (Apron 35% WS) per label is the primary control! Foliar sprays (Metalaxyl-M + Mancozeb) only protect healthy plants from secondary spread; systemic plants cannot be cured. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Zinc deficiency ("White Bud") bleaches emerging whorl leaves too, but Downy Mildew shows crisp sharp chlorotic leaf-base lines and velvety white fungal fuzz underneath leaves at 6–8 AM.',
    whenToSeekExpertAdvice:
      'Contact UAS/KVK immediately if >5% plants show Crazy Top or systemic streaking despite seed treatment.',
    similarIssues: ['maize-turcicum-leaf-blight', 'maize-stalk-rot'],
  },
  {
    id: 'maize-stalk-rot',
    name: 'Maize Stalk Rot (Bacterial & Post-Flowering Fusarium)',
    scientificName: 'Dickeya zeae (Bacterial) / Fusarium verticillioides (Fungal)',
    type: 'Disease',
    categoryGroup: 'Bacterial Disease',
    crop: 'Maize',
    affectedCrops: ['Maize'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'bacterial-wilt',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Irrigated heavy black & waterlogged maize tracts of Karnataka, AP & Bihar',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Bacterial stalk rot: sudden toppling of green knee-high/pre-tasseling plants with soft foul-smelling dark water-soaked rot at basal internodes. Fungal stalk rot: post-flowering rapid drying, hollow spongy pink-tinged pith inside lower stalks, and lodging.',
    causes:
      'Pathogens enter through stem-borer/FAW wounds, waterlogged roots, and high-heat stress.',
    favorableConditions:
      'High temperatures (30–35°C), water stagnation after heavy rains or irrigation, and excessive plant density.',
    earlyWarningSigns:
      'Foul fermenting odor near lower stalk nodes (bacterial) or soft pinchable lower stalks near grain filling (fungal).',
    prevention:
      'Grow maize strictly on ridges/raised beds in heavy soils so standing water never touches stem collars; balance N with adequate Potash.',
    organicControl:
      'Remove and burn fallen rotted stalks outside the field; apply Trichoderma-enriched compost and manage stem borers/FAW.',
    managementPractices:
      'Avoid drought stress followed by sudden flooding after flowering.',
    chemicalControl: `There is NO foliar spray cure once inside stalks! Maintain drainage; in severe bacterial stalk-rot pockets, KVK may advise basal drenching of bleaching powder (Calcium hypochlorite) in irrigation channels early. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Potash deficiency weakens stalks causing lodging too, so split open lower stalks lengthwise: Stalk Rot reveals soft foul-smelling mush or shredded pinkish fungal pith.',
    whenToSeekExpertAdvice:
      'Seek agronomist help to distinguish bacterial vs. fungal vs. charcoal rot for hybrid selection next season.',
    similarIssues: ['maize-charcoal-rot', 'maize-stem-borer'],
  },
  {
    id: 'maize-common-rust',
    name: 'Common Rust of Maize',
    scientificName: 'Puccinia sorghi',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Maize',
    affectedCrops: ['Maize'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'common-rust',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Cool Rabi/winter maize (Haveri, Belagavi, Bihar, AP)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Cinnamon-brown oval powdery pustules scattered evenly across BOTH upper and lower leaf surfaces, turning black late in the season.',
    causes:
      'Airborne urediniospores blowing over long distances into mild humid maize crops.',
    favorableConditions:
      'Cool temperatures (16–23°C), high relative humidity, and heavy dew.',
    earlyWarningSigns:
      'Small chlorotic flecks bursting open into dusty rusty-brown blisters on upper/middle leaves.',
    prevention:
      'Choose hybrids with rust tolerance; avoid overlapping staggered sweet corn/maize plantings.',
    organicControl:
      'Balanced nutrition and spacing; most mature field-corn hybrids tolerate mild rust without spraying.',
    managementPractices:
      'Scout high-value sweet corn and Rabi seed crops closely from knee-high to silking.',
    chemicalControl: `On susceptible sweet corn or seed crops where rust spreads rapidly onto upper leaves before silking, spray Mancozeb 75% WP or Azoxystrobin per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike nutrient spotting, rust pustules break open the leaf skin and smear cinnamon-brown dust onto fingertips.',
    whenToSeekExpertAdvice:
      'Consult KVK if rust hits sweet corn or early-stage Rabi maize heavily.',
    similarIssues: ['maize-turcicum-leaf-blight', 'maize-maydis-leaf-blight'],
  },
  {
    id: 'maize-charcoal-rot',
    name: 'Charcoal Rot of Maize',
    scientificName: 'Macrophomina phaseolina',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Maize',
    affectedCrops: ['Maize', 'Jowar (Sorghum)', 'Groundnut'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'sheath-blight',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Rainfed dryland belts of Northern Karnataka, Maharashtra & Rajasthan',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Premature drying of leaves after flowering and weak stalks snapping easily; splitting the lower stalk exposes shredded vascular strands speckled densely with tiny black charcoal-dust microsclerotia.',
    causes:
      'Soil-borne fungus attacks heat- and drought-stressed roots during grain filling.',
    favorableConditions:
      'High soil temperatures (32–38°C) and severe moisture deficit after silking.',
    earlyWarningSigns:
      'Sudden dull greyish-green wilting of plants during a dry hot spell after flowering.',
    prevention:
      'Provide critical protective irrigation at silking/grain filling; adopt moisture-conserving mulch/ridges and avoid overly high planting density in rainfed plots.',
    organicControl:
      'Apply Trichoderma viride enriched FYM and rotate with non-host rice/mustard where feasible.',
    managementPractices:
      'Ensure adequate Potassium fertility and harvest promptly when mature to prevent lodging.',
    chemicalControl: `Chemical sprays after flowering do NOT stop Charcoal Rot! Management relies entirely on moisture conservation, drought-tolerant hybrids, and Trichoderma seed/soil enrichment. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Often mistaken for plain terminal drought; splitting the lower stalk reveals telltale "black pepper/charcoal dust" speckles inside pith.',
    whenToSeekExpertAdvice:
      'Consult KVK for drought-hardy sorghum/maize hybrids suited to dryland soils.',
    similarIssues: ['maize-stalk-rot', 'groundnut-stem-rot'],
  },

  // ================= MAIZE PESTS (5) =================
  {
    id: 'fall-armyworm-maize',
    name: 'Fall Armyworm (FAW)',
    scientificName: 'Spodoptera frugiperda',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Maize',
    affectedCrops: ['Maize', 'Jowar (Sorghum)', 'Sugarcane'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'fall-armyworm',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Statewide across Karnataka maize belts (Davanagere, Haveri, Belagavi, Ballari, Mysuru)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Scratching "window-pane" papery patches on young leaves, rows of symmetrical shot-holes on unfurled whorl leaves, heavy moist sawdust-like frass plugging the central whorl, and direct boring into developing cobs.',
    causes:
      'Strong-flying migratory moths lay scaly egg masses under leaves; hatched larvae move swiftly into central funnel whorls.',
    favorableConditions:
      'Warm dry spells interrupted by light showers, overlapping staggered sowing dates, and mild nights.',
    earlyWarningSigns:
      'Check young 10–15 day old whorls for tiny green larvae scraping translucent leaf "windows" and >1 moth/trap/day.',
    prevention:
      'Deep summer ploughing to expose pupae; synchronous village sowing; intercrop maize with cowpea or desmodium ("Push-Pull" / border napier) and treat seed with Cyantraniliprole + Thiamethoxam.',
    organicControl:
      'Install pheromone traps (5/acre) + bird perches (10/acre); spray Azadirachtin (1500 ppm Neem oil) 5 ml/L at early windowing stage; whorl-apply Metarhizium rileyi / Bt / sand+ash+lime pinch in smallholdings.',
    managementPractices:
      'Scout twice weekly during the first 45 days (early instar caterpillars outside the whorl are 10× easier to control than big hidden larvae!).',
    chemicalControl: `When >10% whorls show fresh windowing/frass, direct spray squarely INTO the central leaf whorl in evening hours using CIBRC-approved Emamectin Benzoate 5% SG, Spinetoram 11.7% SC, or Chlorantraniliprole 18.5% SC in rotation. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Purely physical chewing/frass pest; unmistakable from the inverted "Y" mark on caterpillar head and four square-arranged black dots on its tail segment.',
    whenToSeekExpertAdvice:
      'Seek KVK IPM protocol immediately if large caterpillars penetrate cobs or fail to respond due to repeated use of a single chemical class.',
    similarIssues: ['maize-stem-borer', 'maize-corn-earworm'],
  },
  {
    id: 'maize-stem-borer',
    name: 'Maize Stem Borer (Spotted Stem Borer)',
    scientificName: 'Chilo partellus',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Maize',
    affectedCrops: ['Maize', 'Jowar (Sorghum)', 'Bajra (Pearl Millet)'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'stem-borer',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Northern & Southern Karnataka Kharif maize and sorghum belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Pinholes in unfolded whorl leaves followed by central whorl drying ("Dead Heart") in young 2–4 week old plants; brown tunnel cavities inside lower stalks causing weak broken stems.',
    causes:
      'Larvae hibernate in old dry maize/jowar stalks during off-season and emerge as moths at monsoon onset.',
    favorableConditions:
      'Warm weather (25–35°C) and dry stalks stored openly near fields.',
    earlyWarningSigns:
      'Rows of tiny pinholes across emerging whorl leaves at 15–25 DAS.',
    prevention:
      'Destroy or shred & compost old maize/jowar stalks cleanly before summer ends; avoid late sowing.',
    organicControl:
      'Release Trichogramma chilonis egg parasitoid cards at 12–15 DAS; rogue out dead-heart plants and intercrop with cowpea.',
    managementPractices:
      'Use pheromone traps and balanced nitrogen nutrition.',
    chemicalControl: `If >10% seedlings show pinholes/dead hearts, apply whorl granules or spray of Chlorantraniliprole 18.5% SC or Cartap/Carbofuran strictly per label before larvae bore deep inside pith. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Dead heart inner shoot pulls out cleanly with wet rotted/chewed base, unlike FAW’s massive dry sawdust whorl frass.',
    whenToSeekExpertAdvice:
      'Contact KVK if stem borers and Fall Armyworm occur together so combined whorl control can be scheduled.',
    similarIssues: ['fall-armyworm-maize', 'maize-shoot-fly'],
  },
  {
    id: 'maize-shoot-fly',
    name: 'Maize Shoot Fly',
    scientificName: 'Atherigona soccata / A. naqvii',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Maize',
    affectedCrops: ['Maize', 'Jowar (Sorghum)'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'leaf-miner',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Spring/late-sown Kharif & Rabi Karnataka maize and sorghum',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Seedlings (7–25 days old) show drooping, withered, dried central shoot ("Dead Heart") with a foul rotten smell at the cut tip, causing stunted unproductive tillering.',
    causes:
      'Small housefly-like adult lays cigar-shaped white eggs on underside of first 1–3 seedling leaves; tiny legless maggots crawl into shoot base and sever growing point.',
    favorableConditions:
      'Delayed monsoon sowing, spring/Zaid maize, and high humidity in seedling stage.',
    earlyWarningSigns:
      'Tiny white elongated eggs glued underneath 1st–3rd seedling leaves at 5–12 DAS.',
    prevention:
      'Sow strictly on time with monsoon onset (never delay!); increase seed rate slightly if late and thin infested seedlings at 15 DAS.',
    organicControl:
      'Install fish-meal traps around borders to trap adult flies; pull and bury dead-heart seedlings cleanly.',
    managementPractices:
      'Ensure rapid early seedling vigor via basal Phosphate so plants outgrow the 25-day vulnerable window quickly.',
    chemicalControl: `Seed treatment with Imidacloprid 600 FS or Thiamethoxam 30% FS per label gives effective 25-day seedling protection in late-sown or Spring crops. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Distinguished from damping-off/waterlogging by tiny white eggs under leaves and a white legless maggot inside the foul-smelling severed central shoot.',
    whenToSeekExpertAdvice:
      'Consult KVK on seed-treatment calibration before sowing Spring/late-Kharif maize.',
    similarIssues: ['maize-stem-borer', 'fall-armyworm-maize'],
  },
  {
    id: 'maize-corn-earworm',
    name: 'Corn Earworm (Cob Borer)',
    scientificName: 'Helicoverpa armigera',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Maize',
    affectedCrops: ['Maize', 'Tomato', 'Chilli'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'tomato-fruit-borer',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Sweet corn, baby corn & hybrid maize belts of Karnataka & India',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Larvae feed on tender silks (cutting pollination) and bore down through cob tips eating milky kernels while leaving moist frass that triggers secondary ear molds.',
    causes:
      'Polyphagous moths lay single spherical eggs directly on fresh emerging green silks.',
    favorableConditions:
      'Silking stage overlapping nearby flowering tomato/pigeonpea/cotton fields in warm weather.',
    earlyWarningSigns:
      'Freshly clipped brown silks and tiny pale eggs or larvae on cob tips.',
    prevention:
      'Choose hybrids with tight long cob husks extending well past the cob tip; deep-plough after harvest.',
    organicControl:
      'Install Helicoverpa pheromone traps (4–5/acre), release Trichogramma pretiosum, and apply HaNPV (Helicoverpa Nuclear Polyhedrosis Virus) or Neem/vegetable oil drops onto silk tips in sweet corn.',
    managementPractices:
      'Maize itself acts as a helpful trap crop protecting nearby cotton/tomato; spray only high-value sweet corn or severe seed-crop outbreaks.',
    chemicalControl: `In high-value sweet corn before larvae enter inside husks, spray Bt, Spinosad, or Emamectin Benzoate aimed at green silks observing strict PHI before fresh cob harvest! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Incomplete tip kernels can also reflect heat/drought poor pollination, but Earworm damage shows chewed cob tips and caterpillar frass.',
    whenToSeekExpertAdvice:
      'Consult KVK on food-safe waiting intervals before selling sweet corn or baby corn.',
    similarIssues: ['fall-armyworm-maize', 'tomato-fruit-borer'],
  },
  {
    id: 'maize-aphids',
    name: 'Corn Leaf Aphid',
    scientificName: 'Rhopalosiphum maidis',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Maize',
    affectedCrops: ['Maize', 'Jowar (Sorghum)', 'Barley'],
    cropImage: '/assets/crops/maize.jpg',
    specimenKey: 'aphids',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Dry Rabi/Kharif spells across Karnataka & Deccan plateau',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Dense bluish-green colonies cluster inside emerging central leaf whorls and tassels, coating tassels with sticky honeydew and black sooty mold that blocks pollen shedding.',
    causes:
      'Sap-sucking aphids multiply rapidly in sheltered whorls during dry mild spells and transmit Maize Dwarf Mosaic Virus.',
    favorableConditions:
      'Dry mild weather before tasseling, drought stress, and absence of rain wash.',
    earlyWarningSigns:
      'Ants climbing maize stems (farming aphid honeydew) and shiny sticky upper leaves.',
    prevention:
      'Avoid severe moisture stress at pre-tasseling; encourage ladybird beetles and syrphid flies.',
    organicControl:
      'Natural rain showers or overhead sprinkler wash reduce colonies dramatically; spray 5% NSKE or soap-neem spray only if tassels are glued shut by honeydew.',
    managementPractices:
      'Do NOT spray broad-spectrum insecticides unless >30–40% emerging tassels are heavily plastered, as predators usually clean up aphids post-tasseling.',
    chemicalControl: `If heavy colonies seal tassels before pollination, spot-spray Imidacloprid 17.8% SL or Dimethoate per label avoiding daytime bee activity. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Yellow mottled leaves resemble N/Mg lack, but sticky honeydew, black mold, and live blue-green insects inside whorls make identification clear.',
    whenToSeekExpertAdvice:
      'Contact agronomist if dwarfing and mosaic streaking spread across seedlings.',
    similarIssues: ['wheat-aphids', 'fall-armyworm-maize'],
  },
];
