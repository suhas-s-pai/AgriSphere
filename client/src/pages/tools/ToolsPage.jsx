import React, { useState, useMemo, useEffect } from 'react';
import {
  Wrench,
  Search,
  MapPin,
  Phone,
  Filter,
  Layers,
  Calculator,
  Tractor,
  Droplets,
  RotateCcw,
  Wheat,
  IndianRupee,
  Sprout,
  ExternalLink,
  ChevronRight,
  List,
  Map as MapIcon,
  Tag,
  CheckCircle2,
  X,
  Navigation,
  Globe,
  Loader2,
  AlertCircle,
  Crosshair,
  RefreshCw,
} from 'lucide-react';
import LeafletMap from '../../components/common/LeafletMap.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { calculateDistanceKm } from '../../services/marketService.js';
import { findNearbyAgriculturalPlaces } from '../../services/nearbyPlacesService.js';

// Regional Agricultural Equipment & Custom Hiring Hubs
const baseEquipmentDealers = [
  {
    id: 'jd-belagavi',
    title: 'John Deere Tractor & Implement Hub',
    type: 'Tractors & Harvesters',
    category: 'tractors',
    dealership: 'Authorised Dealer & Custom Hire',
    position: [15.8624, 74.5192],
    color: '#15803D',
    address: 'Plot 42, Mahantesh Nagar, Belagavi 590016',
    contact: '+91 831 247 1820',
    availableEquipment: ['John Deere 5050D (50 HP)', 'Multi-Crop Rotary Tiller', 'Paddy Straw Reaper'],
    pricingType: 'Rental & Purchase',
    rate: 'Rent: ₹750 - ₹1,200/hr | Sale Available',
    description: 'High-power tractor rentals, certified implements, and genuine spare parts with warranty.',
  },
  {
    id: 'mahindra-krishi',
    title: 'Mahindra Krishi Samriddhi Centre',
    type: 'Equipment Dealers',
    category: 'dealers',
    dealership: 'Sales, Service & Rentals',
    position: [15.8391, 74.5028],
    color: '#DC2626',
    address: 'Near 3rd Railway Gate, Khanapur Road, Belagavi',
    contact: '+91 831 248 9931',
    availableEquipment: ['Mahindra Yuvo 575', 'Disc Plough', 'Automatic Seed Drill'],
    pricingType: 'Purchase & EMI',
    rate: 'Govt. Subsidized Rates Available',
    description: 'Complete farm mechanization solutions, demo drives, and finance support for farmers.',
  },
  {
    id: 'vst-tillers',
    title: 'VST Shakti Tillers & Power Sprayers',
    type: 'Sprayers & Pumps',
    category: 'sprayers',
    dealership: 'Dealer & Service',
    position: [15.8715, 74.5312],
    color: '#2563EB',
    address: 'Auto Nagar Industrial Area, Belagavi',
    contact: '+91 94481 20455',
    availableEquipment: ['13 HP Power Tiller', '16L Battery Knapsack Sprayer', '5 HP Solar Water Pump'],
    pricingType: 'Rental & Purchase',
    rate: 'Rent: ₹350/day | Sale: ₹12,000+',
    description: 'Specialized in small-holder farm equipment, horticulture sprayers, and micro-irrigation pump sets.',
  },
  {
    id: 'karnataka-yantra',
    title: 'Krishi Yantra Dhare Custom Hiring Centre',
    type: 'Rental Centres',
    category: 'rental',
    dealership: 'Government Supported Rental Hub',
    position: [15.8452, 74.4821],
    color: '#7C3AED',
    address: 'APMC Market Yard, Bachi Road, Belagavi',
    contact: '+91 831 240 5112',
    availableEquipment: ['Combine Harvester (Paddy/Maize)', 'Laser Land Leveller', 'Rotavator', 'Post Hole Digger'],
    pricingType: 'Subsidized Rental',
    rate: 'Subsidized: ₹400 - ₹900/hr',
    description: 'Karnataka State Agriculture Dept. hiring centre providing affordable machinery for small & marginal farmers.',
  },
  {
    id: 'belagavi-repair',
    title: 'AgriMech Tractor & Machinery Repair Works',
    type: 'Repair & Service',
    category: 'repair',
    dealership: 'Certified Workshop',
    position: [15.8288, 74.5105],
    color: '#D97706',
    address: 'Udyambag Industrial Estate, Belagavi',
    contact: '+91 98452 77103',
    availableEquipment: ['Hydraulic System Repair', 'Engine Overhaul', 'Welding & Blade Sharpening'],
    pricingType: 'Service & Maintenance',
    rate: 'Free Diagnostics for Registered Farmers',
    description: 'Fast breakdown repair, pump motor rewinding, combine harvester maintenance, and on-field emergency visits.',
  },
  {
    id: 'falcon-agro-tools',
    title: 'Falcon Agro Tools & Drip Hardware',
    type: 'Cultivators & Tools',
    category: 'tools',
    dealership: 'Wholesale & Retail',
    position: [15.8562, 74.4951],
    color: '#059669',
    address: 'Near Old Bus Stand, Khade Bazar, Belagavi',
    contact: '+91 831 242 3340',
    availableEquipment: ['Hand Weeders & Cultivators', 'Brush Cutters', 'Chain Saws', 'Drip Lateral Pipes'],
    pricingType: 'Direct Purchase',
    rate: 'Wholesale Farm Prices',
    description: 'Hardware tools, manual weeders, pruning tools, and low-cost farm safety gear.',
  },
];

