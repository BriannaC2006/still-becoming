// A narrow guard for common accidental exports; human review remains essential.
export function assertPublicText(text) {
  const checks=[
    [/<!--\s*(?:TODO|INTERNAL|PRIVATE)\b/i,'unfinished editorial comments'],
    [/(?:待填写|待补充|待本人|待确认|待核实|未确认的占位|REPLACE_ME|\bTBD\b|\bTODO\b)/i,'unconfirmed placeholders'],
    [/(?:\/Users\/|\/home\/[^/\s]+\/|file:\/\/|private\/(?:notes|imports)\/|127\.0\.0\.1|localhost(?::\d+)?)/i,'private paths or local-only addresses'],
    [/(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-(?:proj-)?[A-Za-z0-9_-]{20,}|AKIA[A-Z0-9]{16})\b)/,'credential-like text'],
    [/(?:password|api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*["']?[^\s"']{8,}/i,'possible credential assignment'],
    [/^#{1,6}\s*(?:内部开发备注|内部备注|验收步骤|待填写清单|Internal notes|Developer notes)\s*$/im,'internal development notes'],
  ];
  for(const [pattern,label]of checks)if(pattern.test(text))throw new Error(`Public text contains ${label}. Remove it or keep it in private editorial notes before review.`);
}

const publicFields={
  projects:['started','status','featured','order','coverLabel','tone','screenshots','links','stack','relatedPosts','milestones'],
  journal:['category','format','occurred','origin','basedOn','relatedProjects','showInJournal','sequence'],
  timeline:['occurred','kind','relatedProjects','relatedPosts'],
  lab:['kind','stage','categories','order','images','references','relatedIdeas','relatedProjects','relatedPosts','demo'],
};
export function assertPublicSnapshot(collection,data,body) {
  const common=['title','description','lang','slug','translationKey','date','updated','tags','draft','reviewStatus','placeholder','localPreview'];
  const allowed=[...common,...publicFields[collection]||[]];
  if(Object.keys(data).some(key=>!allowed.includes(key)))throw new Error('Public snapshots contain unsupported metadata. Keep source records and editorial notes in private files.');
  if(collection==='journal' && data.showInJournal!==undefined && typeof data.showInJournal!=='boolean')throw new Error('showInJournal must be a boolean.');
  for(const [field,fields]of [['screenshots',['src','alt','width','height','caption']],['images',['src','alt','width','height','caption']],['references',['label','url']],['milestones',['id','title','date','kind','summary']],['links',['label','url']]]) {
    for(const item of data[field]||[])if(Object.keys(item).some(key=>!fields.includes(key)))throw new Error('Public snapshots contain private or unsupported nested metadata.');
  }
  for(const link of [...data.links||[],...data.references||[]]) {
    const url=new URL(link.url);
    if(url.protocol!=='https:'||url.username||url.password||url.hostname==='localhost'||url.hostname.endsWith('.local')||/^(?:127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2[0-9]|3[01])\.)/.test(url.hostname)||url.hostname==='[::1]'||[...url.searchParams.keys()].some(key=>/^(token|key|api[_-]?key|password|secret|signature|access[_-]?token)$/i.test(key)))throw new Error('Project entrances must be public HTTPS URLs without credentials.');
  }
  assertPublicText(JSON.stringify(data)+'\n'+body);
}
