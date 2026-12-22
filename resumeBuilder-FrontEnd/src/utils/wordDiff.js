/**
 * Computes a word-level diff between original and rewritten text using LCS.
 * Returns an array of tokens: { type: 'equal' | 'removed' | 'added', value: string }.
 */
export function computeWordDiff(originalText = '', rewrittenText = '') {
  const a = String(originalText || '').trim().split(/\s+/).filter(Boolean);
  const b = String(rewrittenText || '').trim().split(/\s+/).filter(Boolean);

  if (a.length === 0 && b.length === 0) return [];
  if (a.length === 0) return b.map((value) => ({ type: 'added', value }));
  if (b.length === 0) return a.map((value) => ({ type: 'removed', value }));

  const n = a.length;
  const m = b.length;

  // DP table for longest common subsequence
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const diff = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      diff.push({ type: 'equal', value: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      diff.push({ type: 'removed', value: a[i] });
      i++;
    } else {
      diff.push({ type: 'added', value: b[j] });
      j++;
    }
  }

  while (i < n) {
    diff.push({ type: 'removed', value: a[i++] });
  }
  while (j < m) {
    diff.push({ type: 'added', value: b[j++] });
  }

  return diff;
}

export function countWords(text = '') {
  const cleaned = String(text || '').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}
