/** One publication boundary for routes, listings, relations, and feeds. */
export function canPublish(data) {
  return data.draft === false && data.reviewStatus === 'approved' && data.placeholder === false;
}
export function isVisible(data, localPreview = false) {
  return canPublish(data) || (localPreview && data.localPreview === true);
}
