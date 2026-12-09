import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advantageRatio, buildShareMetrics, formatMoney, formatStorage, hasCpuArchitectureChange,
  makePriceRow, pickPrice, priceCompareIssue, sortByDifference, winnerOf,
  type ShareRow,
} from '../src/lib/compare';
import { buildVerdict, buildWorkloadNotes, type WorkloadFacts } from '../src/lib/verdict';
import { defaultPairForGroup, defaultPairForModel, matchPredecessor, models, modelsById } from '../src/data/models';
import { CHECKED_AT } from '../src/data/constants';
import type { Device } from '../src/schemas/device';

const row = (label: string, a: number | null, b: number | null, polarity: 'higher' | 'lower' | 'neutral' = 'higher', format?: 'price'): ShareRow =>
  ({ label, a, b, unit: format === 'price' ? 'KRW' : 'GB', polarity, format });

test('winnerOf: higher/lower/tie/null/neutral', () => {
  assert.equal(winnerOf(20, 10, 'higher'), 'a');
  assert.equal(winnerOf(10, 20, 'higher'), 'b');
  assert.equal(winnerOf(10, 20, 'lower'), 'a');
  assert.equal(winnerOf(10, 10, 'lower'), 'tie');
  assert.equal(winnerOf(null, 10, 'higher'), null);
  assert.equal(winnerOf(10, 20, 'neutral'), null);
});

test('advantageRatio: 비교 불가인 쪽은 0, 우위 쪽은 1', () => {
  assert.equal(advantageRatio(10, 20, 'higher'), 0.5);
  assert.equal(advantageRatio(20, 10, 'higher'), 1);
  assert.equal(advantageRatio(100, 200, 'lower'), 1);
  assert.equal(advantageRatio(200, 100, 'lower'), 0.5);
  assert.equal(advantageRatio(10, null, 'higher'), 0);
  assert.equal(advantageRatio(null, 10, 'higher'), 0);
});

test('formatStorage / formatMoney', () => {
  assert.equal(formatStorage(512), '512 GB');
  assert.equal(formatStorage(2000), '2 TB');
  assert.equal(formatStorage(1500), '1.5 TB');
  assert.equal(formatMoney(1234, 'USD'), 'US$1,234');
  assert.equal(formatMoney(1234, 'KRW'), '₩1,234');
});

const fakeDevice = (
  prices: { region: 'KR' | 'US'; currency: 'KRW' | 'USD'; price_type: 'launch_msrp' | 'current_msrp' | 'edu_msrp' }[],
): Device => ({
  pricing: {
    prices: prices.map((price) => ({
      ...price,
      as_of_date: CHECKED_AT,
      base_price: 1000,
      source_url: 'https://example.com',
      cto_ram_upgrades: [],
      cto_ssd_upgrades: [],
      cto_chip_upgrades: [],
    })),
  },
}) as unknown as Device;

test('pickPrice: USD만 사용하며 USD 현재가를 최우선으로 한다', () => {
  const device = fakeDevice([
    { region: 'US', currency: 'USD', price_type: 'launch_msrp' },
    { region: 'KR', currency: 'KRW', price_type: 'current_msrp' },
    { region: 'US', currency: 'USD', price_type: 'edu_msrp' },
    { region: 'US', currency: 'USD', price_type: 'current_msrp' },
  ]);
  assert.equal(pickPrice(device)?.price_type, 'current_msrp');
  assert.equal(pickPrice(device)?.currency, 'USD');
  // USD 엔트리가 아예 없으면 KRW 가격으로 대체하지 않는다.
  assert.equal(pickPrice(fakeDevice([{ region: 'KR', currency: 'KRW', price_type: 'current_msrp' }])), undefined);
});

test('makePriceRow: 지역·가격 종류가 다르면 비교하지 않는다', () => {
  const current = fakeDevice([{ region: 'US', currency: 'USD', price_type: 'current_msrp' }]);
  const launch = fakeDevice([{ region: 'US', currency: 'USD', price_type: 'launch_msrp' }]);
  const same = fakeDevice([{ region: 'US', currency: 'USD', price_type: 'current_msrp' }]);
  assert.equal(makePriceRow(current, launch), null);
  assert.match(priceCompareIssue(current, launch) ?? '', /가격 기준이 서로 달라/);
  assert.ok(makePriceRow(current, same));
  assert.equal(priceCompareIssue(current, same), null);
});

