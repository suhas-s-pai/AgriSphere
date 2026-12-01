import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sprout,
  MapPin,
  Plus,
  Edit2,
  Trash2,
  ArrowRight,
  Loader2,
  AlertCircle,
  LogOut,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';

const SelectFieldPage = () => {
  const navigate = useNavigate();
  const {
    user,
    isAuthenticated,
    isInitializing,
    needsCombinedOnboarding,
    needsFaceVerification,
    logout,
  } = useAuth();
  const {
    fields,
    activeField,
    fieldsLoading,
    selectActiveField,
    deleteField,
    clearSessionLocation,
  } = useLocationContext();

  const [selectingId, setSelectingId] = useState(null);
  const [fieldToDelete, setFieldToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isInitializing || fieldsLoading) return;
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
      return;
    }
    if (fields.length === 0) {
      navigate('/field-registration', { replace: true });
    }
  }, [
    isInitializing,
    fieldsLoading,
    isAuthenticated,
    needsCombinedOnboarding,
    needsFaceVerification,
    fields.length,
    navigate,
  ]);

  const handleSelectField = async (fieldId) => {
    setError('');
    setSelectingId(fieldId);
    try {
      await selectActiveField(fieldId);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to activate selected field.');
      setSelectingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!fieldToDelete) return;
    setDeleting(true);
    setError('');
    try {
      const res = await deleteField(fieldToDelete.id);
      setFieldToDelete(null);
      const remaining = res?.fields || [];
      if (remaining.length === 0) {
        navigate('/field-registration', { replace: true });
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete agricultural field.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSignOut = async () => {
    clearSessionLocation();
    await logout();
    navigate('/', { replace: true });
  };

  if (isInitializing || fieldsLoading) {
    return (
      <div className="min-h-screen bg-[#FAF9F5] flex flex-col items-center justify-center p-4 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#15803D]" />
        <p className="text-xs font-semibold text-[#64748B]">Loading your registered fields...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F5] py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#15803D] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#14532D]">
                Select Your Field
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B]">
                Welcome back, <span className="font-semibold text-slate-800">{user?.full_name || 'Farmer'}</span>. Choose which agricultural field to open for this session.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => navigate('/field-registration')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Field</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Registered Fields Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map((field) => {
            const isCurrentSession = activeField?.id === field.id;
            const isBusy = selectingId === field.id;

            return (
              <div
                key={field.id}
                className={`bg-white rounded-2xl border p-5 flex flex-col justify-between transition-all shadow-2xs ${
                  isCurrentSession
                    ? 'border-[#15803D] ring-2 ring-[#DCFCE7]'
                    : 'border-slate-200 hover:border-[#15803D]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-[#14532D] leading-snug">
                          {field.field_name}
                        </h2>
                        <p className="text-xs text-[#64748B]">
                          {[field.city, field.district, field.state].filter(Boolean).join(', ') || field.address}
                        </p>
                      </div>
                    </div>

                    {isCurrentSession && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        Active
                      </span>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8FAF6] border border-slate-100 text-xs text-slate-600 space-y-1">
                    <p className="line-clamp-2">{field.address}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] text-slate-500">
                      <span>
                        Coords: {Number(field.latitude).toFixed(4)}°N, {Number(field.longitude).toFixed(4)}°E
                      </span>
                      {field.crop_name && <span>• Crop: {field.crop_name}</span>}
                      {field.area_acres && <span>• Area: {field.area_acres} Acres</span>}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => navigate('/field-registration', { state: { editField: field } })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:text-[#15803D] hover:bg-[#F8FAF6] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFieldToDelete(field)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSelectField(field.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {isBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <span>Open Field</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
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
              Are you sure you want to permanently delete this field? Only this field and its field-specific selection will be removed; your AgriSphere account and other fields will remain safe.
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
                onClick={handleConfirmDelete}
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

export default SelectFieldPage;
