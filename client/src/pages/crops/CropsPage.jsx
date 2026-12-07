import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Search,
  Droplets,
  Calendar,
  Layers,
  MapPin,
  X,
  ChevronRight,
  Clock,
  Sparkles,
  Navigation,
  Globe,
  ThermometerSun,
  RotateCcw,
  Filter,
  Info,
  TrendingUp,
} from 'lucide-react';
import LeafletMap from '../../components/common/LeafletMap.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';
import {
  cropsData,
  CROP_CATEGORIES,
  CROP_SEASONS,
  SOIL_TYPE_FILTERS,
} from '../../data/cropsData.js';

const regionalAgroZones = [
  { id: 'zone-north-dry', name: 'Northern Dry Zone', soil: 'Medium to Deep Black Soil', coords: [15.8497, 74.4977], state: 'Karnataka' },
  { id: 'zone-transition', name: 'Northern Transition Zone', soil: 'Red Loam & Sandy Clay', coords: [15.4589, 75.0078], state: 'Karnataka' },
  { id: 'zone-coastal', name: 'Coastal Agro-Zone', soil: 'Laterite & Coastal Alluvium', coords: [14.8135, 74.1298], state: 'Karnataka' },
  { id: 'zone-deccan', name: 'Deccan Plateau Semi-Arid', soil: 'Clay Loam & Black Soil', coords: [16.8302, 75.7100], state: 'Karnataka' },
];

const CropCardImage = ({ crop }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !crop.image) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#DCFCE7] via-emerald-50 to-amber-50 flex flex-col items-center justify-center p-4">
        <span className="text-4xl">{crop.icon}</span>
        <span className="text-[11px] font-semibold text-[#14532D] mt-1">{crop.name}</span>
      </div>
    );
  }

  return (
    <img
      src={crop.image}
      alt={`${crop.name} field and harvest view`}
      loading="lazy"
      onError={() => setHasError(true)}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
    />
  );
};

