export function resolveActiveField(fields, savedSelectedId, backendActiveField) {
  const registered = Array.isArray(fields) ? fields : [];
  return (
    registered.find((field) => String(field.id) === String(savedSelectedId)) ||
    registered.find((field) => String(field.id) === String(backendActiveField?.id)) ||
    registered.find((field) => field.is_active) ||
    registered[0] ||
    null
  );
}

export function getFieldCoordinates(field) {
  if (!field?.id) return null;
  if (field.latitude == null || field.latitude === '' || field.longitude == null || field.longitude === '') return null;
  const lat = Number(field.latitude);
  const lng = Number(field.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}
