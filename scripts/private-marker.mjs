// Short original names may also be fragments of ordinary words (e.g. an acronym).
// Detect whole ASCII tokens; keep literal matching for names in other scripts.
export function containsPrivateMarker(text,marker) {
  if(!/^[\x20-\x7e]+$/.test(marker))return text.includes(marker);
  const escaped=marker.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  return new RegExp(`(^|[^A-Za-z0-9_])${escaped}(?=$|[^A-Za-z0-9_])`,'u').test(text);
}
