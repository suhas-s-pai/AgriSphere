import { cerealsDiseasesAndPests } from './diseases/cerealsDiseasesAndPests.js';
import { vegetablesDiseasesAndPests } from './diseases/vegetablesDiseasesAndPests.js';
import { oilseedsSugarcaneKarnataka } from './diseases/oilseedsSugarcaneKarnataka.js';

// Verified local specimen photo paths fetched into client/public/assets/diseases/
const SPECIMEN_IMAGE_MAP = {
  'rice-blast': '/assets/diseases/rice-blast.jpg',
  'bacterial-leaf-blight': '/assets/diseases/bacterial-leaf-blight.jpg',
  'brown-spot': '/assets/diseases/brown-spot.jpg',
  'sheath-blight': '/assets/diseases/sheath-blight.png',
  'false-smut': '/assets/diseases/false-smut.jpg',
  'rice-tungro': '/assets/diseases/rice-tungro.jpg',
  bakanae: '/assets/diseases/bakanae.jpg',
  'wheat-rust': '/assets/diseases/wheat-rust.jpg',
  'loose-smut': '/assets/diseases/loose-smut.jpg',
  'karnal-bunt': '/assets/diseases/karnal-bunt.jpg',
  'powdery-mildew': '/assets/diseases/powdery-mildew.jpg',
  'fusarium-blight': '/assets/diseases/fusarium-blight.jpg',
  'turcicum-blight': '/assets/diseases/turcicum-blight.jpg',
  'downy-mildew': '/assets/diseases/downy-mildew.jpg',
  'common-rust': '/assets/diseases/common-rust.jpg',
  'early-blight': '/assets/diseases/early-blight.jpg',
  'late-blight': '/assets/diseases/late-blight.jpg',
  'bacterial-wilt': '/assets/diseases/bacterial-wilt.jpg',
  'leaf-curl-virus': '/assets/diseases/leaf-curl-virus.jpg',
  anthracnose: '/assets/diseases/anthracnose.jpg',
  'cercospora-tikka': '/assets/diseases/cercospora-tikka.jpg',
  'groundnut-rust': '/assets/diseases/groundnut-rust.jpg',
  'sugarcane-red-rot': '/assets/diseases/sugarcane-red-rot.jpg',
  'sugarcane-smut': '/assets/diseases/sugarcane-smut.jpg',
  'brown-planthopper': '/assets/diseases/brown-planthopper.jpg',
  'green-leafhopper': '/assets/diseases/green-leafhopper.jpg',
  'yellow-stem-borer': '/assets/diseases/yellow-stem-borer.png',
  'rice-leaf-folder': '/assets/diseases/rice-leaf-folder.jpg',
  'rice-hispa': '/assets/diseases/rice-hispa.jpg',
  'gall-midge': '/assets/diseases/gall-midge.jpg',
  'gundhi-bug': '/assets/diseases/gundhi-bug.jpg',
  aphids: '/assets/diseases/aphids.jpg',
  termites: '/assets/diseases/termites.jpg',
  armyworms: '/assets/diseases/armyworms.jpg',
  'fall-armyworm': '/assets/diseases/fall-armyworm.jpg',
  'stem-borer': '/assets/diseases/stem-borer.jpg',
  'tomato-fruit-borer': '/assets/diseases/tomato-fruit-borer.jpg',
  whiteflies: '/assets/diseases/whiteflies.jpg',
  thrips: '/assets/diseases/thrips.jpg',
  'leaf-miner': '/assets/diseases/leaf-miner.jpg',
  'spider-mites': '/assets/diseases/spider-mites.jpg',
  'tuta-absoluta': '/assets/diseases/tuta-absoluta.jpg',
  cutworms: '/assets/diseases/cutworms.jpg',
  'tobacco-caterpillar': '/assets/diseases/tobacco-caterpillar.jpg',
  'hairy-caterpillar': '/assets/diseases/hairy-caterpillar.jpg',
  'white-grubs': '/assets/diseases/white-grubs.jpg',
  'broad-mites': '/assets/diseases/broad-mites.jpg',
  'sugarcane-pyrilla': '/assets/diseases/sugarcane-pyrilla.jpg',
  'rhinoceros-beetle': '/assets/diseases/rhinoceros-beetle.jpg',
  'red-palm-weevil': '/assets/diseases/red-palm-weevil.jpg',
  'coffee-leaf-rust': '/assets/diseases/coffee-leaf-rust.jpg',
  'coffee-berry-borer': '/assets/diseases/coffee-berry-borer.jpg',
  'coffee-white-stem-borer': '/assets/diseases/coffee-white-stem-borer.jpg',
  'banana-panama-wilt': '/assets/diseases/banana-panama-wilt.jpg',
  'banana-sigatoka': '/assets/diseases/banana-sigatoka.jpg',
  'arecanut-koleroga': '/assets/diseases/arecanut-koleroga.jpg',
};

const rawCatalog = [
  ...cerealsDiseasesAndPests,
  ...vegetablesDiseasesAndPests,
  ...oilseedsSugarcaneKarnataka,
];

export const diseasesAndPestsData = rawCatalog.map((item) => {
  const specimenPath = SPECIMEN_IMAGE_MAP[item.specimenKey] || item.cropImage;
  return {
    ...item,
    pathogenType: item.categoryGroup, // Backwards compatible field
    image: specimenPath,
    symptomImage: specimenPath,
    organicPrevention: `${item.prevention} ${item.organicControl}`,
    chemicalTreatment: item.chemicalControl,
  };
});

export const PATHOLOGY_CROP_FILTERS = [
  'All',
  'Rice',
  'Wheat',
  'Maize',
  'Tomato',
  'Onion',
  'Groundnut',
  'Chilli',
  'Sugarcane',
  'Arecanut',
  'Coconut',
  'Black Pepper',
  'Coffee',
  'Banana',
];

export const SEVERITY_FILTERS = ['All', 'Severe', 'High', 'Medium'];

export const MANAGEMENT_FILTERS = [
  'All',
  'Organic & Cultural Priority',
  'Organic & Chemical IPM',
];

export const getDiseaseOrPestById = (issueId) =>
  diseasesAndPestsData.find((item) => item.id === issueId) || null;
