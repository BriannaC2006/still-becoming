// Shared by rendering, review export, build checks, and the Git boundary.
export const entryImages = data => [...(data.screenshots || []),...(data.images || [])];
