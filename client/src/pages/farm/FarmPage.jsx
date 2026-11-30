import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Warehouse,
  MapPin,
  Sprout,
  Droplets,
  Plus,
  Layers,
  Edit2,
  X,
  AlertCircle,
  Navigation,
  Trash2,
  PenTool,
  Save,
  RotateCcw,
  Search,
  Loader2,
  CheckCircle2,
  ShieldAlert,
  Ruler,
  Crosshair,
  LogIn,
  Clock,
} from 'lucide-react';
import LeafletMap from '../../components/common/LeafletMap.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { reverseGeocode, searchPlaces } from '../../services/geocodingService.js';
import { farmApi } from '../../services/api.js';
import { measurePolygon } from '../../utils/geodesicArea.js';

const DEFAULT_FALLBACK_CENTER = [15.8497, 74.4977];

const PLOT_COLORS = [
  { stroke: '#15803D', fill: '#22C55E' },
  { stroke: '#0284C7', fill: '#38BDF8' },
  { stroke: '#D97706', fill: '#FBBF24' },
  { stroke: '#7C3AED', fill: '#A78BFA' },
  { stroke: '#0D9488', fill: '#2DD4BF' },
];

const SOIL_OPTIONS = [
  'Medium Black Soil',
  'Deep Black Cotton Soil',
  'Red Loamy Soil',
  'Clay Loam',
  'Sandy Loam',
  'Alluvial Soil',
];

const IRRIGATION_OPTIONS = [
  'Drip System',
  'Sprinkler System',
  'Flood / Furrow',
  'Canal / Lift Irrigation',
  'Rainfed',
];