const categoryTabs = [
  { id: 'all', label: 'All Equipment & Hubs' },
  { id: 'tractors', label: 'Tractors & Harvesters' },
  { id: 'sprayers', label: 'Sprayers & Pumps' },
  { id: 'dealers', label: 'Dealers' },
  { id: 'rental', label: 'Rental Hubs' },
  { id: 'repair', label: 'Repair & Service' },
  { id: 'tools', label: 'Hand Tools' },
];

const farmingCalculators = [
  {
    id: 'fertilizer',
    title: 'NPK Fertilizer Calculator',
    desc: 'Estimate urea and NPK requirement based on plot area and crop nutrient recommendation.',
    icon: Sprout,
  },
  {
    id: 'seed',
    title: 'Seed Quantity Estimator',
    desc: 'Calculate seed bag requirements for wheat, maize, groundnut, or paddy fields.',
    icon: Wheat,
  },
  {
    id: 'water',
    title: 'Irrigation Water Need Estimator',
    desc: 'Estimate daily water volume required for crop acreage based on plant population.',
    icon: Droplets,
  },
  {
    id: 'profit',
    title: 'Farm Profit & Cost Estimator',
    desc: 'Forecast gross crop revenues minus land preparation, seed, and fertilizer costs.',
    icon: IndianRupee,
  },
];

