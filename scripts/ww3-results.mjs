// Reproduce the two studies offline from the published TSVs in a WW3-GPU clone.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { benchmark } from '../src/config.js';

const repo = process.argv[2];
if (!repo) throw Error('Pass a path to a ww3-gpu clone');
for (const view of benchmark.views) {
  const [, revision, path] = view.source.match(/\/blob\/([0-9a-f]{40})\/(.+)$/);
  const text = execFileSync('git', ['-C', repo, 'show', revision + ':' + path], { encoding: 'utf8' });
  const [header, ...lines] = text.trim().split('\n');
  const fields = header.split('\t');
  const rows = lines.map(line => {
    const values = line.split('\t');
    return Object.fromEntries(fields.map((field, i) => [field, values[i]]));
  });
  const global = view.file === 'global-heavy';
  for (const key of ['wind_sha256', 'grid_sha256', ...(global ? ['namelist_sha256'] : [])]) {
    assert.match(rows[0][key], /^[a-f0-9]{64}$/);
    assert.ok(rows.every(row => row[key] === rows[0][key]), key);
  }
  const names = global ? ['MetOcean 7.14 OpenMP', 'Kokkos Hybrid'] : ['metocean', 'default', 'resized'];
  assert.equal(rows.length, 3 * names.length);
  const medians = names.map((runtime, i) => {
    const trials = rows.filter(r => r.runtime === runtime);
    assert.deepEqual(trials.map(r => r.trial ?? r.repeat), ['1', '2', '3']);
    assert.ok(trials.every(r => +r.threads === (runtime === 'Kokkos Hybrid' ? 8 : 32)));
    const runs = trials.map(r => Number((r.wall_s - (view.rows === benchmark.builds ? r.cooling_s : 0)).toFixed(3)));
    assert.deepEqual(runs, view.rows[i].runs);
    const median = runs.sort((a, b) => a - b)[1];
    assert.equal(median, view.rows[i].median);
    return median;
  });
  assert.equal((medians[0] / medians.at(-1)).toFixed(2) + '×', view.ratio);
  console.log(view.label, medians, view.ratio);
}
