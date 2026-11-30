import { spawnSync } from 'node:child_process';
const run = args => spawnSync('git',args,{encoding:'utf8'});
if(run(['rev-parse','--is-inside-work-tree']).status===0) {
  const current=run(['config','--local','--get','core.hooksPath']).stdout.trim();
  if(current && current!=='.githooks') {
    console.warn('Existing custom Git hooks were preserved. Include scripts/check-public-repo.mjs in those hooks before pushing this website.');
  } else if(current!=='.githooks') {
    const result=run(['config','--local','core.hooksPath','.githooks']);
    if(result.status!==0){console.error('Could not enable the repository privacy hooks. Run: git config --local core.hooksPath .githooks');process.exitCode=1;}
  }
}