const CropsPage = () => {
  const {
    latitude,
    longitude,
    city,
    district,
    state,
    formattedName,
    isGps,
    isGlobal,
  } = useLocationContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSeason, setSelectedSeason] = useState('All');
  const [selectedSoil, setSelectedSoil] = useState('All');
  const [onlyRegionalMatch, setOnlyRegionalMatch] = useState(false);
  const [showRegionalMap, setShowRegionalMap] = useState(false);

  const activeRegionName = isGlobal
    ? 'All India / Regional Overview'
    : district || city || state || formattedName;

  const userLat = latitude == null ? null : Number(latitude);
  const userLng = longitude == null ? null : Number(longitude);
  const hasUserCoords = latitude != null && longitude != null;

  // Count crops per category for clear farmer navigation
  const categoryCounts = useMemo(() => {
    const counts = { All: cropsData.length };
    cropsData.forEach((crop) => {
      counts[crop.category] = (counts[crop.category] || 0) + 1;
    });
    return counts;
  }, []);

  const isCropAdaptedToUserState = useMemo(() => {
    const normalizedState = (state || '').trim().toLowerCase();
    return (crop) => {
      if (!normalizedState || isGlobal) return false;
      return crop.suitableStates?.some((s) =>
        s.toLowerCase().includes(normalizedState) || normalizedState.includes(s.toLowerCase())
      );
    };
  }, [state, isGlobal]);

  const filteredCrops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return cropsData.filter((crop) => {
      const matchesCategory =
        selectedCategory === 'All' || crop.category === selectedCategory;

      const matchesSeason =
        selectedSeason === 'All' || crop.seasons.includes(selectedSeason);

      const matchesSoil =
        selectedSoil === 'All' ||
        crop.soilTags.includes(selectedSoil) ||
        crop.soilDetails.toLowerCase().includes(selectedSoil.toLowerCase());

      const matchesRegionToggle =
        !onlyRegionalMatch || isCropAdaptedToUserState(crop);

      const matchesQuery =
        !q ||
        crop.name.toLowerCase().includes(q) ||
        crop.localName.toLowerCase().includes(q) ||
        crop.scientificName.toLowerCase().includes(q) ||
        crop.category.toLowerCase().includes(q) ||
        crop.soilDetails.toLowerCase().includes(q) ||
        crop.seedAndVarieties.popularVarieties.toLowerCase().includes(q);

      return (
        matchesCategory &&
        matchesSeason &&
        matchesSoil &&
        matchesRegionToggle &&
        matchesQuery
      );
    });
  }, [
    searchQuery,
    selectedCategory,
    selectedSeason,
    selectedSoil,
    onlyRegionalMatch,
    isCropAdaptedToUserState,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedSeason !== 'All' ||
    selectedSoil !== 'All' ||
    onlyRegionalMatch;

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedSeason('All');
    setSelectedSoil('All');
    setOnlyRegionalMatch(false);
  };

  const mapCenter = hasUserCoords ? [userLat, userLng] : null;

  const mapMarkers = useMemo(() => {
    const list = [];

    if (hasUserCoords) {
      list.push({
        id: 'current-user-pos',
        title: `Your Active Location (${formattedName})`,
        type: isGps ? 'GPS Verified' : 'Selected Location',
        position: [userLat, userLng],
        color: '#2563EB',
        description: `Coordinates: ${userLat.toFixed(4)}°N, ${userLng.toFixed(4)}°E`,
      });
    }

    regionalAgroZones.forEach((zone) => {
      list.push({
        id: zone.id,
        title: zone.name,
        type: `Soil: ${zone.soil}`,
        position: zone.coords,
        color: '#15803D',
        description: `Agro-climatic classification: ${zone.soil}. Sowing guidance adapted for regional climate.`,
      });
    });

    return list;
  }, [hasUserCoords, userLat, userLng, formattedName, isGps]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-agri-fade-up">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-2xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-md mb-2">
            <Sprout className="w-3.5 h-3.5" />
            <span>Indian Crop Information Hub • {cropsData.length} Crops</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14532D] tracking-tight">
            Crop Information & Cultivation Guides
          </h1>
          <p className="text-sm text-[#64748B] mt-1 max-w-2xl">
            Complete sowing-to-storage guides tailored for Indian farming conditions — covering varieties, soil, climate, irrigation, fertilizers, IPM, and harvesting for{' '}
            <span className="font-semibold text-slate-800">{activeRegionName}</span>.
          </p>
        </div>

        {/* Location & Regional Agro-Zone Map Toggle */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-[#F8FAF6] border border-slate-200 rounded-lg px-3 py-2 text-xs text-[#1F2937]">
            {isGps ? (
              <Navigation className="w-3.5 h-3.5 text-[#15803D]" />
            ) : isGlobal ? (
              <Globe className="w-3.5 h-3.5 text-slate-500" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
            )}
            <span className="font-semibold truncate max-w-[160px]">{formattedName}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowRegionalMap((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              showRegionalMap
                ? 'bg-[#15803D] text-white border-[#15803D]'
                : 'border-slate-200 bg-white text-[#15803D] hover:bg-[#DCFCE7]/60'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{showRegionalMap ? 'Hide Zone Map' : 'Agro-Zones Map'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Regional Agro-Ecological Zones Map */}
      {showRegionalMap && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 animate-agri-fade-up">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-[#1F2937]">
                Regional Agro-Ecological Zones &amp; User Location
              </h3>
              <p className="text-xs text-[#64748B]">
                Blue marker indicates your active coordinates. Green markers represent benchmark agro-climatic zones.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowRegionalMap(false)}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
              aria-label="Close agro-zone map"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {hasUserCoords ? <LeafletMap
            center={mapCenter}
            zoom={8}
            markers={mapMarkers}
            selectedId="current-user-pos"
            height="260px"
          /> : <div className="h-[260px] flex items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-500">Select a registered field to view its agro-zone context.</div>}
        </div>
      )}

      {/* Regional Suitability & Disclaimer Banner */}
      <div className="bg-[#DCFCE7]/65 rounded-xl border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#15803D] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#14532D]">
              Agronomic Advisory for {activeRegionName}
            </h2>
            <p className="text-xs text-[#166534] mt-0.5 leading-relaxed">
              Yield ranges, fertilizer doses, and irrigation schedules are indicative Indian ICAR/SAU benchmarks and vary by region, soil test results, and seasonal rainfall.
            </p>
          </div>
        </div>

        {state && !isGlobal && (
          <button
            type="button"
            onClick={() => setOnlyRegionalMatch((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors shrink-0 self-start sm:self-auto ${
              onlyRegionalMatch
                ? 'bg-[#15803D] text-white border-[#15803D]'
                : 'bg-white text-[#14532D] border-emerald-300 hover:bg-emerald-50'
            }`}
          >
            {onlyRegionalMatch ? `Showing ${state} Crops ✓` : `Filter for ${state}`}
          </button>
        )}
      </div>

      {/* Search & Multi-Filter Control Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xs">
        {/* Top Row: Search Input & Soil Dropdown */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by crop name, local name (e.g. Dhan, Moong, Bhindi), variety, or soil..."
              aria-label="Search crops"
              className="w-full bg-[#F8FAF6] hover:bg-white focus:bg-white border border-slate-200 focus:border-[#15803D] rounded-xl pl-10 pr-9 py-2.5 text-sm text-[#1F2937] placeholder-slate-400 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Soil Type Filter */}
          <div className="md:col-span-5 flex items-center gap-2">
            <div className="relative flex-1">
              <Layers className="w-4 h-4 text-[#15803D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedSoil}
                onChange={(e) => setSelectedSoil(e.target.value)}
                aria-label="Filter by soil type"
                className="w-full bg-[#F8FAF6] hover:bg-white focus:bg-white border border-slate-200 focus:border-[#15803D] rounded-xl pl-9 pr-4 py-2.5 text-sm text-[#1F2937] font-medium focus:outline-none transition-colors cursor-pointer"
              >
                {SOIL_TYPE_FILTERS.map((soil) => (
                  <option key={soil} value={soil}>
                    {soil === 'All' ? 'All Soil Types' : `Soil: ${soil}`}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors shrink-0"
                title="Reset all filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            <Filter className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Crop Categories</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {CROP_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-[#15803D] text-white shadow-2xs'
                      : 'bg-[#F8FAF6] text-[#475569] hover:text-[#14532D] hover:bg-[#DCFCE7]/50 border border-slate-200'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-white text-[#64748B]'
                    }`}
                  >
                    {categoryCounts[category] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Season Filter Pills + Result Count */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] mr-1">
              <Calendar className="w-3.5 h-3.5 text-[#15803D]" />
              Season:
            </span>
            {CROP_SEASONS.map((season) => {
              const label =
                season === 'Kharif'
                  ? 'Kharif (Monsoon)'
                  : season === 'Rabi'
                  ? 'Rabi (Winter)'
                  : season === 'Zaid'
                  ? 'Zaid (Summer)'
                  : 'All Seasons';
              const isSelected = selectedSeason === season;
              return (
                <button
                  key={season}
                  type="button"
                  onClick={() => setSelectedSeason(season)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#14532D] text-white'
                      : 'bg-[#F8FAF6] text-[#64748B] hover:text-[#1F2937] border border-slate-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-[#64748B]">
            Showing <span className="font-bold text-[#14532D]">{filteredCrops.length}</span> of{' '}
            <span className="font-semibold text-[#1F2937]">{cropsData.length}</span> crops
          </p>
        </div>
      </div>

      {/* Crops Cards Grid */}
      {filteredCrops.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredCrops.map((crop) => {
            const adaptedLocally = isCropAdaptedToUserState(crop);
            return (
              <Link
                key={crop.id}
                to={`/crops/${crop.id}`}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#15803D] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* High-Quality Crop Image Header */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <CropCardImage crop={crop} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15 pointer-events-none" />

                    {/* Top-Left Category Badge */}
                    <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wide text-[#14532D] bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-md shadow-2xs">
                      {crop.category}
                    </span>

                    {/* Top-Right Season Pills */}
                    <div className="absolute top-3 right-3 flex flex-wrap gap-1 justify-end">
                      {crop.seasons.map((s) => (
                        <span
                          key={s}
                          className="text-[10px] font-bold text-white bg-[#15803D]/90 backdrop-blur-xs px-2 py-0.5 rounded-full"
                        >
                          {s}
                        </span>
                      ))}
                    </div>

                    {/* Bottom Overlay Local Name */}
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                      <span className="text-[11px] font-medium text-white/95 truncate drop-shadow-xs">
                        {crop.localName}
                      </span>
                      {adaptedLocally && (
                        <span className="text-[10px] font-bold bg-amber-400 text-slate-900 px-2 py-0.5 rounded-full shrink-0">
                          {state} Fit
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-[#1F2937] group-hover:text-[#15803D] transition-colors leading-snug">
                        {crop.name}
                      </h3>
                      <span className="text-lg shrink-0" aria-hidden="true">
                        {crop.icon}
                      </span>
                    </div>
                    <p className="text-[11px] italic text-slate-500 mt-0.5">
                      {crop.scientificName}
                    </p>
                    <p className="text-xs text-[#64748B] mt-2 line-clamp-2 leading-relaxed">
                      {crop.summary}
                    </p>

                    {/* Key Agronomy Snapshot */}
                    <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[#64748B]">
                          <Layers className="w-3.5 h-3.5 text-[#15803D]" />
                          Soil
                        </span>
                        <span className="font-semibold text-[#1F2937] text-right truncate max-w-[140px]">
                          {crop.soilTags.slice(0, 2).join(', ')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[#64748B]">
                          <ThermometerSun className="w-3.5 h-3.5 text-amber-600" />
                          Temp
                        </span>
                        <span className="font-semibold text-[#1F2937] text-right truncate max-w-[140px]">
                          {crop.climate.temperature.split('(')[0].trim()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[#64748B]">
                          <Clock className="w-3.5 h-3.5 text-sky-600" />
                          Duration
                        </span>
                        <span className="font-semibold text-[#1F2937] text-right truncate max-w-[140px]">
                          {crop.duration.split('(')[0].trim()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[#64748B]">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
                          Est. Yield*
                        </span>
                        <span className="font-semibold text-[#14532D] text-right truncate max-w-[140px]">
                          {crop.expectedYield.range.split('(')[0].trim()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer CTA */}
                <div className="px-4 py-3 bg-[#F8FAF6] border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#15803D] group-hover:bg-[#DCFCE7]/40 transition-colors">
                  <span>Open Full Crop Guide</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-[#64748B]">
          <Sprout className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-base font-bold text-[#1F2937]">No crops match your active filters</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Try clearing your search term or switching Category, Season, or Soil Type back to &quot;All&quot;.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#14532D] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}

      {/* Bottom Data Note */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-2.5 text-xs text-[#64748B]">
        <Info className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold text-[#1F2937]">*Regional Agricultural Note:</span> Average expected yields, fertilizer schedules, and irrigation frequencies listed above reflect general Indian agronomic ranges and depend on local climate, soil test fertility, variety selection, and management practices. Consult your local Krishi Vigyan Kendra (KVK) or State Agricultural University package of practices for district-specific advisories.
        </p>
      </div>
    </div>
  );
};

export default CropsPage;
