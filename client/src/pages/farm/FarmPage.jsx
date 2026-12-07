import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Warehouse,
  MapPin,
  Sprout,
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
  Ruler,
  Crosshair,
  RefreshCw,
} from 'lucide-react';
import LeafletMap from '../../components/common/LeafletMap.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { reverseGeocode, searchPlaces } from '../../services/geocodingService.js';
import { farmApi } from '../../services/api.js';
import { measurePolygon } from '../../utils/geodesicArea.js';

const DEFAULT_INDIA_CENTER = [20.5937, 78.9629];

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

const FarmPage = () => {
  const {
    fields,
    activeField,
    fieldsLoading,
    selectActiveField,
    addField,
    updateField,
    deleteField,
    reloadFields,
    requestGpsHint,
  } = useLocationContext();
  const { isAuthenticated, faceVerifiedForSession, user } = useAuth();

  // Farm holding & polygon boundaries persisted in Supabase (farms + farm_plots)
  const [farm, setFarm] = useState(null);
  const [plots, setPlots] = useState([]);
  const [isLoadingFarm, setIsLoadingFarm] = useState(false);
  const [serverError, setServerError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [searchParams, setSearchParams] = useSearchParams();
  // Tab: 'existing' (My Existing Fields) | 'add' (Add New Field)
  const [activeTab, setActiveTab] = useState(() =>
    searchParams.get('action') === 'add' ? 'add' : 'existing'
  );

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setActiveTab('add');
      setDrawMode('idle');
    }
  }, [searchParams]);

  // Selected field ID (synced with activeField)
  const [selectedFieldId, setSelectedFieldId] = useState(activeField?.id || null);

  // Map view state
  const [mapCenter, setMapCenter] = useState(
    activeField?.latitude != null ? [activeField.latitude, activeField.longitude] : DEFAULT_INDIA_CENTER
  );
  const [mapZoom, setMapZoom] = useState(activeField ? 15 : 5);
  const [fitBoundsCoords, setFitBoundsCoords] = useState(null);

  // Polygon drawing / editing state for the selected field
  const [drawMode, setDrawMode] = useState('idle'); // 'idle' | 'draw' | 'edit'
  const [draftPolygon, setDraftPolygon] = useState(null);
  const [drawingProgress, setDrawingProgress] = useState({
    isDrawing: false,
    vertexCount: 0,
    coordinates: [],
  });
  const [isSavingBoundary, setIsSavingBoundary] = useState(false);

  // Edit field details modal
  const [editingField, setEditingField] = useState(null);
  const [editFieldForm, setEditFieldForm] = useState({
    fieldName: '',
    cropName: '',
    areaAcres: '',
    address: '',
    city: '',
    district: '',
    state: '',
    pincode: '',
  });
  const [isSavingFieldEdit, setIsSavingFieldEdit] = useState(false);

  // Delete field confirmation modal
  const [fieldToDelete, setFieldToDelete] = useState(null);
  const [isDeletingField, setIsDeletingField] = useState(false);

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

  // Add New Field form state
  const [newFieldName, setNewFieldName] = useState('');
  const [newCropName, setNewCropName] = useState('');
  const [newAreaAcres, setNewAreaAcres] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newDistrict, setNewDistrict] = useState('');
  const [newState, setNewState] = useState('');
  const [newPincode, setNewPincode] = useState('');
  const [newCoords, setNewCoords] = useState(null);
  const [newPlaceQuery, setNewPlaceQuery] = useState('');
  const [newPlaceResults, setNewPlaceResults] = useState([]);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);
  const [isFetchingGps, setIsFetchingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [isGeocodingNewPin, setIsGeocodingNewPin] = useState(false);
  const [newLocationMode, setNewLocationMode] = useState('map'); // 'gps' | 'map'
  const [isCreatingField, setIsCreatingField] = useState(false);

  // Load farm & saved polygon boundaries
  const loadFarmData = useCallback(async () => {
    if (!isAuthenticated || !faceVerifiedForSession) {
      setFarm(null);
      setPlots([]);
      return;
    }
    setIsLoadingFarm(true);
    try {
      const res = await farmApi.getMyFarm();
      const data = res?.data?.data || {};
      setFarm(data.farm || null);
      setPlots(Array.isArray(data.plots) ? data.plots : []);
    } catch (err) {
      console.warn('Failed to load farm boundary records:', err);
    } finally {
      setIsLoadingFarm(false);
    }
  }, [isAuthenticated, faceVerifiedForSession]);

  useEffect(() => {
    loadFarmData();
  }, [loadFarmData]);

  // Keep selectedFieldId synchronized with activeField / fields
  useEffect(() => {
    if (activeField?.id) {
      setSelectedFieldId(activeField.id);
    } else if (fields.length > 0 && !fields.some((f) => f.id === selectedFieldId)) {
      setSelectedFieldId(fields[0].id);
    } else if (fields.length === 0) {
      setSelectedFieldId(null);
    }
  }, [activeField?.id, fields, selectedFieldId]);

  const selectedField = useMemo(
    () => fields.find((f) => f.id === selectedFieldId) || activeField || fields[0] || null,
    [fields, selectedFieldId, activeField]
  );

  // Match each field to its saved polygon boundary (by field_id or plot_name fallback)
  const fieldPolygonMap = useMemo(() => {
    const map = new Map();
    for (const f of fields) {
      const match =
        plots.find((p) => p.field_id === f.id) ||
        plots.find((p) => (p.plot_name || '').trim().toLowerCase() === (f.field_name || '').trim().toLowerCase());
      if (match) {
        map.set(f.id, match);
      }
    }
    return map;
  }, [fields, plots]);

  const selectedFieldPolygon = selectedField ? fieldPolygonMap.get(selectedField.id) || null : null;

  // Center map on selectedField when switching fields in 'existing' tab
  useEffect(() => {
    if (activeTab !== 'existing' || !selectedField) return;
    if (selectedFieldPolygon?.boundary_coordinates?.length >= 3) {
      setFitBoundsCoords(selectedFieldPolygon.boundary_coordinates);
    } else if (selectedField.latitude != null && selectedField.longitude != null) {
      setFitBoundsCoords(null);
      setMapCenter([Number(selectedField.latitude), Number(selectedField.longitude)]);
      setMapZoom(16);
    }
  }, [activeTab, selectedField, selectedFieldPolygon]);

  // Live geodesic measurement for draft polygon
  const draftMeasurement = useMemo(() => {
    const pts = drawMode === 'draw' && drawingProgress.isDrawing ? drawingProgress.coordinates : draftPolygon;
    if (!pts || pts.length < 3) return null;
    return measurePolygon(pts);
  }, [drawMode, drawingProgress, draftPolygon]);

  // Total registered area across all fields (prefers measured polygon acres if available, otherwise registered area_acres)
  const totalRegisteredAcres = useMemo(() => {
    return fields.reduce((sum, f) => {
      const poly = fieldPolygonMap.get(f.id);
      const acres = poly?.area_acres != null ? Number(poly.area_acres) : Number(f.area_acres || 0);
      return sum + (Number.isFinite(acres) ? acres : 0);
    }, 0);
  }, [fields, fieldPolygonMap]);

  // Select a field in My Farm & sync globally
  const handleSelectField = async (field) => {
    setServerError('');
    setStatusMessage('');
    setDrawMode('idle');
    setDraftPolygon(null);
    setSelectedFieldId(field.id);
    try {
      await selectActiveField(field.id);
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Unable to switch active field.');
    }
  };

  // Start drawing or editing boundary for selectedField
  const handleStartDrawBoundary = () => {
    if (!selectedField) return;
    setServerError('');
    setStatusMessage('');
    setDraftPolygon(null);
    setDrawMode('draw');
    if (selectedField.latitude != null && selectedField.longitude != null) {
      setMapCenter([Number(selectedField.latitude), Number(selectedField.longitude)]);
      setMapZoom(17);
    }
  };

  const handleStartEditBoundary = () => {
    if (!selectedFieldPolygon?.boundary_coordinates?.length) return;
    setServerError('');
    setStatusMessage('');
    setDraftPolygon(selectedFieldPolygon.boundary_coordinates);
    setDrawMode('edit');
  };

  const handleCancelBoundary = () => {
    setDrawMode('idle');
    setDraftPolygon(null);
    setDrawingProgress({ isDrawing: false, vertexCount: 0, coordinates: [] });
  };

  const handleSaveBoundary = async () => {
    if (!selectedField || !draftPolygon || draftPolygon.length < 3) return;
    const measurement = measurePolygon(draftPolygon);
    if (!measurement.isValid) {
      setServerError(measurement.error || 'Please draw a valid closed polygon boundary.');
      return;
    }

    setIsSavingBoundary(true);
    setServerError('');
    setStatusMessage('');
    try {
      const payload = {
        fieldId: selectedField.id,
        plotName: selectedField.field_name,
        cropName: selectedField.crop_name || 'Mixed Crops',
        soilType: farm?.soil_type || SOIL_OPTIONS[0],
        irrigationMethod: IRRIGATION_OPTIONS[0],
        boundaryCoordinates: draftPolygon,
        locationInfo: {
          city: selectedField.city || null,
          district: selectedField.district || null,
          state: selectedField.state || null,
          pincode: selectedField.pincode || null,
          fullAddress: selectedField.address || null,
        },
      };

      let res;
      if (selectedFieldPolygon?.id) {
        res = await farmApi.updatePlot(selectedFieldPolygon.id, payload);
      } else {
        res = await farmApi.createPlot(payload);
      }

      const data = res?.data?.data || {};
      setFarm(data.farm || farm);
      setPlots(Array.isArray(data.plots) ? data.plots : plots);

      // Sync measured acres to farmer_fields if area_acres wasn't set or updated
      if (measurement.areaAcres > 0) {
        await updateField(selectedField.id, {
          areaAcres: Number(measurement.areaAcres.toFixed(2)),
        });
      }

      setDrawMode('idle');
      setDraftPolygon(null);
      setDrawingProgress({ isDrawing: false, vertexCount: 0, coordinates: [] });
      setStatusMessage(
        `Saved boundary for "${selectedField.field_name}" (${formatAreaValue(measurement.areaAcres, 2)} acres).`
      );
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Failed to save field boundary.');
    } finally {
      setIsSavingBoundary(false);
    }
  };

  // Edit field details handlers
  const openEditFieldModal = (field) => {
    setEditingField(field);
    setEditFieldForm({
      fieldName: field.field_name || '',
      cropName: field.crop_name || '',
      areaAcres: field.area_acres != null ? String(field.area_acres) : '',
      address: field.address || '',
      city: field.city || '',
      district: field.district || '',
      state: field.state || '',
      pincode: field.pincode || '',
    });
  };

  const handleSaveFieldEdit = async (e) => {
    e.preventDefault();
    if (!editingField) return;
    setIsSavingFieldEdit(true);
    setServerError('');
    try {
      await updateField(editingField.id, {
        fieldName: editFieldForm.fieldName.trim(),
        cropName: editFieldForm.cropName.trim() || null,
        areaAcres: editFieldForm.areaAcres ? Number(editFieldForm.areaAcres) : null,
        address: editFieldForm.address.trim(),
        city: editFieldForm.city.trim() || null,
        district: editFieldForm.district.trim() || null,
        state: editFieldForm.state.trim() || null,
        pincode: editFieldForm.pincode.trim() || null,
      });
      setEditingField(null);
      setStatusMessage(`Updated details for "${editFieldForm.fieldName.trim()}".`);
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Failed to update field details.');
    } finally {
      setIsSavingFieldEdit(false);
    }
  };

  // Delete field handler
  const handleConfirmDeleteField = async () => {
    if (!fieldToDelete) return;
    setIsDeletingField(true);
    setServerError('');
    try {
      const deletedName = fieldToDelete.field_name;
      await deleteField(fieldToDelete.id);
      await loadFarmData();
      setFieldToDelete(null);
      setStatusMessage(`Deleted field "${deletedName}".`);
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Failed to delete field.');
    } finally {
      setIsDeletingField(false);
    }
  };

  // Save Farm Holding details
  const openFarmModal = () => {
    setFarmForm({
      farmName: farm?.farm_name || `${user?.full_name || 'Farmer'}'s Farm Holding`,
      surveyNumber: farm?.survey_number || '',
      village: farm?.village || selectedField?.city || '',
      district: farm?.district || selectedField?.district || user?.district || '',
      state: farm?.state || selectedField?.state || user?.state || '',
      waterSource: farm?.water_source || '',
      soilType: farm?.soil_type || SOIL_OPTIONS[0],
    });
    setShowFarmModal(true);
  };

  const handleSaveFarmDetails = async (e) => {
    e.preventDefault();
    setIsSavingFarm(true);
    setServerError('');
    try {
      const res = await farmApi.saveMyFarm(farmForm);
      const data = res?.data?.data || {};
      setFarm(data.farm || farm);
      setShowFarmModal(false);
      setStatusMessage('Farm holding details saved.');
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Failed to save farm holding details.');
    } finally {
      setIsSavingFarm(false);
    }
  };

  // Add New Field: GPS, search, and reverse geocode
  const handleDetectNewFieldGps = async () => {
    setNewLocationMode('gps');
    setGpsError('');
    setIsFetchingGps(true);
    try {
      const geo = await requestGpsHint();
      setNewCoords([geo.latitude, geo.longitude]);
      setMapCenter([geo.latitude, geo.longitude]);
      setMapZoom(16);
      setNewAddress(geo.fullAddress || geo.formattedName || 'Current GPS Location');
      setNewCity(geo.city || '');
      setNewDistrict(geo.district || '');
      setNewState(geo.state || '');
      setNewPincode(geo.pincode || '');
    } catch (err) {
      setGpsError(err?.message || 'Location permission denied or unavailable. Please choose manually on the map.');
      setNewLocationMode('map');
    } finally {
      setIsFetchingGps(false);
    }
  };

  const handleSearchNewPlace = async (e) => {
    e.preventDefault();
    if (!newPlaceQuery.trim()) return;
    setIsSearchingPlace(true);
    try {
      const results = await searchPlaces(newPlaceQuery.trim());
      setNewPlaceResults(results);
    } catch {
      setNewPlaceResults([]);
    } finally {
      setIsSearchingPlace(false);
    }
  };

  const handlePickNewMapPoint = async ([lat, lng]) => {
    setNewLocationMode('map');
    setNewCoords([lat, lng]);
    setIsGeocodingNewPin(true);
    try {
      const geo = await reverseGeocode(lat, lng);
      setNewAddress(geo.fullAddress || geo.formattedName || 'Selected Map Location');
      setNewCity(geo.city || '');
      setNewDistrict(geo.district || '');
      setNewState(geo.state || '');
      setNewPincode(geo.pincode || '');
    } catch {
      setNewAddress('Selected Map Location');
    } finally {
      setIsGeocodingNewPin(false);
    }
  };

  const handleCreateNewField = async (e) => {
    e.preventDefault();
    if (!newCoords) {
      setServerError('Please use "Use Current Location" or "Choose Manually on Map" to set your field location.');
      return;
    }
    if (newFieldName.trim().length < 2) {
      setServerError('Please enter a valid field name (at least 2 characters).');
      return;
    }

    const resolvedAddress =
      newAddress.trim() ||
      [newCity, newDistrict, newState].filter(Boolean).join(', ') ||
      'Selected Farm Location';

    setIsCreatingField(true);
    setServerError('');
    setStatusMessage('');
    try {
      const created = await addField({
        fieldName: newFieldName.trim(),
        address: resolvedAddress,
        latitude: Number(newCoords[0]),
        longitude: Number(newCoords[1]),
        city: newCity.trim() || null,
        district: newDistrict.trim() || null,
        state: newState.trim() || null,
        pincode: newPincode.trim() || null,
        cropName: newCropName.trim() || null,
        areaAcres: newAreaAcres ? Number(newAreaAcres) : null,
        isActive: true,
      });

      const createdField = created?.activeField || created?.field;
      if (createdField?.id) {
        setSelectedFieldId(createdField.id);
      }
      setNewFieldName('');
      setNewCropName('');
      setNewAreaAcres('');
      setNewAddress('');
      setNewCity('');
      setNewDistrict('');
      setNewState('');
      setNewPincode('');
      setNewCoords(null);
      setActiveTab('existing');
      setStatusMessage(`Registered new field "${newFieldName.trim()}" and synced it across AgriSphere.`);
      await reloadFields();
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Failed to register new field.');
    } finally {
      setIsCreatingField(false);
    }
  };

  // Map polygons & markers for 'existing' vs 'add' tab
  const mapPolygons = useMemo(() => {
    if (activeTab !== 'existing') return [];
    const list = [];
    fields.forEach((f, idx) => {
      const poly = fieldPolygonMap.get(f.id);
      if (!poly?.boundary_coordinates?.length) return;
      // Hide polygon being edited because LeafletMap renders editablePolygon separately
      if (drawMode === 'edit' && f.id === selectedField?.id) return;
      const palette = PLOT_COLORS[idx % PLOT_COLORS.length];
      const isSelected = f.id === selectedField?.id;
      list.push({
        id: poly.id,
        coordinates: poly.boundary_coordinates,
        color: isSelected ? '#15803D' : palette.stroke,
        fillColor: isSelected ? '#22C55E' : palette.fill,
        fillOpacity: isSelected ? 0.35 : 0.18,
        weight: isSelected ? 3 : 2,
        title: `${f.field_name} (${formatAreaValue(poly.area_acres, 2)} acres)`,
      });
    });
    return list;
  }, [activeTab, fields, fieldPolygonMap, drawMode, selectedField?.id]);

  const mapMarkers = useMemo(() => {
    if (activeTab === 'add') {
      return newCoords
        ? [
            {
              id: 'new-field-pin',
              title: newFieldName || 'New Field Location',
              type: 'Selected Pin',
              position: newCoords,
              color: '#15803D',
              description: newAddress || `${newCoords[0].toFixed(5)}, ${newCoords[1].toFixed(5)}`,
            },
          ]
        : [];
    }

    return fields
      .filter((f) => f.latitude != null && f.longitude != null)
      .map((f) => ({
        id: f.id,
        title: f.field_name,
        type: f.id === selectedField?.id ? 'Active Field' : 'Registered Field',
        position: [Number(f.latitude), Number(f.longitude)],
        color: f.id === selectedField?.id ? '#15803D' : '#2563EB',
        address: [f.city, f.district, f.state].filter(Boolean).join(', ') || f.address,
        description: `${f.crop_name || 'Crop not set'} · ${f.area_acres ? `${f.area_acres} acres` : 'Registered location'}`,
      }));
  }, [activeTab, newCoords, newFieldName, newAddress, fields, selectedField?.id]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Farm Header & Farmer Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-md mb-2">
            <Warehouse className="w-3.5 h-3.5" />
            <span>Permanent Farm & Field Management</span>
          </div>
          <h1 className="text-2xl font-bold text-[#14532D]">
            {farm?.farm_name || `${user?.full_name || 'Farmer'}'s Farm`}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Farmer: <strong className="text-[#1F2937]">{user?.full_name || 'Authenticated Farmer'}</strong>
            {user?.email ? ` · ${user.email}` : ''}
            {farm?.district || selectedField?.district ? ` · ${farm?.district || selectedField?.district}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openFarmModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#1F2937] transition-colors cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Edit Farm Details</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('existing');
              if (searchParams.has('action')) setSearchParams({});
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'existing'
                ? 'bg-[#15803D] text-white shadow-2xs'
                : 'border border-slate-200 bg-white text-[#1F2937] hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>My Existing Fields ({fields.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('add');
              setDrawMode('idle');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'add'
                ? 'bg-[#15803D] text-white shadow-2xs'
                : 'border border-emerald-200 bg-[#DCFCE7] text-[#14532D] hover:bg-emerald-200/70'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Field</span>
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-[#64748B] font-medium">Registered Fields</p>
          <p className="text-2xl font-bold text-[#14532D] mt-1">{fields.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-[#64748B] font-medium">Total Registered Area</p>
          <p className="text-2xl font-bold text-[#14532D] mt-1">
            {formatAreaValue(totalRegisteredAcres, 2)} <span className="text-sm font-semibold">acres</span>
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-[#64748B] font-medium">Active Selected Field</p>
          <p className="text-lg font-bold text-[#1F2937] mt-1 truncate">
            {selectedField?.field_name || 'None'}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-[#64748B] font-medium">Saved Polygon Boundaries</p>
          <p className="text-2xl font-bold text-[#15803D] mt-1">
            {fieldPolygonMap.size} <span className="text-xs font-normal text-[#64748B]">of {fields.length}</span>
          </p>
        </div>
      </div>

      {/* Alerts */}
      {serverError && (
        <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{serverError}</span>
          </div>
          <button type="button" onClick={() => setServerError('')} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {statusMessage && (
        <div className="p-4 rounded-xl border border-emerald-200 bg-[#DCFCE7]/70 text-[#14532D] text-xs font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#15803D]" />
            <span>{statusMessage}</span>
          </div>
          <button type="button" onClick={() => setStatusMessage('')} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Content */}
      {activeTab === 'existing' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Existing Fields List + Selected Field Details */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#14532D]">My Existing Fields</h2>
                {(fieldsLoading || isLoadingFarm) && (
                  <Loader2 className="w-4 h-4 animate-spin text-[#15803D]" />
                )}
              </div>

              {fields.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#F8FAF6] border border-slate-200 text-center space-y-3">
                  <Sprout className="w-8 h-8 text-[#15803D] mx-auto" />
                  <p className="text-sm font-bold text-[#1F2937]">No registered fields yet</p>
                  <p className="text-xs text-[#64748B]">
                    Register your first agricultural field to sync Weather, Marketplace, and Farm Boundary mapping.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('add')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Field</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {fields.map((field) => {
                    const isSelected = selectedField?.id === field.id;
                    const linkedPoly = fieldPolygonMap.get(field.id);
                    const displayAcres =
                      linkedPoly?.area_acres != null ? linkedPoly.area_acres : field.area_acres;

                    return (
                      <div
                        key={field.id}
                        onClick={() => handleSelectField(field)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#15803D] bg-[#F8FAF6] ring-1 ring-[#15803D]'
                            : 'border-slate-200 bg-white hover:border-emerald-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-[#1F2937]">{field.field_name}</span>
                              {field.is_active && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D]">
                                  Active
                                </span>
                              )}
                              {linkedPoly && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                                  Boundary Saved
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#64748B] mt-0.5">
                              {[field.city, field.district, field.state].filter(Boolean).join(', ') || field.address}
                            </p>
                          </div>
                          <span className="text-xs font-bold text-[#15803D] shrink-0">
                            {displayAcres != null ? `${formatAreaValue(displayAcres, 2)} ac` : '—'}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748B]">
                          <span>Crop: <strong className="text-[#1F2937]">{field.crop_name || 'Not specified'}</strong></span>
                          <span>
                            {Number(field.latitude).toFixed(4)}°, {Number(field.longitude).toFixed(4)}°
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Field Complete Details */}
            {selectedField && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#14532D]">{selectedField.field_name}</h3>
                    <p className="text-xs text-[#64748B]">Saved Field Record</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditFieldModal(selectedField)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                      title="Edit field details"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFieldToDelete(selectedField)}
                      className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                      title="Delete field"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-lg bg-[#F8FAF6] border border-slate-100">
                    <span className="text-[#64748B] block">Primary Crop</span>
                    <span className="font-bold text-[#1F2937]">{selectedField.crop_name || 'Not specified'}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F8FAF6] border border-slate-100">
                    <span className="text-[#64748B] block">Field Area</span>
                    <span className="font-bold text-[#1F2937]">
                      {selectedFieldPolygon?.area_acres != null
                        ? `${formatAreaValue(selectedFieldPolygon.area_acres, 2)} acres (Measured)`
                        : selectedField.area_acres != null
                        ? `${formatAreaValue(selectedField.area_acres, 2)} acres`
                        : 'Area not entered'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F8FAF6] border border-slate-100 col-span-2">
                    <span className="text-[#64748B] block">Village / Locality & Address</span>
                    <span className="font-semibold text-[#1F2937]">
                      {[selectedField.city, selectedField.district, selectedField.state, selectedField.pincode]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                    <span className="block text-[11px] text-[#64748B] mt-0.5">{selectedField.address}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#F8FAF6] border border-slate-100 col-span-2">
                    <span className="text-[#64748B] block">Saved Coordinates</span>
                    <span className="font-mono font-semibold text-[#14532D]">
                      {Number(selectedField.latitude).toFixed(6)}, {Number(selectedField.longitude).toFixed(6)}
                    </span>
                  </div>
                </div>

                {/* Polygon Boundary Details & Controls */}
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#14532D] flex items-center gap-1.5">
                      <Ruler className="w-3.5 h-3.5 text-[#15803D]" />
                      <span>Field Boundary & Area</span>
                    </span>
                    {selectedFieldPolygon && (
                      <span className="text-[11px] font-semibold text-[#15803D]">
                        {formatAreaValue(selectedFieldPolygon.area_hectares, 3)} ha · {formatAreaValue(selectedFieldPolygon.area_sqm, 0)} m²
                      </span>
                    )}
                  </div>

                  {drawMode === 'idle' ? (
                    <div className="flex flex-wrap gap-2">
                      {!selectedFieldPolygon ? (
                        <button
                          type="button"
                          onClick={handleStartDrawBoundary}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold cursor-pointer"
                        >
                          <PenTool className="w-3.5 h-3.5" />
                          <span>Draw Boundary</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStartEditBoundary}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Boundary</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 space-y-2.5">
                      <p className="text-xs font-semibold text-[#14532D]">
                        {drawMode === 'draw'
                          ? 'Click points on the map around your field boundary, then click the first point to close.'
                          : 'Drag boundary vertices on the map to adjust the shape.'}
                      </p>
                      {draftMeasurement?.isValid && (
                        <p className="text-xs font-bold text-[#15803D]">
                          Measured: {formatAreaValue(draftMeasurement.areaAcres, 2)} acres ({formatAreaValue(draftMeasurement.areaHectares, 3)} ha)
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSaveBoundary}
                          disabled={isSavingBoundary || !draftPolygon || draftPolygon.length < 3}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                        >
                          {isSavingBoundary ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                          <span>Save Boundary</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelBoundary}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Interactive Map */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-[#14532D]">Farm & Field Boundary Map</h2>
                <p className="text-xs text-[#64748B]">
                  {selectedField
                    ? `Showing ${selectedField.field_name} (${Number(selectedField.latitude).toFixed(4)}°, ${Number(selectedField.longitude).toFixed(4)}°)`
                    : 'Select or register a field to view and map its boundaries.'}
                </p>
              </div>
              {selectedField && (
                <button
                  type="button"
                  onClick={() => {
                    setFitBoundsCoords(null);
                    setMapCenter([Number(selectedField.latitude), Number(selectedField.longitude)]);
                    setMapZoom(16);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Center on Field</span>
                </button>
              )}
            </div>

            <LeafletMap
              center={mapCenter}
              zoom={mapZoom}
              fitBoundsCoords={fitBoundsCoords}
              markers={mapMarkers}
              polygons={mapPolygons}
              drawMode={drawMode}
              editablePolygon={drawMode === 'edit' ? draftPolygon : null}
              selectedId={selectedField?.id}
              onPolygonCreated={(coords) => setDraftPolygon(coords)}
              onPolygonEdited={(coords) => setDraftPolygon(coords)}
              onDrawingProgress={(progress) => setDrawingProgress(progress)}
              onMarkerClick={(marker) => {
                const f = fields.find((x) => x.id === marker.id);
                if (f) handleSelectField(f);
              }}
              height="520px"
            />
          </div>
        </div>
      ) : (
        /* Add New Field View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateNewField}
            className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[#14532D]">Add New Agricultural Field</h2>
              <button
                type="button"
                onClick={() => setActiveTab('existing')}
                className="text-xs font-semibold text-[#64748B] hover:text-[#1F2937] cursor-pointer"
              >
                Back to My Fields
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F2937] mb-1">Field Name *</label>
              <input
                type="text"
                required
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                placeholder="e.g., North Paddy Plot"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#15803D]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">Primary Crop</label>
                <input
                  type="text"
                  value={newCropName}
                  onChange={(e) => setNewCropName(e.target.value)}
                  placeholder="e.g., Arecanut, Paddy"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#15803D]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">Area (Acres)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={newAreaAcres}
                  onChange={(e) => setNewAreaAcres(e.target.value)}
                  placeholder="e.g., 2.5"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#15803D]"
                />
              </div>
            </div>

            {/* Two Clear Location Selection Methods */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-[#1F2937]">Location Selection *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDetectNewFieldGps}
                  disabled={isFetchingGps}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                    newLocationMode === 'gps' && newCoords
                      ? 'bg-[#15803D] text-white border-[#15803D]'
                      : 'bg-[#F8FAF6] text-[#14532D] border-emerald-200 hover:bg-[#DCFCE7]'
                  }`}
                >
                  {isFetchingGps ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                  <span>Use Current Location</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewLocationMode('map')}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                    newLocationMode === 'map'
                      ? 'bg-[#15803D] text-white border-[#15803D]'
                      : 'bg-white text-[#1F2937] border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Choose Manually on Map</span>
                </button>
              </div>
              {gpsError && (
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                  {gpsError}
                </p>
              )}
            </div>

            {/* Automatic Location Summary (Human-readable only, no raw coordinates) */}
            <div className="p-3.5 rounded-lg bg-[#F8FAF6] border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14532D]">Selected Location Summary</span>
                {isGeocodingNewPin && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#15803D]">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Resolving locality...</span>
                  </span>
                )}
              </div>
              {newCoords ? (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {[newCity, newDistrict, newState].filter(Boolean).join(', ') || 'Location confirmed'}
                    </span>
                  </p>
                  {newAddress && (
                    <p className="text-[11px] text-[#64748B] leading-relaxed">{newAddress}</p>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-[#64748B]">
                  Choose &ldquo;Use Current Location&rdquo; or search and pin your field on the map.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isCreatingField || !newCoords || newFieldName.trim().length < 2}
              className="w-full py-2.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isCreatingField ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Confirm & Save Field</span>
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <form onSubmit={handleSearchNewPlace} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={newPlaceQuery}
                  onChange={(e) => setNewPlaceQuery(e.target.value)}
                  placeholder="Search village, taluk, or landmark..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#15803D]"
                />
              </div>
              <button
                type="submit"
                disabled={isSearchingPlace}
                className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
              >
                {isSearchingPlace ? 'Searching...' : 'Search'}
              </button>
            </form>

            {newPlaceResults.length > 0 && (
              <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-36 overflow-y-auto">
                {newPlaceResults.map((place, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      handlePickNewMapPoint([place.latitude, place.longitude]);
                      setMapCenter([place.latitude, place.longitude]);
                      setMapZoom(15);
                      setNewPlaceResults([]);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-[#F8FAF6] flex items-center gap-2 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                    <span className="truncate">{place.formattedName || place.fullAddress}</span>
                  </button>
                ))}
              </div>
            )}

            <LeafletMap
              center={newCoords || mapCenter}
              zoom={newCoords ? 16 : mapZoom}
              allowLocationPick
              markers={mapMarkers}
              pickedLocation={newCoords}
              onLocationSelect={handlePickNewMapPoint}
              height="440px"
            />
          </div>
        </div>
      )}

      {/* Edit Field Details Modal */}
      {editingField && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveFieldEdit}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14532D]">Edit Field Details</h3>
              <button type="button" onClick={() => setEditingField(null)} className="cursor-pointer">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Field Name *</label>
                <input
                  type="text"
                  required
                  value={editFieldForm.fieldName}
                  onChange={(e) => setEditFieldForm((p) => ({ ...p, fieldName: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Primary Crop</label>
                  <input
                    type="text"
                    value={editFieldForm.cropName}
                    onChange={(e) => setEditFieldForm((p) => ({ ...p, cropName: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Area (Acres)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={editFieldForm.areaAcres}
                    onChange={(e) => setEditFieldForm((p) => ({ ...p, areaAcres: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Address / Locality *</label>
                <textarea
                  rows={2}
                  required
                  value={editFieldForm.address}
                  onChange={(e) => setEditFieldForm((p) => ({ ...p, address: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={editFieldForm.city}
                  onChange={(e) => setEditFieldForm((p) => ({ ...p, city: e.target.value }))}
                  placeholder="City / Village"
                  className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                />
                <input
                  type="text"
                  value={editFieldForm.district}
                  onChange={(e) => setEditFieldForm((p) => ({ ...p, district: e.target.value }))}
                  placeholder="District"
                  className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingField(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingFieldEdit}
                className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
              >
                {isSavingFieldEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Field Confirmation Modal */}
      {fieldToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-rose-900">Delete Field?</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete <strong>{fieldToDelete.field_name}</strong>? This will remove this field and its saved boundary, without affecting your other fields or account.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFieldToDelete(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteField}
                disabled={isDeletingField}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                {isDeletingField ? 'Deleting...' : 'Delete Field'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Farm Holding Details Modal */}
      {showFarmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveFarmDetails}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14532D]">Edit Farm Holding Details</h3>
              <button type="button" onClick={() => setShowFarmModal(false)} className="cursor-pointer">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Farm Name *</label>
                <input
                  type="text"
                  required
                  value={farmForm.farmName}
                  onChange={(e) => setFarmForm((p) => ({ ...p, farmName: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Village / Locality</label>
                  <input
                    type="text"
                    value={farmForm.village}
                    onChange={(e) => setFarmForm((p) => ({ ...p, village: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={farmForm.district}
                    onChange={(e) => setFarmForm((p) => ({ ...p, district: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Soil Type</label>
                  <select
                    value={farmForm.soilType}
                    onChange={(e) => setFarmForm((p) => ({ ...p, soilType: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                  >
                    {SOIL_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Water Source</label>
                  <input
                    type="text"
                    value={farmForm.waterSource}
                    onChange={(e) => setFarmForm((p) => ({ ...p, waterSource: e.target.value }))}
                    placeholder="e.g., Borewell, Canal"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-[#15803D]"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFarmModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingFarm}
                className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
              >
                {isSavingFarm ? 'Saving...' : 'Save Farm'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default FarmPage;
