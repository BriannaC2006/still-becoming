import type { Project } from './content';
export function missingForProject(project: Project) {
  const missing: string[] = [];
  if (!project.data.started) missing.push('开始时间（可只填写年份或年月）');
  if (project.data.status === 'unknown') missing.push('当前项目状态');
  if (!project.data.screenshots.length) missing.push('真实截图、图注与替代文本');
  if (!project.data.stack.length) missing.push('使用的工具或技术（如适用）');
  for (const [key, label] of Object.entries({ overview: '具体背景、目标与个人角色', outcomes: '可核实的阶段性成果', decisions: '关键选择及理由', challenges: '实际遇到的困难', reflections: '亲自撰写的反思', present: '当前版本与可核实成果', future: '本人确认的未来方向' })) {
    if (project.body?.includes(`<!-- TODO: ${key} -->`)) missing.push(label);
  }
  return missing;
}
