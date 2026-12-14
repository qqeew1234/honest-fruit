import test from 'node:test';
import assert from 'node:assert/strict';
import { models, modelsById } from '../src/data/models';
import { deviceMeasurements, measuredCoverage, recentMeasurementLog } from '../src/lib/measured';

test('measuredCoverage: 실측 수는 전체(해당 없음 제외 이하)이고 양수 분모를 가진다', () => {
  for (const model of models) {
    const { measured, total } = measuredCoverage(model);
    assert.ok(total > 0, `${model.id} total`);
    assert.ok(measured >= 0 && measured <= total, `${model.id} measured`);
  }
});

test('deviceMeasurements: MacBook Pro 14 M5는 벤치마크 5종을 포함한다', () => {
  const model = modelsById.get('mbp-14-m5');
  assert.ok(model);
  const labels = deviceMeasurements(model).map((item) => item.label);
  assert.ok(labels.includes('Geekbench 6 싱글'));
  assert.ok(labels.includes('SSD 순차 읽기'));
  assert.ok(labels.includes('실측 Wi-Fi 배터리'));
});

test('recentMeasurementLog: 측정일 내림차순이고 출처 URL을 포함한다', () => {
  const entries = recentMeasurementLog(models, 12);
  assert.ok(entries.length > 0);
  for (let i = 1; i < entries.length; i += 1) {
    assert.ok(entries[i - 1].date >= entries[i].date, 'date desc');
  }
  for (const entry of entries) {
    assert.ok(entry.sourceUrl.startsWith('https://'));
    assert.ok(entry.valueText.length > 0);
  }
});
