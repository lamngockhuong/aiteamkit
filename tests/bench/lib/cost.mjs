// What one call of a session cost. A result event's `total_cost_usd` is the session's running total,
// the spend of the calls it resumed included, so adding it up over a session's calls counts the early
// ones again and again. `model_usage_since_last_result` holds what one result event added, but
// Claude Code does not document it, so where it is missing the difference between two totals stands in.
// https://code.claude.com/docs/en/agent-sdk/cost-tracking.md, "Accumulate costs across multiple calls".

// What results.json carries as `costBasis` when its costs were counted this way. A result without it
// was kept while the running totals were added up, so a session of several calls may read too high.
export const COST_BASIS = 'per call';

// The first version whose headless resume restores the session's total rather than starting at zero.
const RESTORES = [2, 1, 277];
function restores(version) {
  const v = /^(\d+)\.(\d+)\.(\d+)/.exec(version || '')?.slice(1).map(Number);
  if (!v) return true;
  const i = v.findIndex((n, k) => n !== RESTORES[k]);
  return i < 0 || v[i] > RESTORES[i];
}

// `totals` maps a session to its last running total, kept from one call of the session to the next.
export function startCall(totals, init) {
  if (!restores(init.claude_code_version)) totals.delete(init.session_id);
}

// What this result event added. A total under the last one started over, so all of it is new. A crash
// can report zero, which says nothing and leaves the last total standing.
export function costOf(totals, result) {
  const total = Number(result.total_cost_usd) || 0;
  const last = totals.get(result.session_id) || 0;
  if (total > 0) totals.set(result.session_id, total);
  const since = Object.values(result.model_usage_since_last_result || {}).map((u) => u?.costUSD);
  if (since.length && since.every(Number.isFinite)) return since.reduce((s, x) => s + x, 0);
  return total < last ? total : total - last;
}
