import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Sprout,
  Plus,
  Edit2,
  X,
  AlertCircle,
  Navigation,
  Trash2,
  Save,
  Search,
  Loader2,
  CheckCircle2,
  Ruler,
  RefreshCw,
} from 'lucide-react';
import LeafletMap from '../../components/common/LeafletMap.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { reverseGeocode, searchPlaces } from '../../services/geocodingService.js';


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
    fieldsError,
    selectActiveField,
    addField,
    updateField,
    deleteField,
    reloadFields,
    requestGpsHint,
  } = useLocationContext();

  const [searchParams, setSearchParams] = useSearchParams();
  // View: 'existing' (My Farm field cards) | 'add' (Add Field registration form)
  const [activeTab, setActiveTab] = useState(() =>
    searchParams.get('action') === 'add' ? 'add' : 'existing'
  );

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setActiveTab('add');
    }
  }, [searchParams]);

  const [serverError, setServerError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [activatingId, setActivatingId] = useState(null);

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

  // Add Field form state
  const [newFieldName, setNewFieldName] = useState('');
  const [newCropName, setNewCropName] = useState('');
  const [newAreaAcres, setNewAreaAcres] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newDistrict, setNewDistrict] = useState('');
  const [newState, setNewState] = useState('');
  const [newPincode, setNewPincode] = useState('');
  const [newCoords, setNewCoords] = useState(null);
  const [mapCenter, setMapCenter] = useState(
    activeField?.latitude != null && activeField?.longitude != null
      ? [Number(activeField.latitude), Number(activeField.longitude)]
      : null
  );
  const [mapZoom, setMapZoom] = useState(activeField ? 14 : 5);
  const [newPlaceQuery, setNewPlaceQuery] = useState('');
  const [newPlaceResults, setNewPlaceResults] = useState([]);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);
  const [isFetchingGps, setIsFetchingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [isGeocodingNewPin, setIsGeocodingNewPin] = useState(false);
  const [newLocationMode, setNewLocationMode] = useState('map'); // 'gps' | 'map'
  const [isCreatingField, setIsCreatingField] = useState(false);

  const handleSelectActiveField = async (field) => {
    if (activeField?.id === field.id) return;
    setServerError('');
    setStatusMessage('');
    setActivatingId(field.id);
    try {
      await selectActiveField(field.id);
      setStatusMessage(`Active field switched to "${field.field_name}".`);
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Unable to switch active field.');
    } finally {
      setActivatingId(null);
    }
  };

  // Edit field details handlers
  const openEditFieldModal = (e, field) => {
    e.stopPropagation();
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
      setFieldToDelete(null);
      setStatusMessage(`Deleted field "${deletedName}".`);
    } catch (err) {
      setServerError(err?.response?.data?.message || 'Failed to delete field.');
    } finally {
      setIsDeletingField(false);
    }
  };

  // Add Field: GPS, search, and reverse geocode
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
      setGpsError(
        err?.message || 'Location permission denied or unavailable. Please choose manually on the map.'
      );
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
      setServerError('Please choose "Use Current Location" or "Choose Manually on Map" to set your field location.');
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
      const savedName = newFieldName.trim();
      await addField({
        fieldName: savedName,
        address: resolvedAddress,
        latitude: Number(newCoords[0]),
        longitude: Number(newCoords[1]),
        city: newCity.trim() || null,
        district: newDistrict.trim() || null,
        state: newState.trim() || null,
        pincode: newPincode.trim() || null,
        cropName: newCropName.trim() || null,
        areaAcres: newAreaAcres ? Number(newAreaAcres) : null,
        // Preserve existing active-field selection if one is already active
        isActive: !activeField,
      });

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
      if (searchParams.has('action')) setSearchParams({});
      setStatusMessage(`Added field "${savedName}" successfully.`);
      await reloadFields();
    } catch (err) {
      setServerError(err?.response?.data?.message || err?.message || 'Failed to register agricultural field.');
    } finally {
      setIsCreatingField(false);
    }
  };

  const mapMarkers = useMemo(() => {
    if (!newCoords) return [];
    return [
      {
        id: 'new-field-pin',
        title: newFieldName || 'New Field Location',
        type: 'Selected Pin',
        position: newCoords,
        color: '#15803D',
        description: newAddress || 'Selected field pin',
      },
    ];
  }, [newCoords, newFieldName, newAddress]);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header matching design reference */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D] text-white flex items-center justify-center shadow-xs shrink-0">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#14532D] tracking-tight">
              My Farm
            </h1>
            <p className="text-sm text-[#64748B]">
              Your registered agricultural fields
            </p>
          </div>
        </div>

        {activeTab === 'existing' ? (
          <button
            type="button"
            onClick={() => {
              setServerError('');
              setActiveTab('add');
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Field</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setActiveTab('existing');
              if (searchParams.has('action')) setSearchParams({});
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#1F2937] cursor-pointer self-start sm:self-auto"
          >
            <span>Back to My Farm</span>
          </button>
        )}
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

      {/* Existing Registered Fields View */}
      {activeTab === 'existing' ? (
        <div className="space-y-4">
          {fieldsLoading && fields.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center text-center space-y-2">
              <Loader2 className="w-7 h-7 animate-spin text-[#15803D]" />
              <p className="text-sm font-semibold text-[#14532D]">Loading your registered fields...</p>
            </div>
          ) : fieldsError && fields.length === 0 ? (
            <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
              <p className="text-sm font-bold text-rose-900">Unable to load registered fields</p>
              <p className="text-xs text-rose-700 max-w-md mx-auto">{fieldsError}</p>
              <button
                type="button"
                onClick={reloadFields}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : fields.length === 0 ? (
            <div className="bg-white rounded-2xl border border-emerald-200 p-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
                <Sprout className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-[#14532D]">No agricultural fields registered yet</h2>
                <p className="text-xs text-[#64748B] max-w-md mx-auto">
                  Add your first field to unlock hyper-local weather forecasts, nearby market buyers, and crop advisories.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('add')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Field</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {fields.map((field) => {
                const isSelected = activeField?.id === field.id;
                const displayAddress =
                  field.address ||
                  [field.city, field.district, field.state, field.pincode].filter(Boolean).join(', ');

                return (
                  <div
                    key={field.id}
                    onClick={() => handleSelectActiveField(field)}
                    className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-400 ring-1 ring-emerald-200 shadow-xs'
                        : 'border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    {/* Left Visual Thumbnail */}
                    <div className="relative w-full sm:w-44 h-28 rounded-xl overflow-hidden bg-gradient-to-br from-[#14532D] via-[#15803D] to-[#65A30D] shrink-0 flex items-center justify-center">
                      <Sprout className="w-12 h-12 text-emerald-100/80" />
                      {isSelected ? (
                        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#15803D] border border-emerald-300/60 text-white text-[11px] font-bold shadow-xs">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Active Field</span>
                        </span>
                      ) : (
                        <span className="absolute bottom-2 left-2 inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/90 text-[#14532D] text-[10px] font-semibold">
                          {activatingId === field.id ? 'Activating...' : 'Click to Activate'}
                        </span>
                      )}
                    </div>

                    {/* Middle Field Details */}
                    <div className="flex-1 min-w-0 space-y-2.5">
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-[#14532D] truncate">
                          {field.field_name}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] flex items-start gap-1.5 mt-1">
                          <MapPin className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{displayAddress}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#DCFCE7] text-[#14532D] text-xs font-semibold">
                          <Sprout className="w-3.5 h-3.5 text-[#15803D]" />
                          <span>Crop: {field.crop_name || 'Not specified'}</span>
                        </span>

                        {field.area_acres != null && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FEF9E7] border border-amber-100 text-[#14532D] text-xs font-semibold">
                            <Ruler className="w-3.5 h-3.5 text-[#15803D]" />
                            <span>Area: {formatAreaValue(field.area_acres, 2)} Acres</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={(e) => openEditFieldModal(e, field)}
                        className="w-10 h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#15803D] flex items-center justify-center transition-colors cursor-pointer"
                        title="Edit field"
                        aria-label={`Edit ${field.field_name}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFieldToDelete(field);
                        }}
                        className="w-10 h-10 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                        title="Delete field"
                        aria-label={`Delete ${field.field_name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Add Field View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateNewField}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
          >
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[#14532D]">Add New Agricultural Field</h2>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F2937] mb-1">Field Name *</label>
              <input
                type="text"
                required
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                placeholder="e.g., Krishna"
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
                  placeholder="e.g., Coconut, Paddy"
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
                  placeholder="e.g., 0.46"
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

            {/* Automatic Location Summary */}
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

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <form onSubmit={handleSearchNewPlace} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={newPlaceQuery}
                  onChange={(e) => setNewPlaceQuery(e.target.value)}
                  placeholder="Search village, taluk, or locality..."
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

            {newCoords || mapCenter ? <LeafletMap
              center={newCoords || mapCenter}
              zoom={newCoords ? 16 : mapZoom}
              allowLocationPick
              markers={mapMarkers}
              pickedLocation={newCoords}
              onLocationSelect={handlePickNewMapPoint}
              height="440px"
            /> : <div className="h-[420px] flex items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-500">Search for the field location or use GPS to open the map at that location.</div>}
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
              Are you sure you want to delete <strong>{fieldToDelete.field_name}</strong>? This will remove this field without affecting your other fields or account.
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
    </div>
  );
};

export default FarmPage;
