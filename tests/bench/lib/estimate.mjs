// The dry run's worst case, which the maintainer reads before paying: per arm, the dearest earlier
// run made under the same conditions, or the step budgets where no such run exists.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULTS } from './cli.mjs';
import { COST_BASIS } from './cost.mjs';

// The dearest earlier run of the same kind, arm, model and effort, or null. A bare run is cheaper than
// a kit one and a low effort cheaper than a high one, so a run made under other conditions would put
// the worst case too low. A result from before the effort was kept matches no effort,
// and one with no cost basis is left out, since its figure may count a session's spend more than once.
export function dearestRun(root, { kind, arm, model, effort }) {
  if (!existsSync(root)) return null;
  let max = null;
  let whole = false;
  for (const d of readdirSync(root)) {
    const f = join(root, d, 'results.json');
    if (!existsSync(f)) continue;
    try {
      const results = JSON.parse(readFileSync(f, 'utf8'));
      if (results.model !== model || results.effort !== effort || results.costBasis !== COST_BASIS) continue;
      for (const sc of results.scenarios) {
        if (sc.kind !== kind) continue;
        for (const r of sc.runs) {
          // An errored run spent money too, a run stopped at its budget the most; one that spent
          // nothing says nothing of what a run costs.
          const spent = (r.cost?.session || 0) + (r.cost?.helper || 0);
          if (r.arm !== arm || !(spent > 0)) continue;
          max = Math.max(max ?? 0, spent);
          // A run with a call that never reported its cost gives a floor, which can raise the figure and
          // never stands for a run on its own.
          whole ||= !r.cost.unmeasured;
        }
      }
    } catch { /* an unreadable earlier result is no evidence */ }
  }
  return whole ? max : null;
}

export function worstCase({ root, scenario, arms, runs, model, effort }) {
  // A step stops once it is over its budget, so it can pass it by one turn's budget at most.
  const budget = scenario.steps.reduce((s, st) => s + (st.stepBudgetUsd ?? DEFAULTS.stepBudgetUsd) + (st.budgetUsd ?? DEFAULTS.budgetUsd), 0);
  const perArm = arms.map((arm) => ({ arm, seen: dearestRun(root, { kind: scenario.kind, arm, model, effort }) }));
  return {
    usd: perArm.reduce((s, { seen }) => s + (seen ?? budget) * runs, 0),
    basis: perArm.map(({ arm, seen }) => (seen === null
      ? `${arm}: no earlier run of kind ${scenario.kind} with this model and effort whose cost was counted per call, so ${runs} times the step budgets with one turn of overshoot, ${budget} USD; helper and judge calls, at most ${DEFAULTS.helperBudgetUsd} USD each, are not in it`
      : `${arm}: ${runs} times the dearest earlier run of kind ${scenario.kind} with this model and effort, ${seen.toFixed(2)} USD`)).join('; '),
  };
}