const ToolsPage = () => {
  const {
    activeField,
    hasActiveField,
    latitude,
    longitude,
    city,
    district,
    state,
    formattedName,
    isGps,
    isGlobal,
    gpsLocation,
    gpsStatus,
    requestGpsHint,
    searchLocations,
    reverseGeocode,
  } = useLocationContext();

  const [activeTab, setActiveTab] = useState('map'); // 'map' or 'calculators'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDealer, setSelectedDealer] = useState(null);
  const [viewMode, setViewMode] = useState('split'); // 'split', 'map', 'list'
  const [activeCalculator, setActiveCalculator] = useState(null);
  const [discoveredDealers, setDiscoveredDealers] = useState([]);
  const [discoveryStatus, setDiscoveryStatus] = useState('');
  const [isSearchingNearby, setIsSearchingNearby] = useState(false);
  const [nearbyError, setNearbyError] = useState('');
  const [radiusKm, setRadiusKm] = useState(30);
  const [retrySeq, setRetrySeq] = useState(0);

  // Location source mode: 'field' | 'gps' | 'manual'
  const [locationMode, setLocationMode] = useState(() =>
    hasActiveField ? 'field' : gpsLocation ? 'gps' : 'field'
  );
  const [manualPlace, setManualPlace] = useState(null);
  const [placeQuery, setPlaceQuery] = useState('');
  const [placeResults, setPlaceResults] = useState([]);
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [allowMapPick, setAllowMapPick] = useState(false);

  const effectiveCoords = useMemo(() => {
    if (locationMode === 'gps' && gpsLocation?.latitude != null && gpsLocation?.longitude != null) {
      return {
        lat: Number(gpsLocation.latitude),
        lng: Number(gpsLocation.longitude),
        label: gpsLocation.formattedName || `${Number(gpsLocation.latitude).toFixed(4)}°N, ${Number(gpsLocation.longitude).toFixed(4)}°E`,
        isDetectedGps: true,
      };
    }
    if (locationMode === 'manual' && manualPlace?.latitude != null && manualPlace?.longitude != null) {
      return {
        lat: Number(manualPlace.latitude),
        lng: Number(manualPlace.longitude),
        label: manualPlace.formattedName || `${Number(manualPlace.latitude).toFixed(4)}°N, ${Number(manualPlace.longitude).toFixed(4)}°E`,
        isDetectedGps: false,
      };
    }
    if (hasActiveField && latitude != null && longitude != null) {
      return {
        lat: Number(latitude),
        lng: Number(longitude),
        label: formattedName,
        isDetectedGps: isGps,
      };
    }
    if (gpsLocation?.latitude != null && gpsLocation?.longitude != null) {
      return {
        lat: Number(gpsLocation.latitude),
        lng: Number(gpsLocation.longitude),
        label: gpsLocation.formattedName,
        isDetectedGps: true,
      };
    }
    return null;
  }, [locationMode, gpsLocation, manualPlace, hasActiveField, latitude, longitude, formattedName, isGps]);

  const hasUserCoords = Boolean(
    effectiveCoords && Number.isFinite(effectiveCoords.lat) && Number.isFinite(effectiveCoords.lng)
  );
  const userLat = hasUserCoords ? effectiveCoords.lat : 20.5937;
  const userLng = hasUserCoords ? effectiveCoords.lng : 78.9629;
  const activeLocationLabel = effectiveCoords?.label || formattedName;

  const handleUseCurrentLocation = async () => {
    setLocationError('');
    setAllowMapPick(false);
    try {
      await requestGpsHint({ forceRefresh: Boolean(gpsLocation) });
      setLocationMode('gps');
      setSelectedDealer(null);
    } catch (err) {
      setLocationError(
        err?.message || 'Unable to detect your current location. Search for a city or pick a point on the map.'
      );
    }
  };

  const handlePlaceSearch = async (e) => {
    e.preventDefault();
    const q = placeQuery.trim();
    if (q.length < 2) return;
    setSearchingPlace(true);
    setLocationError('');
    try {
      const results = await searchLocations(q);
      setPlaceResults(results || []);
      if (!results || results.length === 0) {
        setLocationError('No matching locations found. Try another town/city or click "Pick on Map".');
      }
    } catch {
      setLocationError('Location search failed. Click "Pick on Map" to choose coordinates manually.');
    } finally {
      setSearchingPlace(false);
    }
  };

  const handleSelectManualPlace = (place) => {
    setManualPlace({
      latitude: Number(place.latitude),
      longitude: Number(place.longitude),
      formattedName: place.formattedName || place.displayName,
    });
    setLocationMode('manual');
    setPlaceResults([]);
    setPlaceQuery(place.formattedName || '');
    setLocationError('');
    setAllowMapPick(false);
    setSelectedDealer(null);
  };

  const handleMapLocationPick = async ([lat, lng]) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    setLocationMode('manual');
    setAllowMapPick(false);
    setLocationError('');
    setSelectedDealer(null);
    setManualPlace({
      latitude: lat,
      longitude: lng,
      formattedName: `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`,
    });
    try {
      const geo = await reverseGeocode(lat, lng);
      setManualPlace({
        latitude: lat,
        longitude: lng,
        formattedName: geo.formattedName || `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`,
      });
    } catch {
      // Keep raw coordinate label
    }
  };

  // Discover mapped agricultural suppliers around the active/detected coordinates.
  useEffect(() => {
    setDiscoveredDealers([]);
    setSelectedDealer(null);
    setNearbyError('');
    if (!hasUserCoords) {
      setIsSearchingNearby(false);
      setDiscoveryStatus('Select a registered field, use your current GPS location, or search a city to find nearby providers.');
      return;
    }
    let active = true;
    setIsSearchingNearby(true);
    setDiscoveryStatus(`Searching OpenStreetMap for nearby farming tools & suppliers within ${radiusKm} km of ${activeLocationLabel}...`);
    findNearbyAgriculturalPlaces(userLat, userLng, radiusKm, 'equipment')
      .then((items) => {
        if (!active) return;
        setDiscoveredDealers(items);
        setDiscoveryStatus(
          items.length
            ? `Found ${items.length} mapped providers within ${radiusKm} km of ${activeLocationLabel}.`
            : `No mapped providers found within ${radiusKm} km of ${activeLocationLabel}. Try 50 km or search a nearby town.`
        );
      })
      .catch((err) => {
        if (!active) return;
        setNearbyError(err?.message || 'Live nearby provider search is temporarily unavailable.');
        setDiscoveryStatus('Live nearby provider search could not complete.');
      })
      .finally(() => {
        if (active) setIsSearchingNearby(false);
      });
    return () => {
      active = false;
    };
  }, [hasUserCoords, userLat, userLng, radiusKm, activeLocationLabel, retrySeq]);

  // Compute live distance from active/detected coordinates (strictly OpenStreetMap within radiusKm)
  const equipmentDealersWithDistances = useMemo(() => {
    const nearbyDiscovered = (discoveredDealers || []).filter(
      (item) => hasUserCoords && item.distanceKm != null && item.distanceKm <= radiusKm
    );
    const unique = nearbyDiscovered.filter(
      (item, index, all) =>
        all.findIndex(
          (x) =>
            (x.id && x.id === item.id) ||
            (x.title || x.name || '').toLowerCase() === (item.title || item.name || '').toLowerCase()
        ) === index
    );

    return unique.sort((a, b) => (a.distanceKm ?? 99999) - (b.distanceKm ?? 99999));
  }, [hasUserCoords, discoveredDealers, radiusKm]);

  // Filter Dealers
  const filteredDealers = useMemo(() => {
    return equipmentDealersWithDistances.filter((item) => {
      const matchesCategory =
        selectedCategory === 'all' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q) ||
        item.availableEquipment.some((eq) => eq.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [equipmentDealersWithDistances, selectedCategory, searchQuery]);

  // Leaflet map markers: User active location + equipment hubs
  const mapMarkers = useMemo(() => {
    const list = [];
    if (hasUserCoords) {
      list.push({
        id: 'user-pin',
        title: `Your Location (${activeLocationLabel})`,
        type: effectiveCoords?.isDetectedGps ? 'GPS Verified' : 'Location',
        position: [userLat, userLng],
        color: '#2563EB',
        description: `Coordinates: ${userLat.toFixed(4)}°N, ${userLng.toFixed(4)}°E`,
      });
    }
    return [...list, ...filteredDealers.filter((dealer) => Array.isArray(dealer.position) && dealer.position.length === 2)];
  }, [hasUserCoords, userLat, userLng, activeLocationLabel, effectiveCoords?.isDetectedGps, filteredDealers]);

  const mapCenter = selectedDealer?.position
    ? selectedDealer.position
    : [userLat, userLng];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-md mb-2">
              <Wrench className="w-3.5 h-3.5" />
              <span>Farming Tools &amp; Machinery Directory</span>
            </div>
            <h1 className="text-2xl font-bold text-[#14532D]">
              Farming Tools &amp; Equipment Maps
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Discover agricultural machinery, custom hiring rental hubs, repair workshops, and field calculators near{' '}
              <span className="font-semibold text-slate-800">{activeLocationLabel}</span>.
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center p-1 bg-[#F8FAF6] border border-slate-200 rounded-lg shrink-0 self-start sm:self-auto">
            <button
              onClick={() => setActiveTab('map')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'map'
                  ? 'bg-[#15803D] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Equipment &amp; Map
            </button>
            <button
              onClick={() => setActiveTab('calculators')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'calculators'
                  ? 'bg-[#15803D] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              Farming Calculators
            </button>
          </div>
        </div>

        {/* Location Controls + Manual City Fallback + Status */}
        {activeTab === 'map' && (
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={gpsStatus.loading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {gpsStatus.loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Detecting GPS...</span>
                    </>
                  ) : (
                    <>
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Use Current Location</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setAllowMapPick((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    allowMapPick
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-[#F8FAF6] border-slate-200 text-[#14532D] hover:bg-[#DCFCE7]'
                  }`}
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>{allowMapPick ? 'Click Map to Pin...' : 'Pick on Map'}</span>
                </button>

                {hasActiveField && locationMode !== 'field' && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocationMode('field');
                      setLocationError('');
                      setAllowMapPick(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-white hover:bg-[#F8FAF6] text-xs font-semibold text-[#15803D] cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Use Active Field</span>
                  </button>
                )}
              </div>

              <form onSubmit={handlePlaceSearch} className="relative flex-1 max-w-sm flex gap-1.5">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={placeQuery}
                    onChange={(e) => setPlaceQuery(e.target.value)}
                    placeholder="Or search city/town manually..."
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] pl-8 pr-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#15803D]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searchingPlace}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {searchingPlace ? 'Finding...' : 'Set Area'}
                </button>

                {placeResults.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-slate-200 rounded-lg shadow-lg max-h-44 overflow-y-auto divide-y divide-slate-100">
                    {placeResults.map((place) => (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => handleSelectManualPlace(place)}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-[#F8FAF6] flex items-center gap-2 cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                        <span className="truncate text-slate-700">{place.displayName || place.formattedName}</span>
                      </button>
                    ))}
                  </div>
                )}
              </form>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                {isSearchingNearby && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#15803D]" />}
                <span>{discoveryStatus}</span>
              </span>
              <span className="text-[10px] text-slate-400">
                Live nearby directory: OpenStreetMap. Listings depend on mapped coverage.
              </span>
            </div>

            {(locationError || nearbyError || (locationMode === 'gps' && gpsStatus.error)) && (
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{locationError || nearbyError || gpsStatus.error}</span>
                </span>
                {nearbyError && (
                  <button
                    type="button"
                    onClick={() => setRetrySeq((s) => s + 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {activeTab === 'map' ? (
        <div className="space-y-6">
          {/* Search & Category Filter Controls */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-col md:flex-row items-center gap-3">
              {/* Search Bar */}
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tractors, harvesters, sprayers, dealers, or repair services..."
                  className="w-full bg-[#F8FAF6] hover:bg-white focus:bg-white border border-slate-200 focus:border-[#15803D] rounded-lg pl-10 pr-8 py-2 text-sm text-[#1F2937] placeholder-slate-400 focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Radius Selector */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-xs font-semibold text-slate-500">Radius</span>
                <select
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="bg-[#F8FAF6] border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#1F2937] outline-none focus:border-[#15803D] cursor-pointer"
                >
                  <option value={15}>15 km</option>
                  <option value={30}>30 km</option>
                  <option value={50}>50 km</option>
                </select>
              </div>

              {/* View Layout Toggle */}
              <div className="flex items-center gap-1 p-1 bg-[#F8FAF6] border border-slate-200 rounded-lg shrink-0 self-end md:self-auto">
                <button
                  onClick={() => setViewMode('split')}
                  className={`px-3 py-1.5 rounded text-xs font-medium ${
                    viewMode === 'split' ? 'bg-white text-[#15803D] font-bold shadow-xs' : 'text-slate-600'
                  }`}
                  title="Map & List"
                >
                  Split View
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`px-3 py-1.5 rounded text-xs font-medium ${
                    viewMode === 'map' ? 'bg-white text-[#15803D] font-bold shadow-xs' : 'text-slate-600'
                  }`}
                  title="Map Only"
                >
                  Map Only
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1.5 rounded text-xs font-medium ${
                    viewMode === 'list' ? 'bg-white text-[#15803D] font-bold shadow-xs' : 'text-slate-600'
                  }`}
                  title="List Only"
                >
                  List Only
                </button>
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categoryTabs.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1 rounded-md text-xs whitespace-nowrap transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-[#15803D] text-white font-medium'
                      : 'bg-[#F8FAF6] text-[#64748B] hover:text-[#1F2937] border border-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Map and Catalogue Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Map Column */}
            {(viewMode === 'split' || viewMode === 'map') && (
              <div
                className={`${
                  viewMode === 'map' ? 'lg:col-span-12' : 'lg:col-span-7'
                } sticky top-20`}
              >
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between mb-3 text-xs text-[#64748B]">
                    <span className="font-semibold text-[#1F2937]">
                      Machinery & Custom Hiring Service Map
                    </span>
                    <span>{filteredDealers.length} Locations Marked</span>
                  </div>

                  <LeafletMap
                    center={mapCenter}
                    zoom={selectedDealer ? 14 : 11}
                    markers={mapMarkers}
                    selectedId={selectedDealer?.id}
                    onSelectMarker={(dealer) => {
                      if (dealer.id !== 'user-pin') {
                        setSelectedDealer(dealer);
                      }
                    }}
                    allowLocationPick={allowMapPick}
                    onLocationSelect={handleMapLocationPick}
                    pickedLocation={locationMode === 'manual' && manualPlace ? [manualPlace.latitude, manualPlace.longitude] : null}
                    showLayerToggle
                    height={viewMode === 'map' ? '540px' : '480px'}
                  />

                  <div className="mt-3 flex flex-wrap items-center justify-between text-xs text-[#64748B] gap-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> You
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" /> Tractors
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" /> Dealers
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" /> Rentals
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" /> Repair
                      </span>
                    </div>
                    <span>Click any marker for contact & directions</span>
                  </div>
                </div>
              </div>
            )}

            {/* List / Catalogue Column */}
            {(viewMode === 'split' || viewMode === 'list') && (
              <div
                className={`${
                  viewMode === 'list' ? 'lg:col-span-12' : 'lg:col-span-5'
                } space-y-4`}
              >
                <div className="flex items-center justify-between text-xs text-[#64748B] px-1">
                  <span className="font-semibold text-[#1F2937]">
                    Nearby Equipment Providers ({filteredDealers.length})
                  </span>
                  <span>Sorted by Distance</span>
                </div>

                {filteredDealers.map((item) => {
                  const isSelected = selectedDealer?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedDealer(item)}
                      className={`group bg-white rounded-xl border p-4.5 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#15803D] ring-2 ring-[#DCFCE7] shadow-xs'
                          : 'border-slate-200 hover:border-[#15803D] shadow-2xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                              style={{
                                backgroundColor: '#F1F5F9',
                                color: item.color,
                              }}
                            >
                              {item.type}
                            </span>
                            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                              {item.distanceKm != null ? `${item.distanceKm} km away` : 'Distance unavailable'}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-[#1F2937] group-hover:text-[#15803D] transition-colors mt-1">
                            {item.title}
                          </h3>
                        </div>

                        <span className="text-[11px] font-semibold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded whitespace-nowrap">
                          {item.pricingType}
                        </span>
                      </div>

                      <p className="text-xs text-[#64748B] mt-2 line-clamp-2">
                        {item.description}
                      </p>

                      {/* Equipment Tags */}
                      <div className="mt-3 flex flex-wrap gap-1">
                        {item.availableEquipment.map((eq) => (
                          <span
                            key={eq}
                            className="text-[11px] text-[#1F2937] bg-[#F8FAF6] border border-slate-200 px-2 py-0.5 rounded"
                          >
                            {eq}
                          </span>
                        ))}
                      </div>

                      {/* Pricing, Address, Directions */}
                      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col gap-1.5 text-xs text-[#64748B]">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#14532D]">{item.rate}</span>
                          <span className="text-slate-400">{item.dealership}</span>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="flex items-center gap-1 truncate max-w-[200px]">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {item.address}
                          </span>

                          <a
                            href={Array.isArray(item.position)
                              ? `https://www.google.com/maps/dir/?api=1&destination=${item.position[0]},${item.position[1]}`
                              : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.title}, ${item.address}`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 font-semibold text-[#15803D] hover:underline shrink-0"
                          >
                            Directions
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {isSearchingNearby && filteredDealers.length === 0 && (
                  <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-[#64748B]">
                    <Loader2 className="w-7 h-7 text-[#15803D] animate-spin mx-auto mb-2" />
                    <p className="text-sm font-semibold text-[#1F2937]">Searching nearby agricultural providers...</p>
                    <p className="text-xs text-slate-400 mt-1">Scanning OpenStreetMap within {radiusKm} km of {activeLocationLabel}.</p>
                  </div>
                )}

                {!isSearchingNearby && filteredDealers.length === 0 && (
                  <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-[#64748B] space-y-2">
                    <Wrench className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-sm font-semibold text-[#1F2937]">No equipment or dealers found</p>
                    <p className="text-xs text-slate-400">
                      Try clearing your search query, selecting &quot;All Equipment &amp; Hubs&quot;, or expanding the radius to 50 km.
                    </p>
                    {radiusKm < 50 && hasUserCoords && (
                      <button
                        type="button"
                        onClick={() => setRadiusKm(50)}
                        className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DCFCE7] hover:bg-emerald-200 text-[#14532D] text-xs font-semibold cursor-pointer"
                      >
                        Expand Search to 50 km
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Calculators Tab */
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {farmingCalculators.map((calc) => {
              const Icon = calc.icon;
              return (
                <div
                  key={calc.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveCalculator(calc.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setActiveCalculator(calc.id);
                    }
                  }}
                  className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between hover:border-[#15803D] hover:shadow-sm transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  aria-label={`Open ${calc.title}`}
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-3">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-[#1F2937]">{calc.title}</h3>
                    <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">{calc.desc}</p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                      <span>Open Calculator</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Calculator Guidance Note */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            <div className="text-xs text-[#64748B] leading-relaxed">
              <span className="font-bold text-[#1F2937]">Agronomic planning reference: </span>
              Calculations provide baseline estimates according to standard agricultural extension guidelines. For precise site-specific dosages, integrate with the AgriSphere Soil Health STCR calculator.
            </div>
          </div>
        </div>
      )}

      {/* Calculator Modal */}
      {activeCalculator && (
        <CalculatorModal
          type={activeCalculator}
          activeField={activeField}
          onClose={() => setActiveCalculator(null)}
        />
      )}
    </div>
  );
};

// Reusable Calculator Modal
function CalculatorModal({ type, activeField, onClose }) {
  const [values, setValues] = useState({
    area: activeField?.area_acres != null ? Number(activeField.area_acres) : 1,
    seedRate: 20,
    plants: 100,
    waterPerPlant: 5,
    yield: 10,
    price: 20,
    cost: 50000,
    n: 40,
    p: 20,
    k: 20,
    fertilizerN: 46,
  });

  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));

  const result = useMemo(() => {
    if (type === 'seed')
      return `${(Number(values.area) * Number(values.seedRate)).toFixed(1)} kg`;
    if (type === 'water')
      return `${(Number(values.plants) * Number(values.waterPerPlant)).toLocaleString()} L / day`;
    if (type === 'profit') {
      const revenue = Number(values.yield) * Number(values.price) * Number(values.area);
      return `₹${(revenue - Number(values.cost)).toLocaleString()}`;
    }
    return `${((Number(values.area) * Number(values.n)) / Number(values.fertilizerN)).toFixed(1)} kg urea`;
  }, [type, values]);

  const configs = {
    fertilizer: [
      ['area', 'Plot Area (acres)'],
      ['n', 'Nitrogen Target (kg/acre)'],
      ['fertilizerN', 'Nitrogen in Fertilizer (%) (e.g. 46% for Urea)'],
    ],
    seed: [
      ['area', 'Plot Area (acres)'],
      ['seedRate', 'Recommended Seed Rate (kg/acre)'],
    ],
    water: [
      ['plants', 'Total Number of Plants'],
      ['waterPerPlant', 'Water Requirement (Liters/plant/day)'],
    ],
    profit: [
      ['area', 'Plot Area (acres)'],
      ['yield', 'Expected Yield (Quintals/acre)'],
      ['price', 'Expected Market Price (₹/Quintal)'],
      ['cost', 'Total Input & Cultivation Cost (₹)'],
    ],
  };

  const labels = {
    fertilizer: 'Estimated Fertilizer Quantity Needed',
    seed: 'Total Seed Quantity Required',
    water: 'Estimated Daily Irrigation Water Needed',
    profit: 'Projected Net Farming Margin',
  };

  const currentTitle = farmingCalculators.find((c) => c.id === type)?.title;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white p-6 border border-slate-200 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#15803D]">
              Agricultural Calculator
            </span>
            <h2 className="text-lg font-bold text-[#1F2937] mt-0.5">{currentTitle}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 grid gap-3.5">
          {configs[type].map(([key, label]) => (
            <label key={key} className="block text-xs font-semibold text-[#1F2937]">
              {label}
              <input
                type="number"
                min="0"
                value={values[key]}
                onChange={(e) => set(key, e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAF6] focus:bg-white px-3 py-2 text-sm text-[#1F2937] outline-none focus:border-[#15803D]"
              />
            </label>
          ))}
        </div>

        <div className="mt-5 rounded-lg bg-[#DCFCE7] p-4 text-center border border-emerald-200">
          <p className="text-xs font-semibold text-[#14532D]">{labels[type]}</p>
          <p className="text-2xl font-black text-[#15803D] mt-1">{result}</p>
        </div>

        <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
          <button
            onClick={() =>
              setValues({
                area: 1,
                seedRate: 20,
                plants: 100,
                waterPerPlant: 5,
                yield: 10,
                price: 20,
                cost: 50000,
                n: 40,
                p: 20,
                k: 20,
                fertilizerN: 46,
              })
            }
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#15803D] text-white font-medium hover:bg-[#14532D]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default ToolsPage;