function formatAreaValue(value, decimals = 2) {
  return Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatTimestamp(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

const FarmPage = () => {
  const {
    latitude,
    longitude,
    formattedName,
    isGps,
    permissionStatus,
    requestCurrentLocation,
  } = useLocationContext();
  const { isAuthenticated, user, openAuthModal } = useAuth();

  // Persisted farm & plots from backend API (PostgreSQL / server store)
  const [farm, setFarm] = useState(null);
  const [plots, setPlots] = useState([]);
  const [summary, setSummary] = useState({
    plotCount: 0,
    totalAreaSqM: 0,
    totalAreaHectares: 0,
    totalAreaAcres: 0,
  });
  const [isLoadingFarm, setIsLoadingFarm] = useState(false);
  const [serverError, setServerError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // Map navigation & search state (never assumes GPS is the farm)
  const [mapCenter, setMapCenter] = useState(DEFAULT_FALLBACK_CENTER);
  const [mapZoom, setMapZoom] = useState(14);
  const [fitBoundsCoords, setFitBoundsCoords] = useState(null);
  const [selectedPlotId, setSelectedPlotId] = useState(null);

  const [placeQuery, setPlaceQuery] = useState('');
  const [placeResults, setPlaceResults] = useState([]);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);

  // Polygon drawing / editing state
  const [drawMode, setDrawMode] = useState('idle'); // 'idle' | 'draw' | 'edit'
  const [draftPolygon, setDraftPolygon] = useState(null); // [[lat, lng], ...]
  const [drawingProgress, setDrawingProgress] = useState({
    isDrawing: false,
    vertexCount: 0,
    coordinates: [],
  });
  const [editingPlotId, setEditingPlotId] = useState(null);
  const [reverseGeoInfo, setReverseGeoInfo] = useState(null);
  const [isGeocodingBoundary, setIsGeocodingBoundary] = useState(false);

  // Plot details form (shown when saving a drawn/edited boundary or editing plot metadata)
  const [showPlotForm, setShowPlotForm] = useState(false);
  const [plotForm, setPlotForm] = useState({
    plotName: '',
    cropName: '',
    soilType: 'Medium Black Soil',
    irrigationMethod: 'Drip System',
    growthStage: '',
    notes: '',
  });
  const [plotFormErrors, setPlotFormErrors] = useState({});
  const [isSavingPlot, setIsSavingPlot] = useState(false);

  // Farm holding details editor modal
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [farmForm, setFarmForm] = useState({
    farmName: '',
    surveyNumber: '',
    village: '',
    district: '',
    state: '',
    waterSource: '',
    soilType: '',
  });
  const [isSavingFarm, setIsSavingFarm] = useState(false);

  // Delete confirmation state
  const [deletingPlotId, setDeletingPlotId] = useState(null);

  const applyServerFarmState = useCallback((data) => {
    if (!data) return;
    setFarm(data.farm || null);
    setPlots(Array.isArray(data.plots) ? data.plots : []);
    setSummary(
      data.summary || {
        plotCount: 0,
        totalAreaSqM: 0,
        totalAreaHectares: 0,
        totalAreaAcres: 0,
      }
    );
  }, []);

  // Fetch authenticated farmer's persistent farm & plot records
  useEffect(() => {
    if (!isAuthenticated) {
      setFarm(null);
      setPlots([]);
      setSummary({
        plotCount: 0,
        totalAreaSqM: 0,
        totalAreaHectares: 0,
        totalAreaAcres: 0,
      });
      return;
    }

    let cancelled = false;
    setIsLoadingFarm(true);
    setServerError('');

    farmApi
      .getMyFarm()
      .then((res) => {
        if (cancelled) return;
        const data = res?.data?.data;
        applyServerFarmState(data);

        if (data?.plots?.length > 0 && Array.isArray(data.plots[0].boundary_coordinates)) {
          setFitBoundsCoords([...data.plots[0].boundary_coordinates]);
        } else if (data?.farm?.center_latitude != null && data?.farm?.center_longitude != null) {
          setMapCenter([Number(data.farm.center_latitude), Number(data.farm.center_longitude)]);
          setMapZoom(16);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setServerError(
          err?.response?.data?.message || 'Unable to load your saved farm records from the server.'
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingFarm(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, applyServerFarmState]);

  // Use browser GPS only as initial map viewport if user hasn't saved a farm boundary yet
  useEffect(() => {
    if (
      plots.length === 0 &&
      !draftPolygon &&
      farm?.center_latitude == null &&
      latitude != null &&
      longitude != null
    ) {
      setMapCenter([latitude, longitude]);
      setMapZoom(16);
    }
  }, [latitude, longitude, plots.length, draftPolygon, farm]);

  // Debounced place search for manual navigation (especially useful when GPS is denied)
  useEffect(() => {
    const q = placeQuery.trim();
    if (q.length < 2) {
      setPlaceResults([]);
      setIsSearchingPlace(false);
      return;
    }

    setIsSearchingPlace(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchPlaces(q);
        setPlaceResults(results);
      } catch {
        setPlaceResults([]);
      } finally {
        setIsSearchingPlace(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [placeQuery]);

  // Live geodesic measurement of active draft polygon (or in-progress drawing with >=3 points)
  const draftMeasurement = useMemo(() => {
    if (Array.isArray(draftPolygon) && draftPolygon.length >= 3) {
      return measurePolygon(draftPolygon);
    }
    return null;
  }, [draftPolygon]);

  const inProgressPreview = useMemo(() => {
    if (
      drawMode === 'draw' &&
      drawingProgress.isDrawing &&
      Array.isArray(drawingProgress.coordinates) &&
      drawingProgress.coordinates.length >= 3
    ) {
      return measurePolygon(drawingProgress.coordinates);
    }
    return null;
  }, [drawMode, drawingProgress]);

  // Reverse-geocode centroid whenever draft boundary changes
  useEffect(() => {
    if (!draftMeasurement?.isValid || !draftMeasurement.centroid) {
      setReverseGeoInfo(null);
      return;
    }

    let cancelled = false;
    setIsGeocodingBoundary(true);
    const [cLat, cLng] = draftMeasurement.centroid;

    reverseGeocode(cLat, cLng)
      .then((geo) => {
        if (!cancelled) {
          setReverseGeoInfo(geo);
        }
      })
      .catch(() => {
        if (!cancelled) setReverseGeoInfo(null);
      })
      .finally(() => {
        if (!cancelled) setIsGeocodingBoundary(false);
      });

    return () => {
      cancelled = true;
    };
  }, [draftMeasurement?.centroid?.[0], draftMeasurement?.centroid?.[1], draftMeasurement?.isValid]);

  const handleUseCurrentGpsForMap = () => {
    if (latitude != null && longitude != null) {
      setMapCenter([latitude, longitude]);
      setMapZoom(17);
      setStatusMessage(
        `Map centered near your current position (${formattedName}). Draw points around your actual farm boundary.`
      );
    } else {
      requestCurrentLocation();
    }
  };

  const handleSelectSearchedPlace = (place) => {
    setMapCenter([place.latitude, place.longitude]);
    setMapZoom(15);
    setPlaceQuery('');
    setPlaceResults([]);
    setStatusMessage(`Map centered at ${place.formattedName}. Zoom in and draw your farm plot boundary.`);
  };

  const handleStartDrawNew = () => {
    setServerError('');
    setStatusMessage('');
    setEditingPlotId(null);
    setSelectedPlotId(null);
    setDraftPolygon(null);
    setShowPlotForm(false);
    setPlotForm({
      plotName: '',
      cropName: '',
      soilType: farm?.soil_type || 'Medium Black Soil',
      irrigationMethod: 'Drip System',
      growthStage: '',
      notes: '',
    });
    setPlotFormErrors({});
    setDrawMode('draw');
  };

  const handleEnableEditBoundary = () => {
    if (!draftPolygon || draftPolygon.length < 3) return;
    setServerError('');
    setDrawMode('edit');
  };

  const handleClearBoundary = () => {
    setDrawMode('idle');
    setDraftPolygon(null);
    setDrawingProgress({ isDrawing: false, vertexCount: 0, coordinates: [] });
    setReverseGeoInfo(null);
    setShowPlotForm(false);
    setEditingPlotId(null);
    setPlotFormErrors({});
  };

  const handleCancelDrawingOrEdit = () => {
    setDrawMode('idle');
    setDrawingProgress({ isDrawing: false, vertexCount: 0, coordinates: [] });
    if (editingPlotId) {
      const existing = plots.find((p) => p.id === editingPlotId);
      if (existing) {
        setDraftPolygon(null);
      }
    } else {
      setDraftPolygon(null);
    }
    setEditingPlotId(null);
    setShowPlotForm(false);
    setPlotFormErrors({});
  };

  const handleDraftPolygonChange = useCallback((coords) => {
    setDraftPolygon(coords);
    setDrawMode((prev) => (prev === 'draw' ? 'edit' : prev));
  }, []);

  const handleOpenSavePlotForm = () => {
    setServerError('');
    if (!draftMeasurement?.isValid) {
      setServerError(
        draftMeasurement?.error ||
          'Please complete a valid closed polygon boundary (at least 3 points) before saving.'
      );
      return;
    }
    setDrawMode('idle');
    setShowPlotForm(true);
  };

  const handleEditExistingPlot = (plot) => {
    setServerError('');
    setStatusMessage('');
    setSelectedPlotId(plot.id);
    setEditingPlotId(plot.id);
    setDraftPolygon(plot.boundary_coordinates || []);
    if (Array.isArray(plot.boundary_coordinates) && plot.boundary_coordinates.length >= 3) {
      setFitBoundsCoords([...plot.boundary_coordinates]);
    }
    setPlotForm({
      plotName: plot.plot_name || '',
      cropName: plot.crop_name || '',
      soilType: plot.soil_type || 'Medium Black Soil',
      irrigationMethod: plot.irrigation_method || 'Drip System',
      growthStage: plot.growth_stage || '',
      notes: plot.notes || '',
    });
    setPlotFormErrors({});
    setDrawMode('edit');
    setShowPlotForm(true);
  };

  const handleSavePlotSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setStatusMessage('');

    if (!isAuthenticated) {
      openAuthModal('login', 'farmer');
      return;
    }

    const errors = {};
    if (!plotForm.plotName.trim() || plotForm.plotName.trim().length < 2) {
      errors.plotName = 'Plot name must be at least 2 characters.';
    }
    if (!plotForm.cropName.trim() || plotForm.cropName.trim().length < 2) {
      errors.cropName = 'Crop name is required.';
    }
    if (!draftMeasurement?.isValid) {
      errors.boundary =
        draftMeasurement?.error || 'Please draw a valid polygon boundary with at least 3 points.';
    }

    setPlotFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSavingPlot(true);
    try {
      const payload = {
        plotName: plotForm.plotName.trim(),
        cropName: plotForm.cropName.trim(),
        soilType: plotForm.soilType,
        irrigationMethod: plotForm.irrigationMethod,
        growthStage: plotForm.growthStage.trim() || null,
        notes: plotForm.notes.trim() || null,
        boundaryCoordinates: draftMeasurement.coordinates,
        locationInfo: reverseGeoInfo
          ? {
              city: reverseGeoInfo.city,
              district: reverseGeoInfo.district,
              state: reverseGeoInfo.state,
              pincode: reverseGeoInfo.pincode,
              fullAddress: reverseGeoInfo.fullAddress,
            }
          : undefined,
      };

      const res = editingPlotId
        ? await farmApi.updatePlot(editingPlotId, payload)
        : await farmApi.createPlot(payload);

      const data = res?.data?.data;
      applyServerFarmState(data);

      setDrawMode('idle');
      setDraftPolygon(null);
      setEditingPlotId(null);
      setShowPlotForm(false);
      setSelectedPlotId(data?.plot?.id || null);
      if (data?.plot?.boundary_coordinates) {
        setFitBoundsCoords([...data.plot.boundary_coordinates]);
      }
      setStatusMessage(
        editingPlotId
          ? 'Plot boundary and record updated in database.'
          : 'New plot boundary saved and farm total area updated.'
      );
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Failed to save plot boundary.');
    } finally {
      setIsSavingPlot(false);
    }
  };

  const handleConfirmDeletePlot = async (plotId) => {
    if (!isAuthenticated) return;
    setDeletingPlotId(plotId);
    setServerError('');
    try {
      const res = await farmApi.deletePlot(plotId);
      applyServerFarmState(res?.data?.data);
      if (selectedPlotId === plotId) setSelectedPlotId(null);
      if (editingPlotId === plotId) {
        handleClearBoundary();
      }
      setStatusMessage('Plot removed and total farm area recalculated.');
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Failed to delete plot.');
    } finally {
      setDeletingPlotId(null);
    }
  };

  const handleOpenFarmModal = () => {
    setFarmForm({
      farmName: farm?.farm_name || `${user?.full_name || 'Farmer'}'s Farm Holding`,
      surveyNumber: farm?.survey_number || '',
      village: farm?.village || reverseGeoInfo?.city || user?.district || '',
      district: farm?.district || reverseGeoInfo?.district || user?.district || '',
      state: farm?.state || reverseGeoInfo?.state || user?.state || '',
      waterSource: farm?.water_source || '',
      soilType: farm?.soil_type || '',
    });
    setShowFarmModal(true);
  };

  const handleSaveFarmProfile = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal('login', 'farmer');
      return;
    }
    setIsSavingFarm(true);
    setServerError('');
    try {
      const res = await farmApi.upsertFarmProfile({
        farmName: farmForm.farmName.trim(),
        surveyNumber: farmForm.surveyNumber.trim() || null,
        village: farmForm.village.trim() || null,
        district: farmForm.district.trim() || null,
        state: farmForm.state.trim() || null,
        waterSource: farmForm.waterSource.trim() || null,
        soilType: farmForm.soilType.trim() || null,
      });
      applyServerFarmState(res?.data?.data);
      setShowFarmModal(false);
      setStatusMessage('Farm holding details saved.');
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Failed to update farm holding details.');
    } finally {
      setIsSavingFarm(false);
    }
  };

  // Map polygons (hide the plot currently being boundary-edited so draft layer doesn't overlap it)
  const mapPolygons = useMemo(() => {
    return plots
      .filter((p) => p.id !== editingPlotId && Array.isArray(p.boundary_coordinates))
      .map((plot, idx) => {
        const palette = PLOT_COLORS[idx % PLOT_COLORS.length];
        return {
          id: plot.id,
          title: plot.plot_name,
          cropName: plot.crop_name,
          coordinates: plot.boundary_coordinates,
          color: palette.stroke,
          fillColor: palette.fill,
          areaLabel: `${formatAreaValue(plot.area_acres, 3)} acres (${formatAreaValue(plot.area_sqm, 1)} m²)`,
        };
      });
  }, [plots, editingPlotId]);

  // Markers: show current device GPS/selected location separately as reference only
  const mapMarkers = useMemo(() => {
    const items = [];
    if (latitude != null && longitude != null) {
      items.push({
        id: 'device-current-location',
        title: `Your Current Device Location (${formattedName})`,
        type: isGps ? 'Current GPS Position (Reference Only)' : 'Selected Viewing Location',
        position: [latitude, longitude],
        color: '#0284C7',
        description:
          'Reference marker for your current viewing position. Draw a polygon around your actual field to measure farm land.',
      });
    }
    return items;
  }, [latitude, longitude, formattedName, isGps]);

  const activeDisplayMeasurement = draftMeasurement || inProgressPreview;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-md mb-2">
            <Warehouse className="w-3.5 h-3.5" />
            <span>Polygon Land Measurement & Farm Records</span>
          </div>
          <h1 className="text-2xl font-bold text-[#14532D]">My Farm</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Draw exact field boundaries on the map to calculate approximate geodesic land area and manage individual plots.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {isAuthenticated && (
            <button
              type="button"
              onClick={handleOpenFarmModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-[#F8FAF6] hover:bg-white text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Edit Farm Details</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleStartDrawNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs sm:text-sm font-semibold hover:bg-[#14532D] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Draw New Plot</span>
          </button>
        </div>
      </div>

      {/* Authentication Prompt if Guest */}
      {!isAuthenticated && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Sign in to save your measured farm boundaries</p>
              <p className="text-amber-800 mt-0.5">
                You can draw and measure polygons on the map right now. Sign in with your farmer account to store plots persistently and keep your land records private.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white font-bold transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      )}

      {/* Alerts */}
      {serverError && (
        <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-2.5 text-xs">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span className="flex-1">{serverError}</span>
          <button type="button" onClick={() => setServerError('')} className="text-red-500 hover:text-red-700 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-[#F0FDF4] border border-emerald-200 text-[#14532D] flex items-start gap-2.5 text-xs">
          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
          <span className="flex-1 font-medium">{statusMessage}</span>
          <button type="button" onClick={() => setStatusMessage('')} className="text-emerald-600 hover:text-emerald-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Farm Profile & Total Land Area Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Farm Holding</p>
          <h3 className="text-base font-bold text-[#1F2937] mt-1 truncate">
            {farm?.farm_name || (user?.full_name ? `${user.full_name}'s Farm` : 'Unregistered Farm View')}
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5 truncate">
            {farm?.survey_number ? `${farm.survey_number} • ` : ''}
            {farm?.village || farm?.district || 'Draw a plot to auto-detect locality'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-emerald-200 bg-gradient-to-br from-white to-[#F0FDF4] p-4">
          <p className="text-xs font-semibold text-[#15803D] uppercase tracking-wider">Total Measured Area</p>
          {summary.plotCount > 0 ? (
            <>
              <h3 className="text-lg font-extrabold text-[#14532D] mt-1">
                {formatAreaValue(summary.totalAreaAcres, 3)} Acres
              </h3>
              <p className="text-xs text-[#475569] mt-0.5">
                {formatAreaValue(summary.totalAreaHectares, 4)} ha • {formatAreaValue(summary.totalAreaSqM, 1)} m²
              </p>
            </>
          ) : (
            <>
              <h3 className="text-base font-bold text-slate-700 mt-1">Not Measured Yet</h3>
              <p className="text-xs text-[#64748B] mt-0.5">Draw at least 1 plot boundary below</p>
            </>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Measured Field Plots</p>
          <h3 className="text-base font-bold text-[#1F2937] mt-1">
            {summary.plotCount} {summary.plotCount === 1 ? 'Plot' : 'Plots'}
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            {farm?.water_source ? `Water: ${farm.water_source}` : 'Each plot stores polygon & crop data'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Measurement Notice</p>
          <h3 className="text-sm font-bold text-[#1F2937] mt-1 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Approximate Geodesic</span>
          </h3>
          <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
            GPS/map polygon areas are approximate and not legally certified land-survey measurements.
          </p>
        </div>
      </div>

      {/* Interactive Map & Polygon Measurement Section */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
        {/* Top Controls: Location Jump + Draw Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-[#14532D]">Interactive Farm Boundary Map</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Click <strong>Draw Boundary</strong> and select corners around your field, or switch to Satellite view to trace visible bunds.
            </p>
          </div>

          {/* Search Place & GPS Centering (works even if GPS permission is denied) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative min-w-[230px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={placeQuery}
                onChange={(e) => setPlaceQuery(e.target.value)}
                placeholder="Jump to village, taluk, or city..."
                className="w-full bg-[#F8FAF6] border border-slate-200 focus:border-[#15803D] focus:bg-white rounded-lg pl-8 pr-7 py-1.5 text-xs text-[#1F2937] outline-none"
              />
              {isSearchingPlace && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#15803D] absolute right-2.5 top-1/2 -translate-y-1/2" />
              )}
              {placeResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-[500] max-h-48 overflow-y-auto py-1">
                  {placeResults.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => handleSelectSearchedPlace(place)}
                      className="w-full text-left px-3 py-1.5 text-xs hover:bg-[#DCFCE7] text-slate-800 truncate cursor-pointer"
                    >
                      {place.formattedName}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleUseCurrentGpsForMap}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-[#F8FAF6] hover:bg-[#DCFCE7] text-xs font-semibold text-[#14532D] transition-colors cursor-pointer shrink-0"
              title="Center map near your current GPS position (does not set boundary)"
            >
              <Crosshair className="w-3.5 h-3.5 text-[#15803D]" />
              <span>
                {permissionStatus === 'denied'
                  ? 'GPS Denied (Use Search)'
                  : 'Center Map on My GPS'}
              </span>
            </button>
          </div>
        </div>

        {/* Drawing & Editing Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F8FAF6] border border-slate-200 rounded-xl p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleStartDrawNew}
              disabled={drawMode === 'draw'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                drawMode === 'draw'
                  ? 'bg-[#14532D] text-white ring-2 ring-emerald-300'
                  : 'bg-[#15803D] hover:bg-[#14532D] text-white'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>{drawMode === 'draw' ? 'Drawing Active...' : 'Draw Boundary'}</span>
            </button>

            <button
              type="button"
              onClick={handleEnableEditBoundary}
              disabled={!draftPolygon || draftPolygon.length < 3 || drawMode === 'edit'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                drawMode === 'edit'
                  ? 'bg-amber-500 text-white border-amber-600'
                  : 'bg-white hover:bg-amber-50 text-amber-800 border-amber-300'
              }`}
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>{drawMode === 'edit' ? 'Editing Vertices...' : 'Edit Boundary'}</span>
            </button>

            <button
              type="button"
              onClick={handleClearBoundary}
              disabled={!draftPolygon && drawMode === 'idle'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Boundary</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(drawMode !== 'idle' || draftPolygon) && (
              <button
                type="button"
                onClick={handleCancelDrawingOrEdit}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenSavePlotForm}
              disabled={!draftMeasurement?.isValid}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#15803D] hover:bg-[#14532D] text-white transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{editingPlotId ? 'Save Updated Boundary' : 'Save Boundary'}</span>
            </button>
          </div>
        </div>

        {/* Contextual Guidance Banner during Draw / Edit */}
        {drawMode === 'draw' && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-[#14532D] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PenTool className="w-4 h-4 text-[#15803D] shrink-0" />
              <span>
                Click points around your farm boundary on the map ({drawingProgress.vertexCount} points placed). Click the first point or double-click to finish the polygon.
              </span>
            </div>
          </div>
        )}

        {drawMode === 'edit' && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
            <Edit2 className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Drag white corner handles to move points, drag translucent midpoint handles to add points, or right-click a corner point to delete it.
            </span>
          </div>
        )}

        {/* Map + Live Geodesic Area Measurement Readout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8">
            <LeafletMap
              center={mapCenter}
              zoom={mapZoom}
              markers={mapMarkers}
              polygons={mapPolygons}
              selectedPolygonId={selectedPlotId}
              onSelectPolygon={(poly) => {
                setSelectedPlotId(poly.id);
                if (poly.coordinates) setFitBoundsCoords([...poly.coordinates]);
              }}
              draftPolygon={draftPolygon}
              drawMode={drawMode}
              onDraftPolygonChange={handleDraftPolygonChange}
              onDrawingProgress={setDrawingProgress}
              fitPolygonBounds={fitBoundsCoords}
              showLayerToggle={true}
              height="430px"
            />
          </div>

          {/* Live Calculated Area Panel */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-[#F8FAF6] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-[#15803D]" />
                  <h3 className="text-sm font-bold text-[#14532D]">Live Boundary Measurement</h3>
                </div>
                {draftMeasurement?.isValid && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D]">
                    Completed
                  </span>
                )}
                {inProgressPreview?.isValid && !draftMeasurement && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    Drawing Preview
                  </span>
                )}
              </div>

              {activeDisplayMeasurement?.isValid ? (
                <div className="space-y-2.5 text-xs">
                  <div className="bg-white rounded-lg border border-emerald-200 p-3">
                    <span className="text-[11px] font-semibold text-[#64748B] block">Acres</span>
                    <span className="text-xl font-extrabold text-[#14532D]">
                      {formatAreaValue(activeDisplayMeasurement.areaAcres, 4)} ac
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white rounded-lg border border-slate-200 p-2.5">
                      <span className="text-[11px] font-semibold text-[#64748B] block">Hectares</span>
                      <span className="text-sm font-bold text-[#1F2937]">
                        {formatAreaValue(activeDisplayMeasurement.areaHectares, 4)} ha
                      </span>
                    </div>
                    <div className="bg-white rounded-lg border border-slate-200 p-2.5">
                      <span className="text-[11px] font-semibold text-[#64748B] block">Square Metres</span>
                      <span className="text-sm font-bold text-[#1F2937]">
                        {formatAreaValue(activeDisplayMeasurement.areaSqM, 1)} m²
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
                    <span>Perimeter: <strong className="text-slate-800">{formatAreaValue(activeDisplayMeasurement.perimeterM, 1)} m</strong></span>
                    <span>Points: <strong className="text-slate-800">{activeDisplayMeasurement.vertexCount}</strong></span>
                  </div>

                  {draftMeasurement?.centroid && (
                    <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600 space-y-1">
                      <p>
                        <strong>Centroid:</strong> {draftMeasurement.centroid[0].toFixed(5)}°N, {draftMeasurement.centroid[1].toFixed(5)}°E
                      </p>
                      <p className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#15803D] shrink-0" />
                        <span>
                          {isGeocodingBoundary
                            ? 'Resolving farm locality...'
                            : reverseGeoInfo?.formattedName || 'Locality pending'}
                        </span>
                      </p>
                    </div>
                  )}

                  <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-2 leading-relaxed">
                    Approximate geodesic calculation (1 ac = 4046.8564 m², 1 ha = 10000 m²). Not a legally certified survey.
                  </p>
                </div>
              ) : (
                <div className="py-5 text-center space-y-1.5 text-xs">
                  <p className="font-semibold text-slate-700">
                    {draftMeasurement?.error || 'No valid polygon boundary completed'}
                  </p>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">
                    Use <strong>Draw Boundary</strong> and mark at least 3 corners around a field plot to measure area.
                  </p>
                </div>
              )}
            </div>

            {/* Inline Save Plot Form when boundary is ready */}
            {showPlotForm && draftMeasurement?.isValid && (
              <form
                onSubmit={handleSavePlotSubmit}
                className="rounded-xl border border-emerald-200 bg-white p-4 space-y-3 text-xs shadow-xs"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h4 className="font-bold text-[#14532D]">
                    {editingPlotId ? 'Update Plot Record' : 'Save Measured Plot'}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowPlotForm(false)}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Plot Name *</label>
                  <input
                    type="text"
                    required
                    value={plotForm.plotName}
                    onChange={(e) => {
                      setPlotForm((p) => ({ ...p, plotName: e.target.value }));
                      if (plotFormErrors.plotName) setPlotFormErrors((er) => ({ ...er, plotName: '' }));
                    }}
                    placeholder="e.g. East Canal Plot A"
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-3 py-2 text-xs outline-none focus:border-[#15803D] focus:bg-white"
                  />
                  {plotFormErrors.plotName && (
                    <p className="text-[11px] text-red-600 mt-0.5">{plotFormErrors.plotName}</p>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Crop Name *</label>
                  <input
                    type="text"
                    required
                    value={plotForm.cropName}
                    onChange={(e) => {
                      setPlotForm((p) => ({ ...p, cropName: e.target.value }));
                      if (plotFormErrors.cropName) setPlotFormErrors((er) => ({ ...er, cropName: '' }));
                    }}
                    placeholder="e.g. Maize / Sugarcane / Tomato"
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-3 py-2 text-xs outline-none focus:border-[#15803D] focus:bg-white"
                  />
                  {plotFormErrors.cropName && (
                    <p className="text-[11px] text-red-600 mt-0.5">{plotFormErrors.cropName}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Soil Type *</label>
                    <select
                      value={plotForm.soilType}
                      onChange={(e) => setPlotForm((p) => ({ ...p, soilType: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-2.5 py-2 text-xs outline-none focus:border-[#15803D]"
                    >
                      {SOIL_OPTIONS.map((soil) => (
                        <option key={soil} value={soil}>
                          {soil}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Irrigation *</label>
                    <select
                      value={plotForm.irrigationMethod}
                      onChange={(e) =>
                        setPlotForm((p) => ({ ...p, irrigationMethod: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-2.5 py-2 text-xs outline-none focus:border-[#15803D]"
                    >
                      {IRRIGATION_OPTIONS.map((irr) => (
                        <option key={irr} value={irr}>
                          {irr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Growth Stage (Optional)</label>
                  <input
                    type="text"
                    value={plotForm.growthStage}
                    onChange={(e) => setPlotForm((p) => ({ ...p, growthStage: e.target.value }))}
                    placeholder="e.g. Vegetative Stage (Day 30)"
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-3 py-2 text-xs outline-none focus:border-[#15803D] focus:bg-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleCancelDrawingOrEdit}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingPlot}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white font-bold cursor-pointer disabled:opacity-60"
                  >
                    {isSavingPlot && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingPlotId ? 'Update Plot' : 'Save Plot'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Saved Field Plots List */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-[#14532D]">
              Measured Field Plots ({plots.length})
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Each plot stores its polygon boundary, geodesic area, crop, soil, irrigation, and timestamps.
            </p>
          </div>
          {summary.plotCount > 0 && (
            <div className="text-xs font-bold text-[#14532D] bg-[#DCFCE7] px-3 py-1.5 rounded-lg self-start sm:self-auto">
              Total: {formatAreaValue(summary.totalAreaAcres, 3)} Acres ({formatAreaValue(summary.totalAreaHectares, 4)} ha)
            </div>
          )}
        </div>

        {isLoadingFarm ? (
          <div className="py-12 text-center text-xs text-[#64748B] space-y-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#15803D] mx-auto" />
            <p>Loading your farm records...</p>
          </div>
        ) : plots.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1F2937]">No field plots measured yet</h3>
              <p className="text-xs text-[#64748B] max-w-md mx-auto mt-1">
                Click <strong>Draw Boundary</strong> above to trace the corners of your first field plot on the map and calculate its area in m², hectares, and acres.
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartDrawNew}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Start Drawing First Plot</span>
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plots.map((plot, idx) => {
              const palette = PLOT_COLORS[idx % PLOT_COLORS.length];
              const isSelected = selectedPlotId === plot.id;

              return (
                <div
                  key={plot.id}
                  className={`rounded-xl border p-4.5 flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'bg-[#F0FDF4] border-[#15803D] ring-2 ring-[#15803D]/20'
                      : 'bg-[#F8FAF6] border-slate-200 hover:border-[#15803D]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: palette.stroke }}
                          />
                          <h3 className="text-sm font-bold text-[#1F2937] truncate">
                            {plot.plot_name}
                          </h3>
                        </div>
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5" title={plot.id}>
                          ID: {plot.id.slice(0, 8).toUpperCase()}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditExistingPlot(plot)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#15803D] hover:bg-white transition-colors cursor-pointer"
                          title="Edit plot boundary and details"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmDeletePlot(plot.id)}
                          disabled={deletingPlotId === plot.id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
                          title="Delete plot"
                        >
                          {deletingPlotId === plot.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Area Readout */}
                    <div className="bg-white rounded-lg border border-slate-200 p-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[#14532D] text-sm">
                          {formatAreaValue(plot.area_acres, 3)} Acres
                        </span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                          Approx.
                        </span>
                      </div>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        {formatAreaValue(plot.area_hectares, 4)} ha • {formatAreaValue(plot.area_sqm, 1)} m²
                      </p>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between text-[#64748B]">
                        <span className="flex items-center gap-1">
                          <Sprout className="w-3.5 h-3.5 text-[#15803D]" />
                          Crop:
                        </span>
                        <span className="font-semibold text-[#1F2937]">{plot.crop_name}</span>
                      </div>
                      <div className="flex justify-between text-[#64748B]">
                        <span className="flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-slate-400" />
                          Soil:
                        </span>
                        <span className="text-[#1F2937]">{plot.soil_type}</span>
                      </div>
                      <div className="flex justify-between text-[#64748B]">
                        <span className="flex items-center gap-1">
                          <Droplets className="w-3.5 h-3.5 text-sky-600" />
                          Irrigation:
                        </span>
                        <span className="text-[#1F2937]">{plot.irrigation_method}</span>
                      </div>
                      {plot.growth_stage && (
                        <div className="flex justify-between text-[#64748B]">
                          <span>Stage:</span>
                          <span className="text-[#14532D] font-medium">{plot.growth_stage}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-2">
                    <div className="text-[10px] text-slate-500 space-y-0.5">
                      <p className="flex items-center gap-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>Created: {formatTimestamp(plot.created_at)}</span>
                      </p>
                      <p className="pl-4">Updated: {formatTimestamp(plot.updated_at)}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlotId(plot.id);
                        if (Array.isArray(plot.boundary_coordinates)) {
                          setFitBoundsCoords([...plot.boundary_coordinates]);
                        }
                      }}
                      className="w-full py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-[#DCFCE7] hover:border-emerald-300 text-xs font-semibold text-[#14532D] transition-colors cursor-pointer"
                    >
                      Focus Boundary on Map
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Farm Holding Metadata Modal */}
      {showFarmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setShowFarmModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#14532D]">Farm Holding Details</h3>
              <button
                type="button"
                onClick={() => setShowFarmModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFarmProfile} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Farm Name *</label>
                <input
                  type="text"
                  required
                  value={farmForm.farmName}
                  onChange={(e) => setFarmForm((f) => ({ ...f, farmName: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#15803D]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Land Survey / Khata Reference (Optional)
                </label>
                <input
                  type="text"
                  value={farmForm.surveyNumber}
                  onChange={(e) => setFarmForm((f) => ({ ...f, surveyNumber: e.target.value }))}
                  placeholder="Enter only if officially known"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#15803D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Village / Town</label>
                  <input
                    type="text"
                    value={farmForm.village}
                    onChange={(e) => setFarmForm((f) => ({ ...f, village: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={farmForm.district}
                    onChange={(e) => setFarmForm((f) => ({ ...f, district: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#15803D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Primary Water Source</label>
                  <input
                    type="text"
                    value={farmForm.waterSource}
                    onChange={(e) => setFarmForm((f) => ({ ...f, waterSource: e.target.value }))}
                    placeholder="e.g. Borewell & Drip"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Predominant Soil</label>
                  <input
                    type="text"
                    value={farmForm.soilType}
                    onChange={(e) => setFarmForm((f) => ({ ...f, soilType: e.target.value }))}
                    placeholder="e.g. Medium Black Soil"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#15803D]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowFarmModal(false)}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingFarm}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {isSavingFarm && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Farm Details</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmPage;
