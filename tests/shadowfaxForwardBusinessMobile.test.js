// Source-level contract tests for Stage F (Business Mobile Forward Logistics).
// Run with: node --test tests/shadowfaxForwardBusinessMobile.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const api = read('src/api/smartOrderApi.ts');
const modal = read('src/components/store/DeliveryFlowModal.tsx');
const tracking = read('src/screens/store/StoreOrderTrackingScreen.tsx');

test('API: routes match the backend contract and use authenticated gatewayClient', () => {
  assert.match(api, /gatewayClient\.post\(`\/api\/orders\/\$\{orderId\}\/forward\/serviceability`/);
  assert.match(api, /gatewayClient\.post\('\/api\/orders\/forward\/serviceability'/);
  assert.match(api, /gatewayClient\.post\(`\/api\/orders\/\$\{orderId\}\/forward\/create-shipment`/);
  assert.match(api, /gatewayClient\.get\(`\/api\/orders\/\$\{orderId\}\/forward\/track`/);
  assert.ok(!/forward[^\n]*axios\./.test(api), 'Forward calls must not bypass gatewayClient');
});

test('API: types use the real backend (camelCase) field names', () => {
  for (const f of ['awbNumber', 'trackingUrl', 'labelUrl', 'routingCode', 'serviceTier', 'deliveryDays', 'trackingHistory', 'actualWeight']) {
    assert.ok(api.includes(f), `missing ${f}`);
  }
  for (const bad of ['awb_number', 'tracking_url', 'service_tier', 'estimated_delivery_days', 'package_weight']) {
    for (const [name, src] of [['api', api], ['modal', modal], ['tracking', tracking]]) {
      assert.ok(!src.includes(bad), `${name} must not use invented field ${bad}`);
    }
  }
});

test('Modal: Forward is gated by a reversible toggle and keeps Hyperlocal code', () => {
  assert.match(modal, /const ENABLE_HYPERLOCAL_DISPATCH = false;/);
  assert.ok(modal.includes("'confirm_forward_request'"));
  assert.ok(modal.includes("'forward_created'"));
  for (const keep of ['handleRequestRemisePartner', 'handleCancelShadowfaxDelivery', 'handleRetryShadowfax', 'handleSelfArrange', 'handleGenerateLink', 'handleEnrollNetwork', "stage === 'searching'", "stage === 'accepted'", "stage === 'self_arranged'", "stage === 'link_generated'"]) {
    assert.ok(modal.includes(keep), `existing workflow removed: ${keep}`);
  }
});

test('Modal: shipment is created only by explicit confirmed action', () => {
  const calls = modal.match(/createForwardShipment\(/g) || [];
  assert.equal(calls.length, 1, 'createForwardShipment must be called from exactly one place');
  const idx = modal.indexOf('createForwardShipment(');
  const fnStart = modal.lastIndexOf('const submitForwardShipment', idx);
  assert.ok(fnStart > -1 && idx - fnStart < 400, 'call must live in submitForwardShipment');
  // submit is only wired to the Alert confirm button
  assert.match(modal, /Alert\.alert\([\s\S]*?onPress: \(\) => submitForwardShipment\(weight\)/);
  // never inside an effect
  const effectBlocks = modal.match(/useEffect\(\(\) => \{[\s\S]*?\n  \}, \[[^\]]*\]\);/g) || [];
  for (const b of effectBlocks) assert.ok(!b.includes('createForwardShipment'), 'shipment must not be created in an effect');
});

test('Modal: duplicate dispatch protection and uncertain-timeout handling', () => {
  assert.ok(modal.includes('dispatchLockRef'));
  assert.match(modal, /if \(dispatchLockRef\.current\) return;\s*\n\s*dispatchLockRef\.current = true;/);
  assert.ok(modal.includes('SHIPMENT_ALREADY_EXISTS'));
  assert.ok(modal.includes('SHIPMENT_CREATION_IN_PROGRESS'));
  assert.ok(modal.includes('dispatchUncertain'));
  assert.ok(modal.includes('!err?.response'), 'no-response (timeout) path must be handled');
  assert.ok(modal.includes('serviceabilityInFlightRef'));
});

test('Modal: serviceability gate and weight validation before dispatch', () => {
  assert.ok(modal.includes('checkForwardServiceability(orderId)'));
  assert.match(modal, /forwardService\?\.serviceable !== true/);
  assert.match(modal, /Number\.isFinite\(weight\) \|\| weight <= 0/);
  assert.ok(modal.includes('actualWeight: weight'));
  assert.ok(modal.includes('Re-check serviceability'));
});

test('Modal: hooks are declared before the early return (rules of hooks)', () => {
  const early = modal.indexOf('if (!visible || !order) return null;');
  assert.ok(early > -1);
  for (const h of ['forwardCheckNonce', 'loadForwardTracking', 'dispatchLockRef = useRef']) {
    const i = modal.indexOf(h);
    assert.ok(i > -1 && i < early, `${h} must be before early return`);
  }
});

test('Modal: forward orders route to the forward stage, not the rider UI; no manual status', () => {
  assert.match(modal, /order\.deliveryProvider === 'shadowfax_forward'/);
  const start = modal.indexOf("{stage === 'forward_created' &&");
  const end = modal.indexOf("{stage === 'searching' &&");
  assert.ok(start > -1 && end > start, 'forward_created JSX block not found');
  const block = modal.slice(start, end);
  assert.ok(block.includes('trackingHistory'));
  assert.ok(block.includes('labelUrl'));
  assert.ok(block.includes('Share.share'));
  assert.ok(!block.includes('handleDirectStatusUpdate'), 'no manual status updates for courier shipments');
  assert.ok(!block.includes('driver.name'), 'no local rider info for courier shipments');
});

test('Tracking screen: Forward detection, courier card, guarded manual overrides', () => {
  assert.match(tracking, /isForwardOrder = order\?\.deliveryProvider === 'shadowfax_forward'/);
  assert.ok(tracking.includes('getForwardTracking(orderId)'));
  assert.match(tracking, /\{!isForwardOrder && \(\s*\n\s*<View style=\{styles\.card\}>\s*\n\s*<Text style=\{styles\.cardTitle\}>\{tDeliv\.quickMilestoneOverride\}/);
  assert.match(tracking, /isForwardOrder \? \(/);
  assert.ok(tracking.includes('Courier shipment history'));
  assert.ok(tracking.includes('fwd.labelUrl'));
  // courier fetch must not be part of the 6s polling callback
  const pollStart = tracking.indexOf('setInterval');
  const pollBlock = tracking.slice(pollStart, pollStart + 200);
  assert.ok(!pollBlock.includes('Forward'), 'polling must not call the courier API');
});

test('Scope: Forward handlers do not touch payment/COD/refund logic', () => {
  const handlers = modal.slice(
    modal.indexOf('// Shadowfax Forward: explicit, confirmed dispatch'),
    modal.indexOf('const handleSelfArrange'),
  );
  assert.ok(handlers.length > 500);
  assert.ok(!/paymentStatus|confirmCodCollection|createRefund|setPaymentPreference|codDetails/.test(handlers));
  const trk = tracking.slice(tracking.indexOf('loadForwardTracking'), tracking.indexOf('const handleShare'));
  assert.ok(!/paymentStatus|confirmCodCollection|createRefund|setPaymentPreference|codDetails/.test(trk));
});