test('score는 단위에 좌우되지 않고 sortByDifference가 큰 차이부터 정렬한다', () => {
  const metrics = buildShareMetrics([
    row('작은 수치', 10, 20),
    row('큰 수치', 1000, 2000),
    row('동일', 10, 10),
  ]);
  assert.equal(metrics[0].score, metrics[1].score);
  assert.ok(metrics[0].score > metrics[2].score);
  assert.deepEqual(sortByDifference(metrics).map((m) => m.label), ['작은 수치', '큰 수치', '동일']);
});

test('buildVerdict: 우위 개수와 가격 문장을 만든다', () => {
  const metrics = buildShareMetrics([
    row('CPU', 12, 10),
    row('RAM', 16, 32),
    row('가격', 1000, 1200, 'lower', 'price'),
  ]);
  const verdict = buildVerdict('A', 'B', metrics);
  assert.match(verdict.headline, /A 우위 2개 · B 우위 1개/);
  assert.equal(verdict.points.length, 3);
  assert.match(verdict.points.find((p) => p.includes('가격')) ?? '', /A 쪽이 ₩200 저렴/);
});

const facts = (name: string, bandwidth: number | null, maxRam: number | null): WorkloadFacts => ({
  name, maxRam, bandwidth, maxDisplays: null, wifi: 'Wi-Fi 6', baseSsd: 512,
});

test('buildWorkloadNotes: 대역폭 승자가 RAM도 클 때만 RAM을 언급한다', () => {
  const withRam = buildWorkloadNotes(facts('A', 300, 64), facts('B', 200, 32));
  assert.match(withRam[0], /최대 RAM 64 GB/);
  const withoutRam = buildWorkloadNotes(facts('A', 300, 32), facts('B', 200, 64));
  assert.doesNotMatch(withoutRam[0], /최대 RAM/);
  const wifi = buildWorkloadNotes({ ...facts('A', 100, 16), wifi: 'Wi-Fi 7' }, facts('B', 100, 16));
  assert.deepEqual(wifi, ['Wi-Fi 7: A']);
});

test('hasCpuArchitectureChange: 코어 명칭 체계 변화만 감지', () => {
  assert.equal(hasCpuArchitectureChange('4 performance + 6 efficiency', '4 super + 6 efficiency'), true);
  assert.equal(hasCpuArchitectureChange('8 performance + 4 efficiency', '10 performance + 4 efficiency'), false);
});

test('defaultPairForGroup: 실제 최신 모델을 기본쌍으로 고른다', () => {
  const expected: Record<string, string> = {
    macbook: 'mbp-14-m6',
    'mac-mini': 'mac-mini-m6',
    iphone: 'iphone-18-pro',
    ipad: 'ipad-mini-a20-pro',
    watch: 'watch-ultra-3',
  };
  for (const [group, id] of Object.entries(expected)) {
    const pair = defaultPairForGroup(group as Parameters<typeof defaultPairForGroup>[0]);
    assert.equal(pair?.[0].id, id, `${group} 기본쌍`);
    assert.ok(pair && modelsById.has(pair[0].id) && modelsById.has(pair[1].id));
    assert.notEqual(pair?.[0].id, pair?.[1].id);
  }
});

test('기본쌍: 같은 슬롯의 다음 세대와 비교하고, 슬롯이 없으면 임의 쌍을 만들지 않는다', () => {
  // 최초 세대 모델은 같은 슬롯의 다음 세대와 비교한다(이전에는 그룹 첫 모델과 임의로 비교됐다).
  assert.equal(defaultPairForModel(modelsById.get('iphone-12')!)?.[1].id, 'iphone-13');
  assert.equal(defaultPairForModel(modelsById.get('watch-series-7')!)?.[1].id, 'watch-series-8');
  // 세대가 건너뛰어 같은 슬롯 후속이 없어도 명시 체인의 후속 모델과 비교한다.
  assert.equal(defaultPairForModel(modelsById.get('iphone-se-2')!)?.[1].id, 'iphone-se-3');
  // 반대편 슬롯이 dataset에 없는 모델은 기본쌍이 없다(홈 링크·사이트맵에서 제외된다).
  assert.equal(defaultPairForModel(modelsById.get('mb-neo-a18-pro')!), undefined);
  assert.equal(defaultPairForModel(modelsById.get('magic-trackpad')!), undefined);
  // 직전 세대 탐색은 칩 계열이 달라지면 숫자가 맞아도 매칭하지 않는다(A18 → M17 없음).
  assert.equal(matchPredecessor(modelsById.get('mb-neo-a18-pro')!), undefined);
});

