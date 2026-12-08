import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAnalyticsSummary,
  computeWorkflowReadiness,
  sanitizeNumber,
  sanitizeText,
  validateId,
} from './metrics.js';

test('computeAnalyticsSummary handles empty array with zeroed metrics', () => {
  const summary = computeAnalyticsSummary([]);
  assert.equal(summary.totalSpend, 0);
  assert.equal(summary.totalReach, 0);
  assert.equal(summary.totalClicks, 0);
  assert.equal(summary.totalConversions, 0);
  assert.equal(summary.totalRevenue, 0);
  assert.equal(summary.ctr, 0);
  assert.equal(summary.conversionRate, 0);
  assert.equal(summary.roas, 0);
  assert.equal(summary.roiPercent, 0);
  assert.deepEqual(summary.byChannel, []);
});

test('computeAnalyticsSummary computes CTR, CVR, ROAS, ROI, and channel rollup accurately', () => {
  const summary = computeAnalyticsSummary([
    {
      channel: 'Instagram',
      spend: 2000,
      reach: 10000,
      clicks: 500,
      conversions: 50,
      revenue: 10000,
    },
    {
      channel: 'WhatsApp',
      spend: 500,
      reach: 2500,
      clicks: 500,
      conversions: 100,
      revenue: 15000,
    },
    {
      channel: 'Instagram',
      spend: 500,
      reach: 2500,
      clicks: 250,
      conversions: 25,
      revenue: 5000,
    },
  ]);

  assert.equal(summary.totalSpend, 3000);
  assert.equal(summary.totalReach, 15000);
  assert.equal(summary.totalClicks, 1250);
  assert.equal(summary.totalConversions, 175);
  assert.equal(summary.totalRevenue, 30000);
  assert.equal(summary.ctr, 8.33);
  assert.equal(summary.conversionRate, 14);
  assert.equal(summary.roas, 10);
  assert.equal(summary.roiPercent, 900);
  assert.equal(summary.byChannel.length, 2);
  const ig = summary.byChannel.find((c) => c.channel === 'Instagram');
  assert.ok(ig);
  assert.equal(ig.spend, 2500);
  assert.equal(ig.revenue, 15000);
  assert.equal(ig.roas, 6);
});

test('computeWorkflowReadiness counts completed stages accurately out of 7', () => {
  const empty = computeWorkflowReadiness({});
  assert.equal(empty.readyCount, 0);
  assert.equal(empty.totalSteps, 7);

  const partial = computeWorkflowReadiness({
    profile: { businessName: 'Brew & Crumb' },
    products: [{ id: 'p1' }],
    contents: [],
    campaigns: [{ id: 'c1' }],
    segments: [{ id: 's1' }],
    offers: [],
    analytics: [{ id: 'a1' }],
  });
  assert.equal(partial.readyCount, 5);
  assert.equal(partial.steps.profile, true);
  assert.equal(partial.steps.content, false);
  assert.equal(partial.steps.offers, false);
});

test('sanitizers block non-primitive injection objects and clamp invalid numbers', () => {
  assert.equal(sanitizeText({ $gt: '' }), '');
  assert.equal(sanitizeText('  Hello Café  '), 'Hello Café');
  assert.equal(sanitizeNumber('not-a-num', 100), 100);
  assert.equal(sanitizeNumber(-50, 0, 0), 0);
  assert.equal(validateId('../etc/passwd'), '');
  assert.equal(validateId('prod_123-abc'), 'prod_123-abc');
});
