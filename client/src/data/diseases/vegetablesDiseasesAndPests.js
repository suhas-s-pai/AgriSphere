const SAFETY_NOTE =
  'Strictly obey CIBRC/state label dose and Pre-Harvest Interval (PHI) before picking fresh vegetables, wear PPE, and protect honeybees.';

export const vegetablesDiseasesAndPests = [
  // ================= TOMATO DISEASES (8) =================
  {
    id: 'early-blight-tomato',
    name: 'Early Blight of Tomato',
    scientificName: 'Alternaria solani',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Potato'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'early-blight',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kolar, Chikkaballapur, Bengaluru Rural, Belagavi & Haveri tomato belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Dark brown circular lesions with distinct concentric rings ("target-board" or bull’s-eye pattern) and bright yellow halos starting on oldest lower leaves, followed by sunken dark rot near fruit stem scars.',
    causes:
      'Fungus persists on infected tomato/potato debris and seed; spores splash up onto lower leaves via rain or furrow irrigation.',
    favorableConditions:
      'Warm temperatures (24–29°C), high relative humidity (>80%), heavy morning dew, and older nutrient-stressed plants.',
    earlyWarningSigns:
      'Small dark brown spots with yellow margins appearing on bottom leaves touching soil or mulch.',
    prevention:
      'Rotate away from tomato/potato/brinjal for 2–3 years; stake plants, use drip irrigation + plastic/straw mulch to block soil splash, and prune lowest 15–20 cm leaves.',
    organicControl:
      'Preventive sprays of Trichoderma harzianum (5 g/L), Pseudomonas fluorescens, or Neem oil (5 ml/L) every 10–14 days.',
    managementPractices:
      'Maintain good Potassium and Nitrogen vigor because undernourished plants suffer heavier Early Blight defoliation.',
    chemicalControl: `When target-board spots move upward, rotate fungicides safely: Mancozeb 75% WP, Chlorothalonil 75% WP, or Azoxystrobin 23% SC per label respecting tomato PHI! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Magnesium deficiency also yellows older lower leaves interveinally, but NEVER produces concentric target-board dark rings.',
    whenToSeekExpertAdvice:
      'Consult KVK/IIHR if concentric lesions rapidly defoliate plants during peak flowering.',
    similarIssues: ['tomato-septoria-leaf-spot', 'tomato-late-blight'],
  },
  {
    id: 'tomato-late-blight',
    name: 'Late Blight of Tomato',
    scientificName: 'Phytophthora infestans',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Potato'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'late-blight',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kolar, Hassan, Chikkamagaluru & Kharif/rainy plateau Karnataka',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Rapidly expanding irregular water-soaked dark green-to-black blotches on leaves and stems with delicate white downy mold ring underneath in humid mornings; green fruits develop firm greasy dark-brown marble patches.',
    causes:
      'Aggressive oomycete ("water mold") producing swimming zoospores and windblown sporangia capable of destroying an entire tomato field within 5–7 days!',
    favorableConditions:
      'Cool cloudy misty weather (15–22°C), continuous drizzle, fog, and >90% humidity.',
    earlyWarningSigns:
      'Sudden greasy water-soaked leaf blotches with white frost-like edge underneath during cool rainy spells.',
    prevention:
      'Avoid planting tomato adjacent to potato plots; provide wide staked spacing and rain-shelter/polyhouse drainage where feasible.',
    organicControl:
      'Remove and burn infected early shoots immediately; spray Copper Oxychloride / Bordeaux mixture protectively BEFORE cool monsoon clouds arrive.',
    managementPractices:
      'Never irrigate overhead at evening; shake off excess morning dew by bamboo movement or open airflow.',
    chemicalControl: `Late Blight demands immediate action when cool wet weather arrives: alternate CIBRC-approved systemic translaminar fungicides such as Cymoxanil + Mancozeb, Dimethomorph + Mancozeb, or Metalaxyl-M + Mancozeb per label and PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Not easily confused with deficiencies — spreads dramatically fast with wet black stem lesions ("buckeye/greasy rot") and white underside spores.',
    whenToSeekExpertAdvice:
      'Alert KVK immediately on first greasy stem/leaf spots during cool rains, as surrounding farms are also at immediate epidemic risk.',
    similarIssues: ['early-blight-tomato', 'tomato-septoria-leaf-spot'],
  },
  {
    id: 'tomato-bacterial-wilt',
    name: 'Bacterial Wilt of Tomato',
    scientificName: 'Ralstonia solanacearum',
    type: 'Disease',
    categoryGroup: 'Bacterial Disease',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Brinjal', 'Chilli', 'Potato'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'bacterial-wilt',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Major killer in red acidic & coastal/Malnad soils of Karnataka (Kolar, Bengaluru, Hassan, Dakshina Kannada)',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Sudden drooping and permanent green wilting of whole plants WITHOUT any prior leaf yellowing ("green wilt"), typically around flowering/first fruit set.',
    causes:
      'Soil-borne bacterium enters through root-knot nematode wounds or transplanting root breaks, plugging water-conducting xylem vessels.',
    favorableConditions:
      'Warm moist soils (28–35°C), acidic red loams (pH <6.0), poor drainage, and root-knot nematode infestation.',
    earlyWarningSigns:
      'Perform the **Ooze Test**: cut lower stem cleanly and suspend in a clear glass of water — cloudy white milky bacterial threads stream downward within 2–3 minutes!',
    prevention:
      'Strictly grow wilt-resistant hybrids/cultivars (e.g., IIHR Arka Rakshak, Arka Samrat, Arka Abha) or grafted seedlings onto resistant brinjal rootstock (Solanum torvum); lime acidic soils.',
    organicControl:
      'Deep summer solarization; incorporate Neem cake + Trichoderma + Bacillus subtilis/Pseudomonas fluorescens enriched compost; rotate with maize, marigold, or paddy.',
    managementPractices:
      'Uproot wilted plants carefully along with root soil and never toss them into irrigation channels.',
    chemicalControl: `Fungicides CANNOT cure Bacterial Wilt! Focus completely on resistant cultivars (Arka Rakshak/Samrat), rootstock grafting, soil solarization, and nematode suppression. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Fusarium wilt (one-sided yellowing first) or drought (recovers overnight), Bacterial Wilt kills plants rapidly while leaves are still bright green and shows milky ooze in clear water.',
    whenToSeekExpertAdvice:
      'Visit IIHR/KVK for grafted bacterial-wilt-resistant tomato seedlings if your plot has chronic Ralstonia history.',
    similarIssues: ['tomato-fusarium-wilt', 'chilli-bacterial-wilt'],
  },
  {
    id: 'tomato-fusarium-wilt',
    name: 'Fusarium Wilt of Tomato',
    scientificName: 'Fusarium oxysporum f. sp. lycopersici',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Tomato',
    affectedCrops: ['Tomato'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'fusarium-blight',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Warm sandy & red-loam tomato belts of Karnataka, AP & Maharashtra',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Lower older leaves turn bright golden-yellow often on ONE side of a stem or branch first ("one-sided wilt"), progressing upward until plants collapse; slicing the lower stem shows dark brown vascular ring discoloration.',
    causes:
      'Soil-inhabiting chlamydospores survive for years in soil, invading fine roots and blocking water vessels.',
    favorableConditions:
      'Warm soil temperatures (26–32°C), acidic light sandy soils, ammonium nitrogen overload, and nematode root injury.',
    earlyWarningSigns:
      'Single-sided yellowing of lower leaves plus dark chocolate-brown wood inside split lower stems (WITHOUT milky bacterial ooze in water).',
    prevention:
      'Select Fusarium-resistant ("F" / "Fol") hybrids; maintain soil pH 6.5–7.0 and nitrate-balanced nutrition.',
    organicControl:
      'Solarize nursery and raised beds; incorporate Trichoderma harzianum + Pseudomonas fluorescens + Neem cake around root zone at transplanting.',
    managementPractices:
      'Rotate away from tomato for 3–4 years and avoid moving contaminated farm implements.',
    chemicalControl: `Preventive nursery & transplant root drench with Carbendazim or Copper Oxychloride only slows initial spread in seedbeds; resistant varieties + bio-agents remain primary defense. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Nitrogen/Mg lack yellows lower leaves uniformly without internal brown vascular wood inside split stems; Bacterial wilt stays green and oozes milky threads.',
    whenToSeekExpertAdvice:
      'Use the stem-split + water-glass ooze test and confirm with KVK whether wilt is Fusarium or Ralstonia before buying next-season seeds.',
    similarIssues: ['tomato-bacterial-wilt', 'early-blight-tomato'],
  },
  {
    id: 'tomato-leaf-curl-virus',
    name: 'Tomato Leaf Curl Virus (ToLCV)',
    scientificName: 'Tomato leaf curl New Delhi / Karnataka virus (Begomovirus)',
    type: 'Disease',
    categoryGroup: 'Viral / Phytoplasma Disease',
    crop: 'Tomato',
    affectedCrops: ['Tomato'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'leaf-curl-virus',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Severe statewide problem in Summer & dry Kharif Karnataka (Kolar, Mandya, Belagavi)',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Severe stunting, upward or downward curling, crinkling, puckering, yellowing along leaf margins, shortened internodes giving bushy "bonsai" tops, and almost zero fruit set.',
    causes:
      'Virus transmitted persistently exclusively by Whiteflies (Bemisia tabaci); NOT spread by seed or touching.',
    favorableConditions:
      'Hot dry weather (28–38°C) favoring whitefly breeding, uncovered nurseries, and proximity to old infected tomato/chilli/okra crops.',
    earlyWarningSigns:
      'Whiteflies lifting off when shaking seedlings plus puckered tiny new crown leaves within 3 weeks of transplanting.',
    prevention:
      'Grow ToLCV-tolerant hybrids (e.g., Arka Rakshak, Arka Samrat, Sankranthi, Vybhav); strictly raise seedlings inside 40-mesh insect-proof net houses!',
    organicControl:
      'Mulch raised beds with silver-black plastic (repels flying whiteflies!); plant 2 barrier rows of maize/sorghum 15 days before transplanting; install yellow sticky traps (15/acre) and spray 5% NSKE.',
    managementPractices:
      'Rogue infected plants in the first 35 days immediately and keep fields free of Parthenium/Datura weeds.',
    chemicalControl: `Viruses CANNOT be cured chemically! Control whitefly vectors carefully using labeled Imidacloprid / Thiamethoxam / Diafenthiuron / Spiromesifen rotated to avoid resistance. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Broad mite or Boron deficiency can deform growing tips, but ToLCV shows crisp bright-yellow leaf borders, thickened veins, and complete bushy stunting.',
    whenToSeekExpertAdvice:
      'Switch to IIHR ToLCV-resistant varieties through KVK if summer crops consistently suffer >20% infection.',
    similarIssues: ['tomato-whiteflies', 'chilli-leaf-curl'],
  },
  {
    id: 'tomato-anthracnose',
    name: 'Tomato Anthracnose (Ripe Fruit Rot)',
    scientificName: 'Colletotrichum coccodes / C. gloeosporioides',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Chilli'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'anthracnose',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Monsoon & post-monsoon staked/unstaked tomato belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Small circular depressed water-soaked spots on ripening red fruits that enlarge with concentric dark centers and salmon-pink sticky spore rings in humid weather.',
    causes:
      'Soil-borne fungal spores splash onto lower fruits hanging near ground; infection starts quietly on green fruits and erupts once fruits turn red.',
    favorableConditions:
      'Warm wet rains (25–30°C), unstaked sprawling vines touching wet soil, and over-ripe harvesting.',
    earlyWarningSigns:
      'Sunken watery round dimples appearing just as fruits transition from green to pink.',
    prevention:
      'Stake vines well off the soil, use plastic/straw mulch, and harvest fruits cleanly at breaker/pink stage before over-ripening.',
    organicControl:
      'Rotate crops 2–3 years; remove and bury rotting fallen fruits; spray Copper or bio-fungicides preventively before monsoon.',
    managementPractices:
      'Handle picked crates gently and avoid packing damp wet fruits.',
    chemicalControl: `Where rains threaten ripening pickings, apply CIBRC-approved Azoxystrobin or Mancozeb or Chlorothalonil strictly honoring waiting period (PHI) before harvest! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Blossom End Rot (Calcium deficiency) forms a single flat leathery black patch ONLY at the bottom blossom tip; Anthracnose makes multiple sunken watery spots anywhere on red fruit skin.',
    whenToSeekExpertAdvice:
      'Consult agronomist on short-PHI protectants if continuous rains hit multi-flush harvesting.',
    similarIssues: ['chilli-anthracnose', 'early-blight-tomato'],
  },
  {
    id: 'tomato-septoria-leaf-spot',
    name: 'Septoria Leaf Spot',
    scientificName: 'Septoria lycopersici',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Tomato',
    affectedCrops: ['Tomato'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'early-blight',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Humid Kharif & cool plateau tomato districts of Karnataka',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Numerous tiny circular spots (2–4 mm) with light grey/tan centers, dark brown borders, and tiny black pinhead pycnidia dots visible inside centers, causing severe lower-upward leaf yellowing and drop.',
    causes:
      'Overwintering spores on solanaceous weeds (horse nettle/nightshade) and old tomato vines spread via rain splash.',
    favorableConditions:
      'Moderate warm wet conditions (20–25°C) with prolonged dew or overhead watering.',
    earlyWarningSigns:
      'Peppery small circular grey-centered spots on bottom leaves right after fruit set.',
    prevention:
      'Stake plants, mulch soil, prune lower touching leaves, and use drip rather than overhead sprinklers.',
    organicControl:
      'Copper-based preventive sprays and removal of infected bottom foliage early.',
    managementPractices:
      'Burn or deep-compost diseased plant haulms after final harvest.',
    chemicalControl: `Spray Mancozeb 75% WP or Chlorothalonil or Copper Oxychloride per label and PHI when lower foliage shows expanding small grey spots. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Spots stay much smaller (2–4 mm) with pale grey centers and black pinpoint fruiting bodies compared to Early Blight’s large 1–2 cm target-board rings.',
    whenToSeekExpertAdvice:
      'Consult KVK if foliage loss exposes fruits to severe sunscald.',
    similarIssues: ['early-blight-tomato', 'tomato-late-blight'],
  },
  {
    id: 'tomato-powdery-mildew',
    name: 'Powdery Mildew of Tomato',
    scientificName: 'Leveillula taurica / Oidium neolycopersici',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Chilli'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'powdery-mildew',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Polyhouse & dry winter/summer plateau tomato belts (Kolar, Bengaluru, Pune)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'White flour-like powdery spots on upper leaves OR pale yellow angular patches on upper leaves with faint white powder underneath (Leveillula), leading to brittle leaf drying.',
    causes:
      'Windborne conidia germinate readily in dry air combined with humid morning microclimates.',
    favorableConditions:
      'Dry warm days (22–30°C) with cool humid nights, shaded canopies, and polyhouses.',
    earlyWarningSigns:
      'Pale yellowish blotches on middle leaves with whitish powdery sheen underneath.',
    prevention:
      'Prune dense side shoots for ventilation; avoid excessive nitrogen; keep greenhouse vents clean.',
    organicControl:
      'Spray Wettable Sulphur 80% WP (in morning/evening below 30°C) or Potassium Bicarbonate / Neem oil early.',
    managementPractices:
      'Scout older leaves weekly during dry winter-to-summer transitions.',
    chemicalControl: `Rotate labeled systemic options like Azoxystrobin, Myclobutanil, or Wettable Sulphur per label and PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Manganese/Magnesium interveinal yellowing lacks any dusty white fungal spore powder underneath.',
    whenToSeekExpertAdvice:
      'Consult horticulture officer if powdery mildew spreads rapidly inside protected polyhouses.',
    similarIssues: ['chilli-powdery-mildew', 'early-blight-tomato'],
  },

  // ================= TOMATO PESTS (7) =================
  {
    id: 'tomato-fruit-borer',
    name: 'Tomato Fruit Borer',
    scientificName: 'Helicoverpa armigera',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Chilli', 'Maize'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'tomato-fruit-borer',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Statewide across Karnataka tomato belts (Kolar, Chikkaballapur, Belagavi, Haveri)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Greenish/brownish striped caterpillars bore neat circular holes into green and ripening tomatoes, sticking half their body outside while hollowing out wet rotting fruit pulp.',
    causes:
      'Nocturnal moths lay single pearly-white spherical eggs on young flower buds and upper leaves.',
    favorableConditions:
      'Warm weather at peak flowering and fruiting, especially near chickpea, pigeonpea, or cotton fields.',
    earlyWarningSigns:
      'Eggs on upper tender leaflets, flower buds chewed off, or >5 moths/trap/night.',
    prevention:
      'Plant African Tall Marigold (yellow-flowered) as a TRAP CROP (1 row marigold per 16 rows tomato, transplanted 15 days earlier so marigold blooms lure moths!).',
    organicControl:
      'Install pheromone traps (5/acre) + bird perches; release Trichogramma chilonis; spray HaNPV (250 LE/acre) or Bacillus thuringiensis (Bt) + 5% NSKE at initial egg/young-larva stage.',
    managementPractices:
      'Collect and destroy bored fruits cleanly at every picking instead of dropping them in alleys.',
    chemicalControl: `Above 1 larva/10 plants, rotate selective larvicides respecting short tomato PHI: Chlorantraniliprole 18.5% SC, Flubendiamide, Indoxacarb, or Spinosad per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Blossom End Rot or bird pecks, Fruit Borer always makes clean round drill holes with wet larval excreta inside.',
    whenToSeekExpertAdvice:
      'Consult KVK on resistance rotation if caterpillars survive sprays.',
    similarIssues: ['tomato-tuta-absoluta', 'chilli-fruit-borers'],
  },
  {
    id: 'tomato-whiteflies',
    name: 'Tomato Whiteflies',
    scientificName: 'Bemisia tabaci',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Chilli'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'whiteflies',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kolar, Bengaluru, Tumakuru, Belagavi & hot summer tomato districts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Clouds of tiny snow-white insects flutter up when plants are shaken; nymphs suck underside leaf sap causing yellowing, sticky honeydew, black sooty mold, uneven fruit ripening, and deadly Tomato Leaf Curl Virus (ToLCV).',
    causes:
      'Broad host range spanning okra, cotton, brinjal, and weeds; builds huge populations rapidly in dry heat.',
    favorableConditions:
      'Hot dry weather (28–38°C), dusty fields, and synthetic pyrethroid sprays destroying natural Encarsia parasitoids.',
    earlyWarningSigns:
      'Count whiteflies caught on yellow sticky traps and inspect underside of young leaves.',
    prevention:
      'Raise nurseries inside 40-mesh insect nets; lay silver-black plastic mulch and grow 2 border rows of maize/bajra.',
    organicControl:
      'Install yellow sticky traps (15–20/acre); spray Neem oil / Azadirachtin 5 ml/L or Beauveria bassiana / Lecanicillium lecanii directed under leaves.',
    managementPractices:
      'Destroy old finished tomato/brinjal crops immediately after final harvest instead of leaving whitefly nurseries standing!',
    chemicalControl: `Avoid pyrethroids! Above threshold, rotate CIBRC-approved Diafenthiuron, Pyriproxyfen, Spiromesifen, or Flonicamid aiming upward under leaves per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Silvering or blotchy fruit ripening mimics Potash deficiency, but tiny white adults and scale-like nymphs under leaves confirm Whitefly.',
    whenToSeekExpertAdvice:
      'Seek KVK guidance on resistance rotation during summer ToLCV peaks.',
    similarIssues: ['tomato-leaf-curl-virus', 'chilli-whiteflies'],
  },
  {
    id: 'tomato-thrips',
    name: 'Tomato Thrips',
    scientificName: 'Thrips palmi / Frankliniella schultzei',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Onion', 'Chilli'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'thrips',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kolar, Chikkaballapur, Haveri & dryland tomato tracts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Silvery bronze scarred streaks with tiny black fecal specks under leaves, upward leaf-margin curling, scarred rough rings on young fruits, and deadly **Tomato Spotted Wilt / Groundnut Bud Necrosis Tospovirus** (bronzed dead tips!).',
    causes:
      'Tiny slender fringed insects rasp leaf skin and suck sap, spreading Tospoviruses rapidly in hot dry spells.',
    favorableConditions:
      'Warm dry winds (27–35°C), water stress, and adjacent onion or groundnut harvests.',
    earlyWarningSigns:
      'Silvery sheen on lower/middle leaves and tiny fast-crawling straw/dark bugs in flowers and young buds.',
    prevention:
      'Use silver reflective mulch, border maize barriers, and avoid planting right beside freshly harvested onion/groundnut fields.',
    organicControl:
      'Install blue sticky traps (15/acre); spray 5% NSKE, Neem oil, or Beauveria bassiana in evening.',
    managementPractices:
      'Maintain steady drip moisture (dry stressed plants attract thrips strongly!).',
    chemicalControl: `When thrips exceed 5/flower or bronzing viruses appear, rotate Spinosad, Fipronil, or Cyantraniliprole per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Bronzed dead growing tips resemble Boron/Calcium lack or scorching, but silver leaf rasping and blue-trap catches reveal thrips.',
    whenToSeekExpertAdvice:
      'Contact IIHR/KVK if purple-bronze shoot tip dieback (Tospovirus) spreads across seedlings.',
    similarIssues: ['groundnut-bud-necrosis', 'chilli-thrips'],
  },
  {
    id: 'tomato-aphids',
    name: 'Tomato Aphids',
    scientificName: 'Myzus persicae / Aphis gossypii',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Chilli'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'aphids',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Cool Rabi & mild plateau tomato districts',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Soft green/blackish aphids cluster densely on tender terminal shoots, flower stems, and leaf undersides causing downward curling, sticky honeydew, black sooty mold, and transmission of Cucumber Mosaic / Potato Virus Y.',
    causes:
      'Winged migrants colonize tender lush shoots and give birth rapidly to live young.',
    favorableConditions:
      'Mild temperatures (18–26°C), cloudy calm days, and high nitrogen fertilization.',
    earlyWarningSigns:
      'Ant trails running up tomato stakes toward tender shoot tips and curled young leaflets.',
    prevention:
      'Use 40-mesh nursery nets, silver reflective mulch, and balanced nitrogen.',
    organicControl:
      'Conserve ladybird beetles & hoverflies; spray horticultural insecticidal soap, Neem oil (5 ml/L), or Lecanicillium lecanii.',
    managementPractices:
      'Remove heavily infested weeds like pigweed and nightshade along field edges.',
    chemicalControl: `Only if natural predators are scarce and shoots curl heavily, spot-spray Imidacloprid 17.8% SL or Flonicamid per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Curled shoots without bugs might mimic herbicide or Zn lack, whereas Aphids sit visibly in sticky colonies under tips.',
    whenToSeekExpertAdvice:
      'Consult agronomist if shoestring/fern-leaf viral symptoms follow aphid invasion.',
    similarIssues: ['tomato-whiteflies', 'chilli-aphids'],
  },
  {
    id: 'tomato-leaf-miner',
    name: 'Serpentine Leaf Miner',
    scientificName: 'Liriomyza trifolii',
    type: 'Pest',
    categoryGroup: 'Leaf-Mining Pest',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Onion', 'Groundnut'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'leaf-miner',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kolar, Bengaluru, Belagavi & intensive irrigated vegetable clusters',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Tiny translucent yellow maggots tunnel inside leaf tissue creating winding white serpentine snake-like trails on leaves, reducing photosynthesis and drying lower foliage.',
    causes:
      'Minute black-and-yellow flies puncture leaves to feed and insert eggs inside the epidermis.',
    favorableConditions:
      'Warm dry weather (25–32°C) and overuse of contact sprays that eliminate beneficial parasitic wasps.',
    earlyWarningSigns:
      'White squiggly lines starting on cotyledons and lower leaves.',
    prevention:
      'Inspect seedlings carefully before transplanting; pluck and destroy mined lower cotyledons/leaves early.',
    organicControl:
      'Install yellow sticky traps for adult flies and spray Neem Seed Kernel Extract (5% NSKE) or Azadirachtin (effective systemic botanical against tiny maggots inside mines!).',
    managementPractices:
      'Conserve natural eulophid parasitoids by avoiding broad-spectrum sprays in the first 30 days.',
    chemicalControl: `Usually suppressed naturally by Neem + parasitoids! Only if >30% foliage is mined, use translaminar Abamectin or Cyantraniliprole per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Distinguish sharply from **Tuta absoluta**: Serpentine Leaf Miner makes narrow winding white tunnels (never wide transparent blotches with black droppings, and never bores into fruits!).',
    whenToSeekExpertAdvice:
      'Verify with KVK immediately whether tunnels are harmless Serpentine Leaf Miner OR destructive Tuta absoluta!',
    similarIssues: ['tomato-tuta-absoluta', 'onion-leaf-miner'],
  },
  {
    id: 'tomato-red-spider-mites',
    name: 'Red Spider Mites',
    scientificName: 'Tetranychus urticae',
    type: 'Pest',
    categoryGroup: 'Mite Pest',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Chilli'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'spider-mites',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Hot dry summer tomato & polyhouse zones across Karnataka & Maharashtra',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Tiny pinpoint yellow/white stippling speckles on upper leaves turning bronzed/silvery dry, with fine silken webbing underneath leaves and tiny red/amber 8-legged mites visible under a 10× lens.',
    causes:
      'Hot dusty winds carry silk-spinning mites onto plants; synthetic pyrethroids kill predatory mites causing explosive outbreaks.',
    favorableConditions:
      'Hot, dry, dusty conditions (>30°C, <50% RH) and moisture stress.',
    earlyWarningSigns:
      'Dull dusty bronze stippling on upper side of older leaves + fine cobwebs underneath.',
    prevention:
      'Keep plants well-irrigated during summer heat; wet dusty farm paths and avoid pyrethroid insecticides.',
    organicControl:
      'High-pressure plain water spray underneath leaves breaks webs; spray Wettable Sulphur (below 30°C), Neem oil, or horticultural soap.',
    managementPractices:
      'Remove heavily webbed old lower leaves carefully.',
    chemicalControl: `Insecticides (like Imidacloprid) do NOT kill mites! Use a registered specific acaricide such as Spiromesifen 22.9% SC, Fenpyroximate, or Propargite strictly targeting leaf undersides per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Upper-leaf speckled yellowing mimics Magnesium/Manganese deficiency or drought scorch; inspect leaf underside with a magnifying lens for crawling mites and silky webs.',
    whenToSeekExpertAdvice:
      'Consult polyhouse specialist if mites flare after repeated insecticide sprays.',
    similarIssues: ['chilli-spider-mites', 'chilli-broad-mites'],
  },
  {
    id: 'tomato-tuta-absoluta',
    name: 'South American Tomato Pinworm (Tuta absoluta)',
    scientificName: 'Tuta absoluta',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Tomato',
    affectedCrops: ['Tomato', 'Potato', 'Brinjal'],
    cropImage: '/assets/crops/tomato.jpg',
    specimenKey: 'tuta-absoluta',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kolar, Chikkaballapur, Bengaluru, Belagavi, Pune — major quarantine invasive pest!',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Wide irregular transparent papery blotch mines between leaf surfaces filled with dark black frass granules, terminal bud boring, and pinpoint holes under fruit calyx followed by messy internal tunneling.',
    causes:
      'Small nocturnal silvery-grey moths reproduce continuously (10–12 generations/year) and survive in un-destroyed crop residues & plastic crates.',
    favorableConditions:
      'Warm dry polyhouse or open-field conditions (20–32°C) and continuous tomato cropping.',
    earlyWarningSigns:
      'Install Tuta pheromone delta/water traps from transplanting day 1! >20 moths/trap/week signals urgent intervention.',
    prevention:
      'Use 40-mesh net nurseries, sanitize reused mandi plastic crates, and NEVER leave leftover tomato vines standing after harvest.',
    organicControl:
      'Mass trapping via Tuta pheromone water traps (15–20/acre) + light traps; release Trichogramma achaeae; spray Azadirachtin (1500 ppm) + Bacillus thuringiensis (Bt) early.',
    managementPractices:
      'Pick and bury blotched leaves and pin-holed fruits in deep pits.',
    chemicalControl: `Tuta develops resistance fast! Rotate strictly across IRAC groups per IIHR/KVK protocol (Chlorantraniliprole, Spinosad, Emamectin Benzoate, or Indoxacarb) honoring tomato PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike narrow winding Serpentine Leaf Miner tunnels, Tuta creates large transparent **blotch pockets** containing dark black pellet frass AND bores into green fruits.',
    whenToSeekExpertAdvice:
      'Contact IIHR/KVK immediately upon first fruit-calyx pinhole or blotch mine to calibrate pheromone mass-trapping density.',
    similarIssues: ['tomato-leaf-miner', 'tomato-fruit-borer'],
  },

  // ================= ONION DISEASES (6) =================
  {
    id: 'onion-purple-blotch',
    name: 'Purple Blotch of Onion',
    scientificName: 'Alternaria porri',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Onion',
    affectedCrops: ['Onion'],
    cropImage: '/assets/crops/onion.jpg',
    specimenKey: 'early-blight',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Gadag, Dharwad, Vijayapura, Chitradurga & Maharashtra Kharif/Rabi onion',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Small water-soaked whitish specks on hollow tubular leaves expand into elongated sunken purple-centered lesions with concentric dark rings and bright yellow margins, causing leaves to girdle and break.',
    causes:
      'Seed- and debris-borne conidia splash onto waxy onion leaves, often entering through Onion Thrips feeding scars!',
    favorableConditions:
      'Warm humid weather (25–30°C, >80% RH), morning dew, rainy Kharif conditions, and heavy thrips injury.',
    earlyWarningSigns:
      'White tiny spots turning purplish-brown on older outer onion blades right after rainy/dewy nights.',
    prevention:
      'Follow 3-year rotation with cereals; raise seedlings on raised drained beds; treat seed with Thiram/Carbendazim and ALWAYS control thrips concurrently.',
    organicControl:
      'Spray Trichoderma/Pseudomonas preventively; add a **non-ionic sticker/spreader** to EVERY onion spray so droplets cling to vertical waxy leaves!',
    managementPractices:
      'Avoid overhead irrigation and excess nitrogen late in the season.',
    chemicalControl: `At earliest purple specks, rotate CIBRC-approved Mancozeb 75% WP, Azoxystrobin + Tebuconazole, or Difenoconazole **mixed with a sticker** per label & PHI! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Thrips feeding leaves silvery rasping patches and tip burn without dark purplish sunken rings.',
    whenToSeekExpertAdvice:
      'Contact KVK/DOGR if purple blotch threatens bulb bulking during continuous Kharif rains.',
    similarIssues: ['onion-stemphylium-blight', 'onion-thrips'],
  },
  {
    id: 'onion-downy-mildew',
    name: 'Downy Mildew of Onion',
    scientificName: 'Peronospora destructor',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Onion',
    affectedCrops: ['Onion'],
    cropImage: '/assets/crops/onion.jpg',
    specimenKey: 'downy-mildew',
    severity: 'High',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Cool foggy Rabi & hill-valley onion belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Pale green elongated patches on older leaves covered in fine purplish-violet fuzzy mold during cool dewy mornings; affected leaf tips droop, turn papery yellow, and collapse.',
    causes:
      'Water-mold oospores survive in soil/bulbs; airborne sporangia spread rapidly during cool humid nights.',
    favorableConditions:
      'Cool temperatures (10–20°C), >90% humidity, heavy morning fog/dew, and close planting.',
    earlyWarningSigns:
      'Velvety greyish-violet fuzz visible early at sunrise on pale elongated leaf blotches.',
    prevention:
      'Plant clean disease-free sets/seed, widen row spacing for airflow, and keep drainage clean.',
    organicControl:
      'Avoid evening irrigation; spray Copper Hydroxide/Bordeaux preventively during prolonged winter fog.',
    managementPractices:
      'Never leave volunteer onion bulbs in the field after harvest.',
    chemicalControl: `Apply translaminar anti-oomycete sprays such as Metalaxyl-M + Mancozeb, Dimethomorph + Mancozeb, or Cymoxanil + Mancozeb with sticker per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike plain frost tip-burn, downy mildew exhibits unmistakable pale purplish-grey velvet spore fuzz on cool misty mornings.',
    whenToSeekExpertAdvice:
      'Consult local horticulture officer during prolonged January–February fog.',
    similarIssues: ['onion-purple-blotch', 'onion-stemphylium-blight'],
  },
  {
    id: 'onion-stemphylium-blight',
    name: 'Stemphylium Leaf Blight',
    scientificName: 'Stemphylium vesicarium',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Onion',
    affectedCrops: ['Onion'],
    cropImage: '/assets/crops/onion.jpg',
    specimenKey: 'brown-spot',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Dharwad, Gadag, Bagalkot, Nashik & North Indian Rabi seed-onion crops ("Twister/Blight" complex)',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Small light-yellow to brown water-soaked spots on sunny side of leaves and flower stalks that elongate rapidly into dark olive-brown/black velvety streaks, killing leaf tips backward.',
    causes:
      'Fungal spores colonize dead leaf tips, thrips injury, and purple blotch scars.',
    favorableConditions:
      'Warm humid weather (20–30°C), heavy dew >12 hours, and thrips/purple blotch stress.',
    earlyWarningSigns:
      'Olive-black dusty spore growth developing on dying yellow leaf tips and seed umbel stalks.',
    prevention:
      'Manage thrips early, avoid excessive nitrogen, and plant on well-drained raised beds.',
    organicControl:
      'Spray Trichoderma viride / Neem formulations + sticker; cure and clean crop residue thoroughly after harvest.',
    managementPractices:
      'Always manage Stemphylium + Purple Blotch + Thrips together as a combined foliar complex.',
    chemicalControl: `Rotate labeled Tebuconazole, Azoxystrobin, Difenoconazole, or Mancozeb with non-ionic sticker at 10–14 day intervals when dew persists. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Often misdiagnosed as simple "leaf tip drying" from heat or Potash lack, until dark olive-black spore coatings appear on dead leaf segments.',
    whenToSeekExpertAdvice:
      'Contact DOGR/KVK immediately if onion seed stalks begin bending and snapping in seed-production plots.',
    similarIssues: ['onion-purple-blotch', 'onion-iris-yellow-spot'],
  },
  {
    id: 'onion-basal-rot',
    name: 'Fusarium Basal Rot of Onion',
    scientificName: 'Fusarium oxysporum f. sp. cepae',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Onion',
    affectedCrops: ['Onion'],
    cropImage: '/assets/crops/onion.jpg',
    specimenKey: 'fusarium-blight',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Warm Rabi/Late-Kharif onion & Chawl storage belts',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Leaf tips yellow and die back progressively downward; roots rot away dark pink/brown leaving a soft watery-brown rot at the bulb basal plate covered in whitish-pink cottony mold during field or Chawl storage.',
    causes:
      'Soil-borne fungus enters through Onion Maggot wounds, transplanting damage, or warm damp bulb bases.',
    favorableConditions:
      'Warm soil temperatures (25–32°C), continuous onion cultivation, and improper curing before storage.',
    earlyWarningSigns:
      'Leaves yellowing from tip down and plants lifting easily with almost zero white healthy roots attached.',
    prevention:
      'Rotate away from onion/garlic for 3–4 years; dip seedling roots in Trichoderma/Carbendazim before transplanting; stop irrigation 12–15 days prior to harvest.',
    organicControl:
      'Soil enrichment with Trichoderma harzianum + Neem cake; solarize nursery beds.',
    managementPractices:
      'Shade-cure harvested bulbs 10–15 days cleanly and discard ANY soft/bruised bulbs before putting into storage Chawls.',
    chemicalControl: `Field spraying does NOT reach bulb basal plates! Pre-transplant seedling root dip in Carbendazim 50% WP + Pseudomonas/Trichoderma and controlling onion maggots are primary safeguards. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Nitrogen lack yellows outer tips too, but pulling the plant reveals pink-brown rotting root plates instead of crisp white roots.',
    whenToSeekExpertAdvice:
      'Consult KVK if >10% stored bulbs rot within 1 month of Chawl storage.',
    similarIssues: ['onion-maggot', 'onion-smut'],
  },
  {
    id: 'onion-smut',
    name: 'Onion Smut',
    scientificName: 'Urocystis cepulae',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Onion',
    affectedCrops: ['Onion'],
    cropImage: '/assets/crops/onion.jpg',
    specimenKey: 'loose-smut',
    severity: 'Medium',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Direct-seeded cool soil onion nurseries & temperate pockets',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Dark thickened elongated blisters beneath the skin of emerging seedling cotyledons and young leaves, bursting open to release black soot-like spore powder and killing or distorting young plants.',
    causes:
      'Soil-borne teliospores ONLY infect tiny direct-sown onion seedlings during the first 2–3 weeks before first true leaf hardens.',
    favorableConditions:
      'Cool moist seedbed soils (10–22°C) during direct-seeded germination.',
    earlyWarningSigns:
      'Raised dark lead-colored streaks along tiny emerging seedling loops.',
    prevention:
      'Transplant healthy 45-day raised-bed seedlings (older transplants are immune!) rather than direct-seeding into contaminated soil.',
    organicControl:
      'Solarize nursery beds, practice 4-year crop rotation, and burn/dispose infected seedlings cleanly.',
    managementPractices:
      'Keep nursery seedbeds separate from main production fields.',
    chemicalControl: `Pre-sowing seed treatment with Carboxin + Thiram or Carbendazim protects vulnerable germinating seedlings in endemic direct-seeded soils. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Cannot be confused with nutrient deficiency due to raised black soot-filled blisters splitting open on seedlings.',
    whenToSeekExpertAdvice:
      'Switch to clean raised-bed transplanting with KVK guidance if direct-sown nurseries fail.',
    similarIssues: ['onion-basal-rot', 'onion-downy-mildew'],
  },
  {
    id: 'onion-iris-yellow-spot',
    name: 'Iris Yellow Spot Virus (IYSV)',
    scientificName: 'Iris yellow spot orthotospovirus (IYSV)',
    type: 'Disease',
    categoryGroup: 'Viral / Phytoplasma Disease',
    crop: 'Onion',
    affectedCrops: ['Onion'],
    cropImage: '/assets/crops/onion.jpg',
    specimenKey: 'leaf-curl-virus',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Gadag, Dharwad, Bagalkot & Maharashtra seed-onion and dry-season belts',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Striking straw-colored to bleached-white diamond-shaped or spindle-shaped eye-spots with green islands inside the center on onion leaves and especially seed-bearing scapes (flower stalks), causing stalks to lodge.',
    causes:
      'Tospovirus transmitted strictly by Onion Thrips (Thrips tabaci); NOT seed-borne.',
    favorableConditions:
      'Hot dry weather driving high Onion Thrips outbreaks and volunteer onion plants.',
    earlyWarningSigns:
      'Diamond-shaped dry bleached "bull’s-eye" patches on flower stalks and leaves alongside thrips.',
    prevention:
      'Eliminate volunteer onions and overwintered cull piles; plant barrier maize/sorghum rows around fields.',
    organicControl:
      'Control Onion Thrips relentlessly using blue sticky traps, overhead sprinkler misting (washes thrips), and 5% NSKE.',
    managementPractices:
      'Maintain even soil moisture and avoid planting new nurseries downwind of mature onion fields.',
    chemicalControl: `No chemical cures the virus! Rotate thrips-specific insecticides (Fipronil / Spinosad / Carbosulfan with sticker) when thrips count reaches 15–20/plant per KVK advisory. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Purple Blotch (dark purple rings) or Stemphylium (black velvety spores), IYSV lesions look bleached straw-white and diamond-shaped with a surviving green dot inside.',
    whenToSeekExpertAdvice:
      'Alert DOGR/KVK when diamond spots appear on seed-crop flower stalks.',
    similarIssues: ['onion-thrips', 'onion-stemphylium-blight'],
  },

  // ================= ONION PESTS (4) =================
  {
    id: 'onion-thrips',
    name: 'Onion Thrips',
    scientificName: 'Thrips tabaci',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Onion',
    affectedCrops: ['Onion', 'Chilli', 'Tomato'],
    cropImage: '/assets/crops/onion.jpg',
    specimenKey: 'thrips',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Number-one onion pest across Karnataka (Gadag, Dharwad, Chitradurga) & Maharashtra',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Leaves develop silvery-white shiny rasped blotches, curl inward, twist, and wither from tips down; bulbs remain undersized (<40% yield loss) and get secondary Purple Blotch and IYSV.',
    causes:
      'Minute fast-moving yellow-brown slender insects hide deep inside tight central leaf axils where sprays barely reach.',
    favorableConditions:
      'Hot dry weather (25–35°C), dry winds, and lack of rain.',
    earlyWarningSigns:
      'Part central green leaves gently and inspect the white inner neck base for wriggling tiny yellow nymphs (>15–20 thrips/plant).',
    prevention:
      'Plant 2 thick barrier rows of Maize around onion plots 3 weeks prior to transplanting (blocks windborne thrips!); irrigate via overhead micro-sprinklers which physically wash thrips.',
    organicControl:
      'Place blue sticky traps (15/acre); spray Neem oil (5 ml/L) + **sticker**, or Beauveria bassiana / Lecanicillium lecanii directed down into leaf necks.',
    managementPractices:
      'Maintain consistent moisture (dry stressed onions suffer worst!) and clean up crop cull piles.',
    chemicalControl: `Above 20–30 thrips/plant, rotate CIBRC-approved Fipronil 5% SC, Spinosad 45% SC, or Lambda-cyhalothrin + **sticker** aiming into central whorl per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Often misread as sunburn or moisture stress until leaves look silver-white and curling reveals live yellow insects deep inside the neck.',
    whenToSeekExpertAdvice:
      'Consult KVK on resistance rotation if Fipronil/pyrethroids no longer knock down populations.',
    similarIssues: ['onion-purple-blotch', 'onion-iris-yellow-spot'],
  },
  {
    id: 'onion-maggot',
    name: 'Onion Maggot',
    scientificName: 'Delia antiqua',
    type: 'Pest',
    categoryGroup: 'Soil / Root Pest',
    crop: 'Onion',
    affectedCrops: ['Onion'],
    cropImage: '/assets/crops/onion.jpg',
    specimenKey: 'leaf-miner',
    severity: 'Medium',
    isKarnatakaPriority: false,
    karnatakaRegions: 'Cool Northern & Hill onion belts; sporadic in wet soils',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Seedlings wilt, turn pale yellow, and collapse cleanly; pulling damaged bulbs reveals small creamy-white legless maggots boring into the base and triggering foul watery soft rot.',
    causes:
      'Greyish flies attracted to decaying onion smell and raw organic manure lay eggs in soil cracks next to bulb necks.',
    favorableConditions:
      'Cool wet soils (15–22°C), raw un-decomposed manure, and bruised decaying culls left in fields.',
    earlyWarningSigns:
      'Floppy yellowing seedlings snapping right at the soil line.',
    prevention:
      'Use ONLY well-rotted FYM applied weeks before planting; rotate away from onion/garlic; remove damaged bulbs cleanly.',
    organicControl:
      'Apply Neem cake (100 kg/acre) into beds during land prep and keep field clean of rotting bulbs.',
    managementPractices:
      'Avoid damaging bulb bases during hand weeding.',
    chemicalControl: `Apply soil drench/granular Chlorpyrifos or Fipronil around root zones ONLY where confirmed active maggot infestations appear in endemic fields per label. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Mimics Fusarium Basal Rot externally, but cutting the bulb exposes white wriggling maggots rather than dry pink fungal mold.',
    whenToSeekExpertAdvice:
      'Seek KVK verification before soil application if damping-off vs maggot damage is unclear.',
    similarIssues: ['onion-basal-rot', 'onion-cutworms'],
  },
  {
    id: 'onion-cutworms',
    name: 'Onion Cutworms',
    scientificName: 'Agrotis ipsilon',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Onion',
    affectedCrops: ['Onion', 'Potato', 'Tomato'],
    cropImage: '/assets/crops/onion.jpg',
    specimenKey: 'cutworms',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Transplanted onion & potato belts across Karnataka and North India',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Newly transplanted seedlings are cleanly snipped right at ground level overnight and dragged partially into soil cracks, leaving greasy slate-grey caterpillars coiled near the base when dug lightly.',
    causes:
      'Nocturnal moths lay eggs on moist weeds; plump hairless caterpillars shelter underground by day and cut seedlings at night.',
    favorableConditions:
      'Heavy weed growth before planting, moist cloddy soil, and flood-irrigated beds.',
    earlyWarningSigns:
      'Freshly felled green leaves lying on soil at dawn with no foliar chewing marks.',
    prevention:
      'Deep summer ploughing exposes pupae to birds; plow weeds cleanly 3 weeks prior to transplanting.',
    organicControl:
      'Hand-collect coiled grey larvae around freshly cut plants early morning! Flood irrigation drives cutworms to surface for insectivorous birds; apply Metarhizium/Neem cake around root collars.',
    managementPractices:
      'Use poisoned-free or safer bran-molasses physical monitoring traps if heavy.',
    chemicalControl: `If >5% freshly cut seedlings occur overnight, drench soil collars in late evening with labeled Chlorpyrifos or spray Lambda-cyhalothrin at plant bases per KVK advisory. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Physical stem cutting at ground level overnight; digging 2–3 cm beside the cut seedling reveals the coiled C-shaped grey larva.',
    whenToSeekExpertAdvice:
      'Consult agronomist if cutworms wipe out >10% transplanted stand.',
    similarIssues: ['onion-maggot', 'wheat-armyworms'],
  },
  {
    id: 'onion-leaf-miner',
    name: 'Onion Leaf Miner',
    scientificName: 'Liriomyza huidobrensis / L. cepae',
    type: 'Pest',
    categoryGroup: 'Leaf-Mining Pest',
    crop: 'Onion',
    affectedCrops: ['Onion', 'Tomato'],
    cropImage: '/assets/crops/onion.jpg',
    specimenKey: 'leaf-miner',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Intensive vegetable clusters of Karnataka & Maharashtra',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Irregular pale whitish winding galleries mined inside hollow green onion leaves, causing leaf tips to shrivel and letting fungal Purple Blotch enter.',
    causes:
      'Tiny flies puncture leaf skin with white feeding dots and insert eggs beneath epidermis.',
    favorableConditions:
      'Warm weather and frequent contact spraying that eliminates natural parasitic wasps.',
    earlyWarningSigns:
      'Clusters of tiny white puncture dots followed by winding translucent leaf mines.',
    prevention:
      'Avoid broad-spectrum early spraying; remove heavily mined nursery seedlings.',
    organicControl:
      'Yellow sticky cards (15/acre) and spraying 5% Neem Seed Kernel Extract (Azadirachtin).',
    managementPractices:
      'Keep fields weed-free around borders.',
    chemicalControl: `Rarely requires chemical spraying; only in extreme outbreaks (>30% leaves heavily mined early), apply translaminar Cyantraniliprole or Abamectin with sticker per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Distinct winding internal tunnels visible when held against sunlight compared to external rasping by Onion Thrips.',
    whenToSeekExpertAdvice:
      'Consult KVK if mines rapidly trigger secondary Purple Blotch.',
    similarIssues: ['onion-thrips', 'tomato-leaf-miner'],
  },

  // ================= CHILLI DISEASES (6) =================
  {
    id: 'chilli-anthracnose',
    name: 'Chilli Anthracnose (Fruit Rot)',
    scientificName: 'Colletotrichum capsici / C. gloeosporioides',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Chilli',
    affectedCrops: ['Chilli', 'Tomato'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'anthracnose',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Haveri (Byadagi), Dharwad, Gadag, Ballari, Raichur — top dry-chilli quality threat!',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Circular sunken necrotic water-soaked lesions on green and especially ripening red chilli pods, showing concentric rings of black acervuli dots ("pepper spots") and pinkish spore masses in wet weather, turning whole fruits straw-white.',
    causes:
      'Seed-borne and debris-borne fungus splashing upwards onto fruits during heavy showers.',
    favorableConditions:
      'Warm humid monsoon/post-monsoon weather (26–32°C, >85% RH), heavy dew, and dense planting.',
    earlyWarningSigns:
      'Tiny sunken black water-soaked dimples on lower ripening chillies after rainy spells.',
    prevention:
      'Use clean disease-free seed; treat seed with Carbendazim + Thiram or Trichoderma; rotate with cereals/pulses for 2 years.',
    organicControl:
      'Collect and burn fallen/infected fruits cleanly; spray Pseudomonas fluorescens (10 g/L) or Neem formulations before rains.',
    managementPractices:
      'Avoid harvesting or handling wet dew-soaked fields; sun-dry picked red chillies immediately on raised tarpaulins (not bare wet soil!).',
    chemicalControl: `Protect fruiting flushes in rainy forecasts by rotating CIBRC-approved Azoxystrobin 23% SC, Propineb, Captan, or Carbendazim + Mancozeb per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Sunscald turns one sun-facing fruit side flat white/papery cleanly, whereas Anthracnose produces sunken concentric dark spore rings.',
    whenToSeekExpertAdvice:
      'Contact Spices Board / UAS Dharwad / KVK if fruit rot persists in Byadagi seed crops.',
    similarIssues: ['chilli-dieback', 'tomato-anthracnose'],
  },
  {
    id: 'chilli-powdery-mildew',
    name: 'Chilli Powdery Mildew',
    scientificName: 'Leveillula taurica',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Chilli',
    affectedCrops: ['Chilli', 'Tomato'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'powdery-mildew',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Byadagi, Dharwad, Ballari, Raichur & winter/summer irrigated Karnataka chilli',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'White powdery talcum coating on the UNDERSIDE of leaves paired with yellow chlorotic blotches on the upper leaf surface, triggering severe premature shedding of leaves ("defoliation") and stunted pods.',
    causes:
      'Endoparasitic powdery mildew spreads via windborne spores that germinate even in dry air.',
    favorableConditions:
      'Warm dry days (25–32°C) with cool dewy nights during Nov–February post-monsoon chilli.',
    earlyWarningSigns:
      'Always flip yellowing lower leaves OVER — Leveillula shows white dusty patches underneath BEFORE yellowing appears on top!',
    prevention:
      'Maintain adequate row spacing for sunlight and prune weeds.',
    organicControl:
      'Spray Wettable Sulphur 80% WP (strictly in morning/evening below 30°C to avoid leaf burn!) or Neem oil at first underside white spots.',
    managementPractices:
      'Ensure even soil moisture and avoid water stress.',
    chemicalControl: `Rotate systemic triazoles/strobilurins such as Myclobutanil 10% WP, Penconazole, Hexaconazole, or Azoxystrobin targeting leaf undersides per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Upper-surface yellow patches look like Magnesium/Nitrogen lack, so flip leaves upside down to spot the unmistakable white powdery mycelium.',
    whenToSeekExpertAdvice:
      'Consult agronomist if rapid leaf shedding exposes ripening chillies to sunburn.',
    similarIssues: ['tomato-powdery-mildew', 'chilli-cercospora-leaf-spot'],
  },
  {
    id: 'chilli-dieback',
    name: 'Chilli Dieback',
    scientificName: 'Colletotrichum capsici',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Chilli',
    affectedCrops: ['Chilli'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'anthracnose',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Rainfed & irrigated Karnataka (Haveri, Gadag, Ballari), AP & Telangana',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Tender growing twig tips, flower buds, and young branches turn water-soaked brown and die progressively BACKWARD ("dieback"), turning silvery-white with tiny black fruiting dots along dried bark.',
    causes:
      'Same Colletotrichum fungus attacks flowering twigs in humid rains before moving onto fruits as Anthracnose.',
    favorableConditions:
      'High humidity (>85%), warm 28°C rains during flowering/branching, and dense shaded canopy.',
    earlyWarningSigns:
      'Blighting and blackening of unopened flower buds and top shoot tips right after rains.',
    prevention:
      'Use clean treated seed, ensure well-drained beds, and avoid continuous chilli monoculture.',
    organicControl:
      'Prune dead twig tips carefully into a bag and burn; spray Trichoderma/Pseudomonas preventively.',
    managementPractices:
      'Avoid overhead sprinkling and supply balanced Potash and Calcium.',
    chemicalControl: `Spray Copper Oxychloride, Mancozeb, or Azoxystrobin + Difenoconazole at early tip browning per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Thrips/broad mites stunt tips curled/puckered green-brown; Boron deficiency causes brittle tip death without black fungal spore dots on silvery bark.',
    whenToSeekExpertAdvice:
      'Consult KVK if >15% flowering branches die back during monsoon.',
    similarIssues: ['chilli-anthracnose', 'chilli-cercospora-leaf-spot'],
  },
  {
    id: 'chilli-leaf-curl',
    name: 'Chilli Leaf Curl Virus ("Murda" Complex)',
    scientificName: 'Chilli leaf curl virus (Begomovirus)',
    type: 'Disease',
    categoryGroup: 'Viral / Phytoplasma Disease',
    crop: 'Chilli',
    affectedCrops: ['Chilli'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'leaf-curl-virus',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Haveri, Dharwad, Ballari, Raichur, Kolar — most widespread Karnataka chilli problem!',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Severe upward or downward leaf curling, puckering, vein swelling, tiny narrow stunted leaves, shortened bushy shoots ("witch’s broom"), and complete flower drop or tiny twisted fruits.',
    causes:
      'True Chilli Leaf Curl Begomovirus is transmitted by Whiteflies (Bemisia tabaci), while mechanically similar "Murda" curling in Karnataka is heavily driven by Thrips (upward boat curl) and Yellow Broad Mites (downward inverted spoon curl)!',
    favorableConditions:
      'Hot dry weather (28–38°C), uncovered open nurseries, and heavy whitefly/thrips/mite infestation.',
    earlyWarningSigns:
      'Early leaf puckering + whiteflies or mites present in nursery or 2–3 weeks after transplanting.',
    prevention:
      'Raise nurseries strictly under 40-mesh insect nets; grow 2 barrier rows of maize/sorghum around chilli plots; use tolerant varieties (e.g., Arka Khyati, Kashi Anmol).',
    organicControl:
      'Install 15 yellow sticky traps + 15 blue sticky traps/acre; rogue out true virus-stunted plants within first 35 days; spray Neem oil / 5% NSKE weekly.',
    managementPractices:
      'First distinguish viral Leaf Curl (systemic vein swelling + bushy stunting) from reversible Mite/Thrips feeding ("Murda"), which recovers once mites & thrips are managed!',
    chemicalControl: `Viruses have NO cure! Manage Whitefly vectors (Diafenthiuron / Pyriproxyfen), Thrips (Spinosad / Fipronil), and Broad Mites (Wettable Sulphur / Spiromesifen) cleanly per KVK protocol & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Calcium/Boron lack twists new leaves too, so inspect underside with a lens for tiny translucent broad mites, silvery thrips streaks, or whiteflies.',
    whenToSeekExpertAdvice:
      'Consult UAS Dharwad / KVK to differentiate viral Leaf Curl from reversible Thrips/Mite "Murda" before uprooting crops!',
    similarIssues: ['chilli-thrips', 'chilli-broad-mites'],
  },
  {
    id: 'chilli-bacterial-wilt',
    name: 'Bacterial Wilt of Chilli',
    scientificName: 'Ralstonia solanacearum',
    type: 'Disease',
    categoryGroup: 'Bacterial Disease',
    crop: 'Chilli',
    affectedCrops: ['Chilli', 'Tomato', 'Brinjal'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'bacterial-wilt',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Coastal, Malnad & red-loam chilli areas of Karnataka & Kerala',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Rapid drooping and sudden permanent wilting of healthy green plants without leaf yellowing; stem cut placed in clear water exudes milky white bacterial threads within 2 minutes.',
    causes:
      'Soil-borne bacteria colonize water-conducting xylem vessels via root wounds and nematodes.',
    favorableConditions:
      'Warm wet soils (28–35°C), waterlogging, acidic red soils, and continuous solanaceous cropping.',
    earlyWarningSigns:
      'Afternoon wilting that fails to recover overnight while foliage stays green.',
    prevention:
      'Choose bacterial-wilt-resistant chilli varieties (e.g., Ujwala, Anugraha, Arka Harita); plant on raised beds with clean drainage.',
    organicControl:
      'Deep solarization + Neem cake + Pseudomonas fluorescens soil enrichment + 3-year crop rotation with maize, finger millet (ragi), or marigold.',
    managementPractices:
      'Avoid flooding water from infected higher plots down to clean lower plots.',
    chemicalControl: `No curative chemical spray exists! Focus on resistant cultivars, raised-bed drainage, solarization, and bio-antagonists. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Waterlogging/Phytophthora root rot rots outer root bark brown, whereas Bacterial Wilt leaves roots relatively intact while oozing milky threads from cut xylem.',
    whenToSeekExpertAdvice:
      'Test cut stems in clear water and contact KVK for wilt-resistant varieties in acidic/coastal soils.',
    similarIssues: ['tomato-bacterial-wilt', 'chilli-anthracnose'],
  },
  {
    id: 'chilli-cercospora-leaf-spot',
    name: 'Cercospora Leaf Spot ("Frog-Eye Spot")',
    scientificName: 'Cercospora capsici',
    type: 'Disease',
    categoryGroup: 'Fungal Disease',
    crop: 'Chilli',
    affectedCrops: ['Chilli'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'cercospora-tikka',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Warm humid Kharif chilli belts of Karnataka (Haveri, Belagavi, Mysuru) & AP',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Circular spots with crisp light-grey centers and dark brown-black borders resembling "Frog Eyes", turning surrounding leaves yellow and triggering heavy defoliation.',
    causes:
      'Seed- and debris-borne conidia spread by monsoon rain splash and wind.',
    favorableConditions:
      'Warm rainy humid weather (25–30°C) during Kharif fruiting.',
    earlyWarningSigns:
      'Distinct white-centered dark-ringed "frog-eye" dots on older leaves.',
    prevention:
      'Treat seeds with Carbendazim + Thiram; ensure 2-year non-solanaceous crop rotation and proper spacing.',
    organicControl:
      'Remove fallen diseased leaves; spray Pseudomonas fluorescens or Copper preventive sprays.',
    managementPractices:
      'Use drip irrigation rather than overhead sprinklers.',
    chemicalControl: `Spray Mancozeb 75% WP or Copper Oxychloride or Carbendazim + Mancozeb at early leaf spotting per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Unlike Powdery Mildew (underside white dust) or nutrient yellowing, Cercospora forms unmistakable white-centered circular "frog-eye" spots.',
    whenToSeekExpertAdvice:
      'Seek KVK guidance if combined Cercospora + Powdery Mildew cause severe leaf drop.',
    similarIssues: ['chilli-powdery-mildew', 'groundnut-tikka-disease'],
  },

  // ================= CHILLI PESTS (6) =================
  {
    id: 'chilli-thrips',
    name: 'Chilli Thrips',
    scientificName: 'Scirtothrips dorsalis',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Chilli',
    affectedCrops: ['Chilli', 'Tomato', 'Groundnut'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'thrips',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Haveri, Dharwad, Gadag, Ballari, Raichur — causes upward "Murda" leaf curl!',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Leaf margins curl UPWARD into characteristic boat shapes with elongated petioles, brown/silvery scarred patches underneath leaves, stunted buds, and corky scabbed scars on pods.',
    causes:
      'Minute pale-yellow fast insects pierce and suck tender shoot sap during warm dry weather.',
    favorableConditions:
      'Hot dry weather (28–36°C), dry spells during Kharif/Rabi, and nitrogen excess.',
    earlyWarningSigns:
      'Tap young tender shoots gently onto white paper — tiny yellow cigar-shaped thrips scurry quickly!',
    prevention:
      'Plant 2 barrier rows of Maize/Bajra around chilli field; mulch beds with silver-black film and avoid moisture stress.',
    organicControl:
      'Install blue sticky traps (15/acre); spray 5% NSKE, Pongamia + Neem oil, or Beauveria bassiana at dusk.',
    managementPractices:
      'Irrigate steadily during dry spells (chilli thrips explode under water deficit).',
    chemicalControl: `Rotate carefully between Spinosad 45% SC, Fipronil 5% SC, and Acetamiprid / Cyantraniliprole per label & PHI — NEVER mix incompatible sprays blindly or use pyrethroids (which trigger mites)! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Thrips always curl leaf edges UPWARD like a boat ("upward curl"), whereas Broad Mites curl leaves DOWNWARD like an inverted spoon ("downward curl")!',
    whenToSeekExpertAdvice:
      'Contact UAS Dharwad / KVK if upward thrips curl combines with viral vein yellowing.',
    similarIssues: ['chilli-broad-mites', 'chilli-leaf-curl'],
  },
  {
    id: 'chilli-broad-mites',
    name: 'Chilli Yellow / Broad Mites',
    scientificName: 'Polyphagotarsonemus latus',
    type: 'Pest',
    categoryGroup: 'Mite Pest',
    crop: 'Chilli',
    affectedCrops: ['Chilli', 'Tomato'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'broad-mites',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Major driver of downward "Murda" across Karnataka & AP chilli belts',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Young terminal leaves become stiff, thickened, coppery-purple underneath, and curl DOWNWARD like inverted spoons with drastically elongated leaf stalks ("rat-tail" shoots); buds drop and fruits turn corky brown.',
    causes:
      'Microscopic oval yellowish mites inject toxic saliva while sucking underside sap; often spread clinging onto whiteflies ("phoresy")!',
    favorableConditions:
      'Warm humid weather following rains (24–32°C), dense shaded canopies, and overuse of neonicotinoid/pyrethroid sprays.',
    earlyWarningSigns:
      'Downward spoon-shaped curling + shiny glossy bronze sheen on the underside of young crown leaves (mites are too tiny for bare eyes — use a 10×–20× hand lens!).',
    prevention:
      'Inspect nursery seedlings closely before transplanting; avoid synthetic pyrethroid sprays.',
    organicControl:
      'Spray Wettable Sulphur 80% WP (strictly below 30°C!) or Neem oil + Pongamia soap thoroughly wetting the UNDERSIDE of young top leaves.',
    managementPractices:
      'Rotate crops and keep field weeds eliminated.',
    chemicalControl: `Standard insecticides will NOT kill mites! When downward spoon curling starts, apply labeled specific acaricides: Spiromesifen 22.9% SC, Fenpyroximate 5% EC, Propargite, or Diafenthiuron targeting top-shoot undersides per PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Broad mites = DOWNWARD inverted spoon curl + bronze glossy leaf undersides. Thrips = UPWARD boat curl + silvery streaks.',
    whenToSeekExpertAdvice:
      'Have local KVK check top shoots under microscope if downward curl persists after sulphur spray.',
    similarIssues: ['chilli-thrips', 'chilli-leaf-curl'],
  },
  {
    id: 'chilli-whiteflies',
    name: 'Chilli Whiteflies',
    scientificName: 'Bemisia tabaci',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Chilli',
    affectedCrops: ['Chilli', 'Tomato'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'whiteflies',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kolar, Ballari, Raichur, Haveri & Summer chilli pockets',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'White winged adults and flat scale-like nymphs underneath leaves drain plant sap, deposit sticky honeydew leading to black sooty mold, and vector deadly Chilli Leaf Curl Begomovirus.',
    causes:
      'Migratory sap-sucking pests breeding year-round on alternate vegetable/cotton/weed hosts.',
    favorableConditions:
      'Hot dry weather, continuous cropping, and excessive nitrogen.',
    earlyWarningSigns:
      'White clouds rising on brushing foliage and catches on yellow sticky cards.',
    prevention:
      'Cover nursery seedbeds with 40-mesh net; grow 2 barrier rows of maize/sorghum; silver-black mulch.',
    organicControl:
      'Yellow sticky traps (15/acre) + Neem oil (1500 ppm) 5 ml/L + Beauveria bassiana sprays.',
    managementPractices:
      'Uproot and compost finished crops promptly.',
    chemicalControl: `Avoid pyrethroids! Rotate labeled Pyriproxyfen, Diafenthiuron, or Flonicamid under leaves per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Sooty mold blackening and sticky leaves distinguish Whitefly from nutrient deficiency; adults are easily visible when leaves are tapped.',
    whenToSeekExpertAdvice:
      'Contact KVK if heavy whitefly swarms bring rapid viral leaf curling in young crops.',
    similarIssues: ['chilli-leaf-curl', 'tomato-whiteflies'],
  },
  {
    id: 'chilli-aphids',
    name: 'Chilli Aphids',
    scientificName: 'Aphis gossypii / Myzus persicae',
    type: 'Pest',
    categoryGroup: 'Sucking Pest',
    crop: 'Chilli',
    affectedCrops: ['Chilli', 'Tomato', 'Groundnut'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'aphids',
    severity: 'Medium',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Kharif/Rabi chilli belts across Karnataka & Telangana',
    managementType: 'Organic & Cultural Priority',
    symptoms:
      'Green, yellow, or dark aphids crowd tender buds and undersides of young leaves causing crinkling, sticky honeydew, black sooty mold on chillies, and transmission of Mosaic Viruses.',
    causes:
      'Rapid parthenogenetic colonies multiplying during mild humid spells.',
    favorableConditions:
      'Mild temperatures (20–27°C), lush urea-heavy canopies, and dry spells.',
    earlyWarningSigns:
      'Ants moving up stems and shiny sticky drops on upper leaves.',
    prevention:
      'Balanced NPK without over-applying urea; silver mulch & border crops.',
    organicControl:
      'Conserve Ladybird Beetles & green lacewings; spray soap-neem emulsion or 5% NSKE.',
    managementPractices:
      'Monitor weekly so mild populations are left to natural predators.',
    chemicalControl: `Only if heavy colonies persist without predators, apply labeled Imidacloprid, Thiamethoxam, or Flonicamid observing PHI before fresh green picking! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Presence of stationary green/black insects and sticky honeydew clearly separates Aphids from nutrient lack.',
    whenToSeekExpertAdvice:
      'Consult agronomist if mosaic mottling spreads rapidly across branches.',
    similarIssues: ['tomato-aphids', 'chilli-whiteflies'],
  },
  {
    id: 'chilli-fruit-borers',
    name: 'Chilli Fruit Borers (Helicoverpa & Spodoptera)',
    scientificName: 'Helicoverpa armigera / Spodoptera litura',
    type: 'Pest',
    categoryGroup: 'Borer / Caterpillar Pest',
    crop: 'Chilli',
    affectedCrops: ['Chilli', 'Tomato', 'Groundnut'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'tobacco-caterpillar',
    severity: 'Severe',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Haveri, Dharwad, Ballari, Raichur, Guntur & Telangana',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Circular clean holes near pod calyx with white/bleached empty dry pods ("white chillies" — Spodoptera / Helicoverpa scrape internal placenta and seeds!), plus skeletonized papery leaves from young Spodoptera clusters.',
    causes:
      'Moths lay single eggs (Helicoverpa) or furry egg masses (Spodoptera) on foliage during flowering and pod development.',
    favorableConditions:
      'Warm nights at fruiting flush, nearby castor/groundnut/cotton crops, and cloudy post-monsoon humidity.',
    earlyWarningSigns:
      'Window-scraped skeletonized leaves containing dozens of tiny feeding caterpillars (Spodoptera!) or moths in pheromone traps.',
    prevention:
      'Grow 1–2 plants of Castor on field borders as a trap crop for Spodoptera egg masses + Marigold for Helicoverpa.',
    organicControl:
      'Hand-pluck skeletonized "paper leaves" with gregarious young larvae early! Install separate pheromone traps (4/acre each for Helicoverpa & Spodoptera), bird perches, and spray SlNPV / HaNPV / Bt.',
    managementPractices:
      'Remove bored rotting/bleached pods during harvest.',
    chemicalControl: `When bored pods exceed 2–5%, spray in evening (when Spodoptera climbs!) with Emamectin Benzoate 5% SG, Chlorantraniliprole 18.5% SC, or Novaluron per label & strict PHI! ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Pods bleached white WITH a neat bored circular hole near the stalk are Fruit Borer damage, whereas un-bored sunken white-ringed pods are Anthracnose.',
    whenToSeekExpertAdvice:
      'Contact KVK if white bored chillies surge right during red ripening.',
    similarIssues: ['groundnut-tobacco-caterpillar', 'tomato-fruit-borer'],
  },
  {
    id: 'chilli-spider-mites',
    name: 'Chilli Spider Mites (Red Spider Mite)',
    scientificName: 'Tetranychus urticae',
    type: 'Pest',
    categoryGroup: 'Mite Pest',
    crop: 'Chilli',
    affectedCrops: ['Chilli', 'Tomato'],
    cropImage: '/assets/crops/chilli.jpg',
    specimenKey: 'spider-mites',
    severity: 'High',
    isKarnatakaPriority: true,
    karnatakaRegions: 'Dry Summer & post-monsoon chilli districts of Karnataka & AP',
    managementType: 'Organic & Chemical IPM',
    symptoms:
      'Pale yellowish stippled mottling along midribs and upper leaves turning reddish-bronze, with fine cobwebs stretched under leaves and premature leaf fall.',
    causes:
      'Hot dry dusty conditions and pyrethroid sprays killing natural predatory mites.',
    favorableConditions:
      'High temperatures (>30°C), low humidity (<50%), and water-stressed plants.',
    earlyWarningSigns:
      'Silky webbing and crawling tiny reddish dots visible with 10× hand lens on leaf undersides.',
    prevention:
      'Maintain steady drip irrigation and avoid dust drift or synthetic pyrethroids.',
    organicControl:
      'Spray Wettable Sulphur (below 30°C) or Neem oil / horticultural soap thoroughly beneath leaves.',
    managementPractices:
      'Avoid nitrogen overload and keep border weeds suppressed.',
    chemicalControl: `Apply specific acaricides like Spiromesifen, Propargite, or Fenpyroximate targeting leaf undersides per label & PHI. ${SAFETY_NOTE}`,
    nutrientDeficiencyLookalike:
      'Yellowish midrib stippling differs from Broad Mite (no glassy downward spoon curling on top crown) by visible cobwebs and tiny red mites on middle/lower leaves.',
    whenToSeekExpertAdvice:
      'Confirm mite species with KVK so broad mites vs. red spider mites receive the right rotation.',
    similarIssues: ['chilli-broad-mites', 'tomato-red-spider-mites'],
  },
];