test('단일 모델 그룹(Mac Pro)은 같은 칩의 다른 그룹 모델과 기본쌍을 만든다', () => {
  assert.equal(defaultPairForModel(modelsById.get('mac-pro-m2-ultra')!)?.[1].id, 'mac-studio-m2-ultra');
  assert.equal(defaultPairForGroup('mac-pro')?.[0].id, 'mac-pro-m2-ultra');
});

test('신규 필드: 저장용량·마감·무게가 공식 스펙에서 추출된 모델에 채워져 있다', () => {
  const iphone15 = modelsById.get('iphone-15') as unknown as { storage_options_gb?: number[]; finishes?: string[]; weight_g?: number; water_resistance?: string };
  assert.deepEqual(iphone15.storage_options_gb, [128, 256, 512]);
  assert.deepEqual(iphone15.finishes, ['Black', 'Blue', 'Green', 'Yellow', 'Pink']);
  assert.equal(iphone15.weight_g, 171);
  assert.match(iphone15.water_resistance ?? '', /IP68/);
});

test('식별자 검색 데이터: Mac 모델 식별자와 티어 가격 메모가 채워져 있다', () => {
  const byId = (id: string) => modelsById.get(id) as unknown as {
    model_identifier: string;
    model_identifiers?: { identifier: string }[];
    pricing: { prices: { base_price: number; price_note?: string }[] };
  };
  assert.equal(byId('mbp-14-m6').model_identifier, 'Mac18,1');
  assert.ok(byId('mac-pro-m2-ultra').model_identifiers?.some((e) => e.identifier === 'Mac14,8'));
  assert.equal(byId('mbp-14-m1-max').pricing.prices[0].base_price, 3099);
  assert.match(byId('mbp-14-m1-max').pricing.prices[0].price_note ?? '', /명시되어 있지 않습니다/);
  assert.equal(byId('mb-neo-a18-pro').pricing.prices[0].base_price, 599);
});

