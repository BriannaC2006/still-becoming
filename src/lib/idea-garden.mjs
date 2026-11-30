export const ideaCategories = [
  {id:'art-digital',zh:'艺术与数字体验',en:'Art & digital experiences',note:'ART, SPACE & POSSIBILITIES'},
  {id:'music-sensory',zh:'音乐与感官交互',en:'Music & sensory interaction',note:'SOUND, SENSE & INTERACTION'},
  {id:'emotional-spaces',zh:'情绪与精神空间',en:'Emotional & inner spaces',note:'ROOM TO FEEL'},
  {id:'education-knowledge',zh:'教育与知识',en:'Education & knowledge',note:'QUESTIONS & DISCOVERY'},
  {id:'personal-tools',zh:'个人效率与工具',en:'Personal tools & productivity',note:'SMALL TOOLS, OPEN IDEAS'},
];
export const ideaStageLabel = (stage,lang='zh') => ({
  seed:lang==='zh'?'灵感':'Idea',
  exploring:lang==='zh'?'探索':'Exploration',
  prototype:lang==='zh'?'原型':'Prototype',
  project:lang==='zh'?'正式项目':'Project',
  shelved:lang==='zh'?'暂时搁置':'Set aside',
}[stage] || stage);
export const ideaChapterTitles=['灵感来源','初步构想','希望实现的体验','后续思考记录'];
export function notebookSections(html='') {
  const headings=[...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)];
  const meaningful=value=>/<(?:img|video|audio|iframe|svg|canvas|astro-island)\b/i.test(value)||value.replace(/<[^>]*>/g,'').replace(/&#(?:160|xA0);|&nbsp;/gi,'').trim().length>0;
  const clean=value=>value.replace(/<!--[\s\S]*?-->/g,'').trim();
  const sections=[];
  const preamble=clean(html.slice(0,headings[0]?.index??html.length));
  if(meaningful(preamble))sections.push({html:preamble,title:'',anchor:''});
  for(let i=0;i<headings.length;i++) {
    const match=headings[i];
    const body=clean(html.slice(match.index+match[0].length,headings[i+1]?.index??html.length));
    if(!meaningful(body))continue;
    sections.push({title:match[1].replace(/<[^>]*>/g,''),anchor:match[0].match(/\bid="([^"]+)"/)?.[1]||'',html:match[0]+body});
  }
  return sections;
}
