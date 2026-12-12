import test from 'node:test';
import assert from 'node:assert/strict';
import { yearReview } from './yearReview';

test('annual review excludes adjacent years and future months, preserves negative net', () => {
  const rows = ['2025-12', '2026-01', '2026-03', '2026-04'].map((month, i) => ({
    month,
    total_expense: 100 * i,
    total_income: 50,
  }));
  const review = yearReview(rows, '2026-03');
  assert.equal(review.expenses, 300);
  assert.equal(review.net, -200);
  assert.equal(review.peak?.month, '2026-03');
  assert.equal(review.months.length, 2);
});
test('income only has no peak spending month', () => {
  assert.equal(
    yearReview(
      [{ month: '2025-01', total_income: 10, total_expense: 0 }],
      '2025-12',
    ).peak,
    undefined,
  );
  assert.deepEqual(yearReview([], '2025-12').months, []);
});
