import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MapPin,
  Search,
  Navigation,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
  Trash2,
  Edit2,
  Sprout,
  ArrowRight,
  X,
} from 'lucide-react';
import LeafletMap from '../../components/common/LeafletMap.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';

const DEFAULT_MAP_VIEW = [15.8497, 74.4977];

const FieldRegistrationPage = () => {
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const { isAuthenticated, needsCombinedOnboarding, needsFaceVerification, isInitializing } = useAuth();
  const {
    fields,
    activeField,
    addField,
    updateField,
    deleteField,
    selectActiveField,
    searchLocations,
    reverseGeocode,
    requestGpsHint,
  } = useLocationContext();

  const [fieldName, setFieldName] = useState('');
  const [cropName, setCropName] = useState('');
  const [areaAcres, setAreaAcres] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [pickedCoords, setPickedCoords] = useState(null); // [lat, lng]
  const [editingFieldId, setEditingFieldId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [addressLoading, setAddressLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldToDelete, setFieldToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const detectMandatoryLocation = async () => {
    setGpsLoading(true);
    setGpsError('');
    setError('');
    try {
      const hint = await requestGpsHint();
      const lat = Number(hint.latitude);
      const lng = Number(hint.longitude);
      setPickedCoords([lat, lng]);

      let resolved = hint;
      if (!hint.fullAddress) {
        setAddressLoading(true);
        try {
          resolved = await reverseGeocode(lat, lng);
        } finally {
          setAddressLoading(false);
        }
      }

      setAddress(resolved.fullAddress || resolved.formattedName || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      setCity(resolved.city || '');
      setDistrict(resolved.district || '');
      setStateName(resolved.state || '');
      setPincode(resolved.pincode || '');
    } catch (err) {
      setGpsError(
        err?.message ||
          'Location permission is required to automatically detect your field coordinates. Allow location access and click Retry Location, or select your field directly on the map.'
      );
    } finally {
      setGpsLoading(false);
    }
  };

  useEffect(() => {
    const prefill = routeLocation.state?.prefillPlace;
    if (prefill && prefill.latitude != null && prefill.longitude != null) {
      setPickedCoords([Number(prefill.latitude), Number(prefill.longitude)]);
      setAddress(prefill.fullAddress || prefill.displayName || prefill.formattedName || '');
      setCity(prefill.city || '');
      setDistrict(prefill.district || '');
      setStateName(prefill.state || '');
      setPincode(prefill.pincode || '');
      setSearchQuery(prefill.formattedName || prefill.displayName || '');
      return;
    }

    const editField = routeLocation.state?.editField;
    if (editField) {
      handleEditField(editField);
      return;
    }

    // Automatically request browser geolocation on page open for mandatory location detection
    if (isAuthenticated && !needsCombinedOnboarding && !needsFaceVerification && !pickedCoords) {
      detectMandatoryLocation();
    }
  }, [routeLocation.state, isAuthenticated, needsCombinedOnboarding, needsFaceVerification]);

  useEffect(() => {
    if (isInitializing) return;
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }
    if (needsCombinedOnboarding) {
      navigate('/onboarding', { replace: true });
      return;
    }
    if (needsFaceVerification) {
      navigate('/face-verify', { replace: true });
    }
  }, [isInitializing, isAuthenticated, needsCombinedOnboarding, needsFaceVerification, navigate]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setError('');
    try {
      const results = await searchLocations(searchQuery);
      setSearchResults(results || []);
      if (!results || results.length === 0) {
        setError('No matching locations found. Try another town/village name or click directly on the map.');
      }
    } catch {
      setError('Location search failed. Please click directly on the map to pick your field.');
    } finally {
      setSearching(false);
    }
  };

  const handleSelectSearchResult = (item) => {
    const lat = Number(item.latitude);
    const lng = Number(item.longitude);
    setPickedCoords([lat, lng]);
    setAddress(item.fullAddress || item.displayName || item.formattedName || '');
    setCity(item.city || '');
    setDistrict(item.district || '');
    setStateName(item.state || '');
    setPincode(item.pincode || '');
    setSearchResults([]);
    setSearchQuery(item.formattedName || item.displayName || '');
  };

  const handleMapClick = async ([lat, lng]) => {
    setPickedCoords([lat, lng]);
    setError('');
    setGpsError('');
    setAddressLoading(true);
    try {
      const geo = await reverseGeocode(lat, lng);
      setAddress(geo.fullAddress || geo.formattedName || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      setCity(geo.city || '');
      setDistrict(geo.district || '');
      setStateName(geo.state || '');
      setPincode(geo.pincode || '');
    } catch {
      setAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    } finally {
      setAddressLoading(false);
    }
  };

  const handleUseGpsHint = () => {
    detectMandatoryLocation();
  };

  const resetForm = () => {
    setFieldName('');
    setCropName('');
    setAreaAcres('');
    setAddress('');
    setCity('');
    setDistrict('');
    setStateName('');
    setPincode('');
    setPickedCoords(null);
    setEditingFieldId(null);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleSaveField = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (fieldName.trim().length < 2) {
      setError('Please enter a field name (e.g., Field 1 — Mangaluru).');
      return;
    }
    if (!pickedCoords) {
      setError('Please search for a location or click on the interactive map to confirm your field coordinates.');
      return;
    }
    if (address.trim().length < 3) {
      setError('Please provide the field address or locality.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        fieldName: fieldName.trim(),
        address: address.trim(),
        latitude: Number(pickedCoords[0]),
        longitude: Number(pickedCoords[1]),
        city: city.trim() || null,
        district: district.trim() || null,
        state: stateName.trim() || null,
        pincode: pincode.trim() || null,
        cropName: cropName.trim() || null,
        areaAcres: areaAcres ? Number(areaAcres) : null,
        isActive: false,
      };

      if (editingFieldId) {
        await updateField(editingFieldId, payload);
        setSuccessMsg('Field updated successfully!');
        resetForm();
      } else {
        await addField(payload);
        setSuccessMsg('Agricultural field saved! Returning to field selection...');
        resetForm();
        setTimeout(() => navigate('/select-field', { replace: true }), 500);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save agricultural field.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditField = (f) => {
    setEditingFieldId(f.id);
    setFieldName(f.field_name || '');
    setCropName(f.crop_name || '');
    setAreaAcres(f.area_acres != null ? String(f.area_acres) : '');
    setAddress(f.address || '');
    setCity(f.city || '');
    setDistrict(f.district || '');
    setStateName(f.state || '');
    setPincode(f.pincode || '');
    setPickedCoords([Number(f.latitude), Number(f.longitude)]);
    setError('');
    setSuccessMsg('');
  };

  const handleConfirmDeleteField = async () => {
    if (!fieldToDelete) return;
    setDeleting(true);
    setError('');
    try {
      const res = await deleteField(fieldToDelete.id);
      if (editingFieldId === fieldToDelete.id) resetForm();
      setFieldToDelete(null);

      const remaining = res?.fields || [];
      if (remaining.length > 0 && res?.deletedWasActive) {
        navigate('/select-field', { replace: true });
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to delete field.');
    } finally {
      setDeleting(false);
    }
  };

  const handleActivate = async (id) => {
    try {
      await selectActiveField(id);
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to switch active field.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF6] py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#14532D] text-emerald-300 flex items-center justify-center shrink-0">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#14532D]">
                Register Your Agricultural Field
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B]">
                Add your field location to receive agricultural information relevant to your land.
              </p>
            </div>
          </div>

          {fields.length > 0 && (
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold cursor-pointer self-start sm:self-auto"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-[#DCFCE7] border border-emerald-200 text-xs text-[#14532D] flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Add / Edit Field Form */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[#14532D] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#15803D]" />
                {editingFieldId ? 'Edit Field' : 'Add Field'}
              </h2>
              {editingFieldId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Cancel Edit
                </button>
              )}
            </div>

            {/* Location Search */}
            <form onSubmit={handleSearch} className="space-y-2">
              <label className="block text-xs font-bold text-[#1F2937]">
                Search Field Village / Town / Locality
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g. Bantwal, Mangaluru, Belagavi..."
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] pl-9 pr-3 py-2 text-xs text-[#1F2937] focus:bg-white focus:border-[#15803D] outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="px-3.5 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
                >
                  {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
                </button>
              </div>

              {searchResults.length > 0 && (
                <div className="max-h-40 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100 shadow-sm">
                  {searchResults.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectSearchResult(item)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-[#F8FAF6] flex items-start gap-2 cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
                      <span className="text-slate-700 line-clamp-2">{item.displayName || item.formattedName}</span>
                    </button>
                  ))}
                </div>
              )}
            </form>

            {/* Mandatory Current Location Status & Retry Control */}
            <div className="p-3.5 rounded-xl border border-emerald-200 bg-[#DCFCE7]/50 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#14532D] flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Current Device Location (Required)</span>
                </span>
                <button
                  type="button"
                  onClick={handleUseGpsHint}
                  disabled={gpsLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-[11px] font-bold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {gpsLoading ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Detecting...</span>
                    </>
                  ) : (
                    <>
                      <Navigation className="w-3 h-3" />
                      <span>{gpsError ? 'Retry Location' : 'Detect Current Location'}</span>
                    </>
                  )}
                </button>
              </div>

              {gpsLoading && (
                <p className="text-[11px] text-[#15803D] font-medium">
                  Fetching your device coordinates and address...
                </p>
              )}

              {gpsError && (
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                  {gpsError}
                </div>
              )}

              {!gpsLoading && pickedCoords && (
                <p className="text-[11px] text-[#15803D] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Location captured ({pickedCoords[0].toFixed(4)}°N, {pickedCoords[1].toFixed(4)}°E). Drag the map pin or click to adjust.
                  </span>
                </p>
              )}
            </div>

            <form onSubmit={handleSaveField} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Field Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  placeholder="e.g. Field 1 — Mangaluru"
                  className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-3 py-2 text-xs text-[#1F2937] focus:bg-white focus:border-[#15803D] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F2937] mb-1">
                    Primary Crop
                  </label>
                  <input
                    type="text"
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    placeholder="e.g. Paddy, Arecanut"
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-3 py-2 text-xs text-[#1F2937] focus:bg-white focus:border-[#15803D] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F2937] mb-1">
                    Area (Acres)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={areaAcres}
                    onChange={(e) => setAreaAcres(e.target.value)}
                    placeholder="e.g. 2.5"
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-3 py-2 text-xs text-[#1F2937] focus:bg-white focus:border-[#15803D] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F2937] mb-1">Latitude</label>
                  <input
                    type="text"
                    readOnly
                    value={pickedCoords ? pickedCoords[0].toFixed(6) : 'Click map to select'}
                    className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs text-slate-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F2937] mb-1">Longitude</label>
                  <input
                    type="text"
                    readOnly
                    value={pickedCoords ? pickedCoords[1].toFixed(6) : 'Click map to select'}
                    className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs text-slate-600"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#1F2937]">
                    Address / Locality <span className="text-rose-500">*</span>
                  </label>
                  {addressLoading && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#15803D]">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Fetching address...
                    </span>
                  )}
                </div>
                <textarea
                  rows="2"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Automatically filled from your current location or map pin (editable)"
                  className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-3 py-2 text-xs text-[#1F2937] focus:bg-white focus:border-[#15803D] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving || !pickedCoords || address.trim().length < 3}
                className="w-full py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{editingFieldId ? 'Update Field' : 'Confirm & Save Field'}</span>
              </button>
            </form>
          </div>

          {/* Right: Interactive Map + Registered Fields List */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#14532D]">
                  Click Anywhere on the Map to Pin Your Agricultural Field
                </span>
                {pickedCoords && (
                  <span className="text-[#15803D] font-semibold">
                    Selected: {pickedCoords[0].toFixed(4)}°, {pickedCoords[1].toFixed(4)}°
                  </span>
                )}
              </div>

              <LeafletMap
                center={pickedCoords || (activeField ? [activeField.latitude, activeField.longitude] : DEFAULT_MAP_VIEW)}
                zoom={pickedCoords ? 13 : 8}
                allowLocationPick
                pickedLocation={pickedCoords}
                onLocationSelect={handleMapClick}
                markers={fields.map((f) => ({
                  id: f.id,
                  title: f.field_name,
                  type: f.is_active ? 'Active Field' : 'Registered Field',
                  position: [Number(f.latitude), Number(f.longitude)],
                  color: f.is_active ? '#15803D' : '#64748B',
                  address: f.address,
                }))}
                height="340px"
              />
            </div>

            {/* Multiple Registered Fields List */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-[#14532D]">
                  Your Registered Fields ({fields.length})
                </h3>
                <span className="text-[11px] text-[#64748B]">
                  Select a field to load its local weather, markets & advisories
                </span>
              </div>

              {fields.length === 0 ? (
                <p className="text-xs text-[#64748B] py-4 text-center">
                  No fields registered yet. Use the search bar or map on the left to add your first field.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {fields.map((f) => (
                    <div
                      key={f.id}
                      className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        f.is_active
                          ? 'border-[#15803D] bg-[#DCFCE7]/40'
                          : 'border-slate-200 bg-[#F8FAF6]'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#1F2937]">{f.field_name}</span>
                          {f.is_active && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#15803D] text-white">
                              Active Field
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#64748B]">{f.address}</p>
                        <p className="text-[11px] text-slate-500">
                          {Number(f.latitude).toFixed(4)}°N, {Number(f.longitude).toFixed(4)}°E
                          {f.crop_name ? ` · Crop: ${f.crop_name}` : ''}
                          {f.area_acres ? ` · ${f.area_acres} Acres` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!f.is_active && (
                          <button
                            type="button"
                            onClick={() => handleActivate(f.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#14532D] cursor-pointer"
                          >
                            Set Active
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleEditField(f)}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#15803D] cursor-pointer"
                          title="Edit field"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setFieldToDelete(f)}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-rose-600 cursor-pointer"
                          title="Delete field"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Field Confirmation Modal */}
      {fieldToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => !deleting && setFieldToDelete(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5 text-rose-600">
                <Trash2 className="w-5 h-5" />
                <h3 className="text-base font-bold text-slate-900">Delete Agricultural Field</h3>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setFieldToDelete(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
              <p className="font-bold">{fieldToDelete.field_name}</p>
              <p className="text-rose-800">{fieldToDelete.address}</p>
            </div>

            <p className="text-xs text-[#64748B] leading-relaxed">
              Are you sure you want to permanently delete this field? Only this field will be removed; your AgriSphere account and other fields will remain safe.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setFieldToDelete(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDeleteField}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Delete Field</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FieldRegistrationPage;