test('실측 벤치마크: 동일 스위트 출처에서 채운 모델만 measured로 기록된다', () => {
  const m6 = modelsById.get('mbp-14-m6')!;
  assert.equal(m6.benchmarks.geekbench6_single.status, 'measured');
  if (m6.benchmarks.geekbench6_single.status === 'measured') {
    assert.equal(m6.benchmarks.geekbench6_single.value, 4673);
    assert.equal(m6.benchmarks.geekbench6_single.tool_version, 'Geekbench 6.7');
    assert.match(m6.benchmarks.geekbench6_single.source_url, /notebookcheck\.net/);
    assert.ok(m6.benchmarks.geekbench6_single.test_config);
  }
  assert.equal(m6.benchmarks.cinebench_2024_single.status, 'measured');
  // 15코어 유닛 실측이 확보된 M5 Pro와, 중복 회차 중 첫 회차를 명시해 기록한 M4 Pro, Mac mini M4 Pro.
  const m5pro = modelsById.get('mbp-14-m5-pro')!;
  assert.equal(m5pro.benchmarks.geekbench6_single.status, 'measured');
  if (m5pro.benchmarks.geekbench6_single.status === 'measured') assert.equal(m5pro.benchmarks.geekbench6_single.value, 4302);
  const m4pro = modelsById.get('mbp-14-m4-pro')!;
  assert.equal(m4pro.benchmarks.geekbench6_multi.status, 'measured');
  if (m4pro.benchmarks.geekbench6_multi.status === 'measured') assert.equal(m4pro.benchmarks.geekbench6_multi.value, 20458);
  if (m4pro.benchmarks.geekbench6_metal.status === 'measured') assert.equal(m4pro.benchmarks.geekbench6_metal.value, 99055);
  const miniPro = modelsById.get('mac-mini-m4-pro')!;
  assert.equal(miniPro.benchmarks.geekbench6_metal.status, 'measured');
  if (miniPro.benchmarks.geekbench6_metal.status === 'measured') assert.equal(miniPro.benchmarks.geekbench6_metal.value, 97610);
  // 구성(코어 수)이 맞지 않는 형제 모델은 여전히 미측정이다.
  assert.equal(modelsById.get('mbp-16-m2-pro')!.benchmarks.geekbench6_single.status, 'unmeasured');
  assert.equal(modelsById.get('mbp-16-m4-max')!.benchmarks.geekbench6_single.status, 'unmeasured');
  const air15m4 = modelsById.get('mba-15-m4')!;
  assert.equal(air15m4.benchmarks.geekbench6_single.status, 'measured');
  if (air15m4.benchmarks.geekbench6_single.status === 'measured') assert.equal(air15m4.benchmarks.geekbench6_single.value, 3655);
  const miniM6 = modelsById.get('mac-mini-m6')!;
  assert.equal(miniM6.benchmarks.geekbench6_single.status, 'measured');
  if (miniM6.benchmarks.geekbench6_single.status === 'measured') assert.equal(miniM6.benchmarks.geekbench6_single.value, 4698);
  const iphone16pro = modelsById.get('iphone-16-pro')!;
  assert.equal(iphone16pro.benchmarks.geekbench6_single.status, 'measured');
  if (iphone16pro.benchmarks.geekbench6_single.status === 'measured') assert.equal(iphone16pro.benchmarks.geekbench6_single.value, 3443);
  const iphone17 = modelsById.get('iphone-17')!;
  assert.equal(iphone17.benchmarks.geekbench6_single.status, 'measured');
  if (iphone17.benchmarks.geekbench6_single.status === 'measured') assert.equal(iphone17.benchmarks.geekbench6_single.value, 3732);
  const iphone16promax = modelsById.get('iphone-16-pro-max')!;
  assert.equal(iphone16promax.benchmarks.geekbench6_multi.status, 'measured');
  if (iphone16promax.benchmarks.geekbench6_multi.status === 'measured') assert.equal(iphone16promax.benchmarks.geekbench6_multi.value, 8568);
  const iphone15 = modelsById.get('iphone-15')!;
  assert.equal(iphone15.benchmarks.geekbench6_single.status, 'measured');
  if (iphone15.benchmarks.geekbench6_single.status === 'measured') assert.equal(iphone15.benchmarks.geekbench6_single.value, 2465);
  const iphone13 = modelsById.get('iphone-13')!;
  assert.equal(iphone13.benchmarks.geekbench6_multi.status, 'measured');
  if (iphone13.benchmarks.geekbench6_multi.status === 'measured') assert.equal(iphone13.benchmarks.geekbench6_multi.value, 5661);
  const iphone12promax = modelsById.get('iphone-12-pro-max')!;
  assert.equal(iphone12promax.benchmarks.geekbench6_single.status, 'measured');
  if (iphone12promax.benchmarks.geekbench6_single.status === 'measured') assert.equal(iphone12promax.benchmarks.geekbench6_single.value, 2171);
  const iphone17pro = modelsById.get('iphone-17-pro')!;
  assert.equal(iphone17pro.benchmarks.geekbench6_single.status, 'measured');
  if (iphone17pro.benchmarks.geekbench6_single.status === 'measured') assert.equal(iphone17pro.benchmarks.geekbench6_single.value, 3803);
  if (iphone17pro.benchmarks.geekbench6_multi.status === 'measured') assert.equal(iphone17pro.benchmarks.geekbench6_multi.value, 10097);
  // iPad Pro 11 M5는 10코어·16GB 행만 확인돼 기본 9코어·12GB 항목은 미측정 유지.
  assert.equal(modelsById.get('ipad-pro-11-m5')!.benchmarks.geekbench6_single.status, 'unmeasured');
  const iphone17e = modelsById.get('iphone-17e')!;
  assert.equal(iphone17e.benchmarks.geekbench6_single.status, 'measured');
  if (iphone17e.benchmarks.geekbench6_single.status === 'measured') assert.equal(iphone17e.benchmarks.geekbench6_single.value, 3538);
  const iphone16 = modelsById.get('iphone-16')!;
  assert.equal(iphone16.benchmarks.geekbench6_multi.status, 'measured');
  if (iphone16.benchmarks.geekbench6_multi.status === 'measured') assert.equal(iphone16.benchmarks.geekbench6_multi.value, 8362);
  const iphone16plus = modelsById.get('iphone-16-plus')!;
  assert.equal(iphone16plus.benchmarks.geekbench6_single.status, 'measured');
  if (iphone16plus.benchmarks.geekbench6_single.status === 'measured') assert.equal(iphone16plus.benchmarks.geekbench6_single.value, 3149);
  const iphone16e = modelsById.get('iphone-16e')!;
  assert.equal(iphone16e.benchmarks.geekbench6_multi.status, 'measured');
  if (iphone16e.benchmarks.geekbench6_multi.status === 'measured') assert.equal(iphone16e.benchmarks.geekbench6_multi.value, 8044);
  const ipadAir13m3 = modelsById.get('ipad-air-13-m3')!;
  assert.equal(ipadAir13m3.benchmarks.geekbench6_single.status, 'measured');
  if (ipadAir13m3.benchmarks.geekbench6_single.status === 'measured') assert.equal(ipadAir13m3.benchmarks.geekbench6_single.value, 2994);
  const ipadAir11m3 = modelsById.get('ipad-air-11-m3')!;
  assert.equal(ipadAir11m3.benchmarks.geekbench6_multi.status, 'measured');
  if (ipadAir11m3.benchmarks.geekbench6_multi.status === 'measured') assert.equal(ipadAir11m3.benchmarks.geekbench6_multi.value, 11773);
  // M4 페이지의 iPad Pro 13 행은 10코어·16GB라 기본 9코어 항목은 미측정 유지.
  assert.equal(modelsById.get('ipad-pro-13-m4')!.benchmarks.geekbench6_single.status, 'unmeasured');
  const iphone18pro = modelsById.get('iphone-18-pro')!;
  assert.equal(iphone18pro.benchmarks.geekbench6_single.status, 'measured');
  if (iphone18pro.benchmarks.geekbench6_single.status === 'measured') assert.equal(iphone18pro.benchmarks.geekbench6_single.value, 4733);
  if (iphone18pro.benchmarks.geekbench6_multi.status === 'measured') assert.equal(iphone18pro.benchmarks.geekbench6_multi.value, 12854);
  const macMiniM2 = modelsById.get('mac-mini-m2')!;
  assert.equal(macMiniM2.benchmarks.geekbench6_single.status, 'measured');
  if (macMiniM2.benchmarks.geekbench6_single.status === 'measured') assert.equal(macMiniM2.benchmarks.geekbench6_single.value, 2650);
  const mbp14m3 = modelsById.get('mbp-14-m3')!;
  assert.equal(mbp14m3.benchmarks.geekbench6_multi.status, 'measured');
  if (mbp14m3.benchmarks.geekbench6_multi.status === 'measured') assert.equal(mbp14m3.benchmarks.geekbench6_multi.value, 11966);
  if (mbp14m3.benchmarks.cinebench_2024_single.status === 'measured') assert.equal(mbp14m3.benchmarks.cinebench_2024_single.value, 140);
  const mbp14m2pro = modelsById.get('mbp-14-m2-pro')!;
  assert.equal(mbp14m2pro.benchmarks.geekbench6_single.status, 'measured');
  if (mbp14m2pro.benchmarks.geekbench6_single.status === 'measured') assert.equal(mbp14m2pro.benchmarks.geekbench6_single.value, 2668);
  const mbp14m3pro = modelsById.get('mbp-14-m3-pro')!;
  assert.equal(mbp14m3pro.benchmarks.geekbench6_multi.status, 'measured');
  if (mbp14m3pro.benchmarks.geekbench6_multi.status === 'measured') assert.equal(mbp14m3pro.benchmarks.geekbench6_multi.value, 14412);
  if (mbp14m3pro.benchmarks.cinebench_2024_single.status === 'measured') assert.equal(mbp14m3pro.benchmarks.cinebench_2024_single.value, 144);
  const studioM2Max = modelsById.get('mac-studio-m2-max')!;
  assert.equal(studioM2Max.benchmarks.geekbench6_single.status, 'measured');
  if (studioM2Max.benchmarks.geekbench6_single.status === 'measured') assert.equal(studioM2Max.benchmarks.geekbench6_single.value, 2692);
  if (studioM2Max.benchmarks.geekbench6_multi.status === 'measured') assert.equal(studioM2Max.benchmarks.geekbench6_multi.value, 14863);
  // M1 Max 페이지의 16인치 행은 32코어 GPU라 24코어 항목은 미측정 유지.
  assert.equal(modelsById.get('mbp-16-m1-max')!.benchmarks.geekbench6_single.status, 'unmeasured');
  const mbp14m3max = modelsById.get('mbp-14-m3-max')!;
  assert.equal(mbp14m3max.benchmarks.geekbench6_single.status, 'measured');
  if (mbp14m3max.benchmarks.geekbench6_single.status === 'measured') assert.equal(mbp14m3max.benchmarks.geekbench6_single.value, 2847);
  if (mbp14m3max.benchmarks.geekbench6_multi.status === 'measured') assert.equal(mbp14m3max.benchmarks.geekbench6_multi.value, 17576);
  // iMac M6 행은 12코어 GPU·32GB라 기본 10코어·16GB 항목은 미측정 유지.
  assert.equal(modelsById.get('imac-24-m6')!.benchmarks.geekbench6_single.status, 'unmeasured');
  const mbp14m4max = modelsById.get('mbp-14-m4-max')!;
  assert.equal(mbp14m4max.benchmarks.geekbench6_single.status, 'measured');
  if (mbp14m4max.benchmarks.geekbench6_single.status === 'measured') assert.equal(mbp14m4max.benchmarks.geekbench6_single.value, 4004);
  if (mbp14m4max.benchmarks.geekbench6_multi.status === 'measured') assert.equal(mbp14m4max.benchmarks.geekbench6_multi.value, 23384);
  const studioM1Ultra = modelsById.get('mac-studio-m1-ultra')!;
  assert.equal(studioM1Ultra.benchmarks.geekbench6_single.status, 'measured');
  if (studioM1Ultra.benchmarks.geekbench6_single.status === 'measured') assert.equal(studioM1Ultra.benchmarks.geekbench6_single.value, 2455);
  const studioM2Ultra = modelsById.get('mac-studio-m2-ultra')!;
  assert.equal(studioM2Ultra.benchmarks.geekbench6_multi.status, 'measured');
  if (studioM2Ultra.benchmarks.geekbench6_multi.status === 'measured') assert.equal(studioM2Ultra.benchmarks.geekbench6_multi.value, 22660);
  if (studioM2Ultra.benchmarks.cinebench_2024_single.status === 'measured') assert.equal(studioM2Ultra.benchmarks.cinebench_2024_single.value, 130);
  const mba15m2 = modelsById.get('mba-15-m2')!;
  assert.equal(mba15m2.benchmarks.geekbench6_single.status, 'measured');
  if (mba15m2.benchmarks.geekbench6_single.status === 'measured') assert.equal(mba15m2.benchmarks.geekbench6_single.value, 2593);
  if (mba15m2.benchmarks.cinebench_2024_single.status === 'measured') assert.equal(mba15m2.benchmarks.cinebench_2024_single.value, 121);
  if (macMiniM2.benchmarks.geekbench6_metal.status === 'measured') assert.equal(macMiniM2.benchmarks.geekbench6_metal.value, 45946);
  const mba15m3 = modelsById.get('mba-15-m3')!;
  if (mba15m3.benchmarks.geekbench6_metal.status === 'measured') assert.equal(mba15m3.benchmarks.geekbench6_metal.value, 47699);
  const mbNeo = modelsById.get('mb-neo-a18-pro')!;
  assert.equal(mbNeo.benchmarks.geekbench6_single.status, 'measured');
  if (mbNeo.benchmarks.geekbench6_single.status === 'measured') assert.equal(mbNeo.benchmarks.geekbench6_single.value, 3589);
  if (mbNeo.benchmarks.geekbench6_metal.status === 'measured') assert.equal(mbNeo.benchmarks.geekbench6_metal.value, 31469);
  if (mbNeo.benchmarks.cinebench_2024_single.status === 'measured') assert.equal(mbNeo.benchmarks.cinebench_2024_single.value, 147);
  const ipadAir13m4 = modelsById.get('ipad-air-13-m4')!;
  assert.equal(ipadAir13m4.benchmarks.geekbench6_single.status, 'measured');
  if (ipadAir13m4.benchmarks.geekbench6_single.status === 'measured') assert.equal(ipadAir13m4.benchmarks.geekbench6_single.value, 3700);
  if (ipadAir13m4.benchmarks.geekbench6_multi.status === 'measured') assert.equal(ipadAir13m4.benchmarks.geekbench6_multi.value, 13987);
  const ipadAir11m4 = modelsById.get('ipad-air-11-m4')!;
  assert.equal(ipadAir11m4.benchmarks.geekbench6_single.status, 'measured');
  if (ipadAir11m4.benchmarks.geekbench6_single.status === 'measured') assert.equal(ipadAir11m4.benchmarks.geekbench6_single.value, 3735);
  if (ipadAir11m4.benchmarks.geekbench6_multi.status === 'measured') assert.equal(ipadAir11m4.benchmarks.geekbench6_multi.value, 13494);
  const ipadMiniA17 = modelsById.get('ipad-mini-a17-pro')!;
  assert.equal(ipadMiniA17.benchmarks.geekbench6_single.status, 'measured');
  if (ipadMiniA17.benchmarks.geekbench6_single.status === 'measured') assert.equal(ipadMiniA17.benchmarks.geekbench6_single.value, 2989);
  if (ipadMiniA17.benchmarks.geekbench6_multi.status === 'measured') assert.equal(ipadMiniA17.benchmarks.geekbench6_multi.value, 7452);
  const ipadAir11m2 = modelsById.get('ipad-air-11-m2')!;
  assert.equal(ipadAir11m2.benchmarks.geekbench6_single.status, 'measured');
  if (ipadAir11m2.benchmarks.geekbench6_single.status === 'measured') assert.equal(ipadAir11m2.benchmarks.geekbench6_single.value, 2587);
  if (ipadAir11m2.benchmarks.geekbench6_multi.status === 'measured') assert.equal(ipadAir11m2.benchmarks.geekbench6_multi.value, 10085);
  const ipadAir13m2 = modelsById.get('ipad-air-13-m2')!;
  assert.equal(ipadAir13m2.benchmarks.geekbench6_single.status, 'measured');
  if (ipadAir13m2.benchmarks.geekbench6_single.status === 'measured') assert.equal(ipadAir13m2.benchmarks.geekbench6_single.value, 2605);
  if (ipadAir13m2.benchmarks.geekbench6_multi.status === 'measured') assert.equal(ipadAir13m2.benchmarks.geekbench6_multi.value, 10120);
  const ipadPro11m4 = modelsById.get('ipad-pro-11-m4')!;
  assert.equal(ipadPro11m4.benchmarks.geekbench6_single.status, 'measured');
  if (ipadPro11m4.benchmarks.geekbench6_single.status === 'measured') assert.equal(ipadPro11m4.benchmarks.geekbench6_single.value, 3662);
  if (ipadPro11m4.benchmarks.geekbench6_multi.status === 'measured') assert.equal(ipadPro11m4.benchmarks.geekbench6_multi.value, 13350);
  const ipadA16 = modelsById.get('ipad-a16')!;
  assert.equal(ipadA16.benchmarks.geekbench6_single.status, 'measured');
  if (ipadA16.benchmarks.geekbench6_single.status === 'measured') assert.equal(ipadA16.benchmarks.geekbench6_single.value, 2566);
  if (ipadA16.benchmarks.geekbench6_multi.status === 'measured') assert.equal(ipadA16.benchmarks.geekbench6_multi.value, 5939);
  const mbp14m4 = modelsById.get('mbp-14-m4')!;
  if (mbp14m4.benchmarks.geekbench6_metal.status === 'measured') assert.equal(mbp14m4.benchmarks.geekbench6_metal.value, 57998);
  const ip16plusBattery = (modelsById.get('iphone-16-plus')! as { battery_capacity_mah: { status: string; value: number | null } }).battery_capacity_mah;
  assert.equal(ip16plusBattery.status, 'measured');
  assert.equal(ip16plusBattery.value, 4674);
  for (const [bid, bmah] of [['iphone-17-pro-max', 4823], ['iphone-se-2', 1821], ['iphone-duo', 4883], ['iphone-12-mini', 2227]] as const) {
    const bb = (modelsById.get(bid)! as unknown as { battery_capacity_mah: { status: string; value: number | null } }).battery_capacity_mah;
    assert.equal(bb.status, 'measured', bid);
    assert.equal(bb.value, bmah, bid);
  }
  const iphoneAir = modelsById.get('iphone-air')!;
  assert.equal(iphoneAir.benchmarks.geekbench6_single.status, 'measured');
  if (iphoneAir.benchmarks.geekbench6_single.status === 'measured') assert.equal(iphoneAir.benchmarks.geekbench6_single.value, 3785);
  const air13m5 = modelsById.get('mba-13-m5')!;
  assert.equal(air13m5.benchmarks.geekbench6_single.status, 'measured');
  if (air13m5.benchmarks.geekbench6_single.status === 'measured') assert.equal(air13m5.benchmarks.geekbench6_single.value, 4185);
  // 신규 16인치 모델의 실측(16인치 리뷰 유닛)과 구형 Air/16인치 차트 값.
  const m5pro16 = modelsById.get('mbp-16-m5-pro')!;
  assert.equal(m5pro16.benchmarks.geekbench6_single.status, 'measured');
  if (m5pro16.benchmarks.geekbench6_single.status === 'measured') assert.equal(m5pro16.benchmarks.geekbench6_single.value, 4295);
  const air13m3 = modelsById.get('mba-13-m3')!;
  assert.equal(air13m3.benchmarks.geekbench6_multi.status, 'measured');
  const air13m4 = modelsById.get('mba-13-m4')!;
  assert.equal(air13m4.benchmarks.geekbench6_single.status, 'measured');
  if (air13m4.benchmarks.geekbench6_single.status === 'measured') assert.equal(air13m4.benchmarks.geekbench6_single.value, 3820);
  const p16m4pro = modelsById.get('mbp-16-m4-pro')!;
  assert.equal(p16m4pro.benchmarks.geekbench6_multi.status, 'measured');
  if (p16m4pro.benchmarks.geekbench6_multi.status === 'measured') assert.equal(p16m4pro.benchmarks.geekbench6_multi.value, 22509);
  // 후속 코호트: M5 Max 리뷰 유닛(18코어 CPU)과 Mac mini M4 차트 값.
  const m5max = modelsById.get('mbp-14-m5-max')!;
  assert.equal(m5max.benchmarks.geekbench6_multi.status, 'measured');
  if (m5max.benchmarks.geekbench6_multi.status === 'measured') assert.equal(m5max.benchmarks.geekbench6_multi.value, 29415);
  const mini = modelsById.get('mac-mini-m4')!;
  assert.equal(mini.benchmarks.geekbench6_single.status, 'measured');
  if (mini.benchmarks.geekbench6_single.status === 'measured') assert.equal(mini.benchmarks.geekbench6_single.value, 3838);
  if (mini.benchmarks.geekbench6_metal.status === 'measured') assert.equal(mini.benchmarks.geekbench6_metal.value, 57948);
});

test('데이터 무결성: 모든 모델이 고유 id와 5~8개 요약을 가진다', () => {
  assert.equal(new Set(models.map((m) => m.id)).size, models.length);
  for (const model of models) {
    assert.ok((model.summary ?? []).length >= 5 && (model.summary ?? []).length <= 8, model.id);
  }
});
