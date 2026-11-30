// Project prose stays ordinary Markdown. These top-level headings define the reading order.
export const storyChapters = [
  {id:'origin',zh:'故事的起点',en:'Where the story began',prompt:'为什么开始；当时的问题、目标与个人角色。'},
  {id:'making',zh:'从想法到现实',en:'From idea to reality',prompt:'原型、设计与开发过程，以及可以核实的进展。'},
  {id:'choices',zh:'一路上的选择',en:'Choices along the way',prompt:'关键选择、考虑过的方案与当时的依据。'},
  {id:'learning',zh:'我学到了什么',en:'What I learned',prompt:'实际困难、失败尝试、经验与本人撰写的反思。'},
  {id:'present',zh:'现在的样子',en:'The work today',prompt:'当前版本、真实成果、截图与可公开的网站入口。'},
  {id:'continuing',zh:'故事还在继续',en:'The story continues',prompt:'由本人确认的未来方向；相关手记会自动关联。'},
];
export function splitProjectStory(html='') {
  // Only the six canonical h2 headings are chapter boundaries. h3 remains prose.
  const headings=[...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map(match=>({match,text:match[1].replace(/<[^>]*>/g,'').trim()}));
  const boundaries=headings.map(item=>({...item,chapter:storyChapters.find(chapter=>[chapter.zh,chapter.en].includes(item.text))})).filter(item=>item.chapter);
  if(!boundaries.length)return null; // Existing free-form Markdown / MDX remains readable.
  const sections={};
  for(let i=0;i<boundaries.length;i++) {
    const {match,chapter}=boundaries[i];
    if(sections[chapter.id]!==undefined)throw new Error(`Duplicate project story chapter: ${chapter.id}`);
    sections[chapter.id]=html.slice(match.index+match[0].length,boundaries[i+1]?.match.index??html.length).replace(/<!--[\s\S]*?-->/g,'').trim();
  }
  const preamble=html.slice(0,boundaries[0].match.index).replace(/<!--[\s\S]*?-->/g,'').trim();
  if(preamble)sections.origin=preamble+(sections.origin||'');
  return sections;
}
