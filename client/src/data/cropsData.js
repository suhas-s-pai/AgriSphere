import { cerealsAndPulsesCrops } from './crops/cerealsPulses.js';
import { commercialAndOilseedsCrops } from './crops/commercialOilseeds.js';
import { vegetableCrops } from './crops/vegetables.js';
import { fruitCrops } from './crops/fruits.js';

export const CROP_CATEGORIES = [
  'All',
  'Cereals',
  'Pulses',
  'Commercial Crops',
  'Oilseeds',
  'Vegetables',
  'Fruits',
];

export const CROP_SEASONS = ['All', 'Kharif', 'Rabi', 'Zaid'];

export const SOIL_TYPE_FILTERS = [
  'All',
  'Alluvial',
  'Black Cotton (Vertisol)',
  'Clay Loam',
  'Loamy',
  'Sandy Loam',
  'Red & Laterite',
];

export const cropsData = [
  ...cerealsAndPulsesCrops,
  ...commercialAndOilseedsCrops,
  ...vegetableCrops,
  ...fruitCrops,
];

export const getCropById = (cropId) =>
  cropsData.find((crop) => crop.id === cropId) || null;
