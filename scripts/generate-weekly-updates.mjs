import { execFileSync } from 'node:child_process';
import { writeFileSync, existsSync } from 'node:fs';

const output = new URL('../src/data/weekly-updates.json', import.meta.url);
const timeZone = 'America/Los_Angeles';
const localDate = date => new Intl.DateTimeFormat('en-CA', {timeZone, year:'numeric', month:'2-digit', day:'2-digit'}).format(date);
export function weekStart(day) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0,10);
}
const today = localDate(new Date());
const start = weekStart(today);
const end = new Date(`${start}T12:00:00Z`);
end.setUTCDate(end.getUTCDate()+6);
try {
  const history = execFileSync('git', ['log', '-100', '--format=%H%x1f%cI%x1f%s%x1f%b%x1e'], {encoding:'utf8'});
  const commits = history.split('\x1e').map(row=>row.trim()).filter(Boolean).map(row=>{
    const [hash,date,title,body=''] = row.split('\x1f');
    return {hash,date,title,body:body.trim()};
  }).filter(commit=>weekStart(localDate(new Date(commit.date)))===start).map(commit=>{
    const files = execFileSync('git',['diff-tree','--no-commit-id','--name-only','-r',commit.hash],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
    return {...commit,filesChanged:files.length};
  });
  writeFileSync(output,JSON.stringify({weekStart:start,weekEnd:end.toISOString().slice(0,10),asOf:today,timeZone,commits},null,2)+'\n');
  console.log(`Weekly updates: ${commits.length} commits for the week of ${start}`);
} catch (error) {
  if (!existsSync(output)) throw error;
  console.warn('Git history unavailable; using the checked-in weekly update snapshot.');
}
