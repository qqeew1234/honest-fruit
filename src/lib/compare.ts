import type { Device } from '../schemas/device';

export type Polarity = 'higher' | 'lower' | 'neutral';
export type Winner = 'a' | 'b' | 'tie';

export interface ShareRow {
  label: string;
  a: number | null;
  b: number | null;
  unit: string;
  polarity: Polarity;
  /** 저장공간은 GB→TB, 가격은 통화 기호를 붙여 표시한다. */
  format?: 'storage' | 'price';
}

export interface ShareMetric extends ShareRow {
  aText: string;
  bText: string;
  aRatio: number;
  bRatio: number;
  winner: Winner | null;
  deltaText: string;
  /** 0~1. 카드 정렬용 상대 차이 크기. */
  score: number;
}

type PriceEntry = Device['pricing']['prices'][number];

const numberText = (value: number) => value.toLocaleString('ko-KR');

export function formatStorage(valueGb: number): string {
  if (valueGb >= 1000) {
    const tb = valueGb / 1000;
    return `${Number.isInteger(tb) ? tb : tb.toFixed(1)} TB`;
  }
  return `${numberText(valueGb)} GB`;
}

export function priceTypeLabel(price: PriceEntry): string {
  if (price.price_type === 'launch_msrp') return '출시가';
  if (price.price_type === 'current_msrp') return '현재가';
  return '교육가';
}

export function moneySymbol(currency: string): string {
  return currency === 'USD' ? 'US$' : '₩';
}

export function formatMoney(value: number, currency: string): string {
  return `${moneySymbol(currency)}${numberText(value)}`;
}

/**
 * 표시·비교에 쓸 가격 엔트리를 고른다.
 * Apple KR 공식 확인분이 있으면 KR 현재가 → KR 출시가 → KR 교육가 →
 * US 현재가 → US 출시가 → US 교육가 순으로 우선한다.
 */
export function pickPrice(device: Device): PriceEntry | undefined {
  const prices = device.pricing.prices;
  const order: ((price: PriceEntry) => boolean)[] = [
    (price) => price.region === 'KR' && price.price_type === 'current_msrp',
    (price) => price.region === 'KR' && price.price_type === 'launch_msrp',
    (price) => price.region === 'KR' && price.price_type === 'edu_msrp',
    (price) => price.region === 'US' && price.price_type === 'current_msrp',
    (price) => price.region === 'US' && price.price_type === 'launch_msrp',
    (price) => price.region === 'US' && price.price_type === 'edu_msrp',
  ];
  for (const predicate of order) {
    const found = prices.find(predicate);
    if (found) return found;
  }
  return prices[0];
}

/** 두 기기의 통화가 같을 때만 가격 비교 행을 만든다. */
export function makePriceRow(a: Device, b: Device): ShareRow | null {
  const priceA = pickPrice(a);
  const priceB = pickPrice(b);
  if (!priceA || !priceB || priceA.currency !== priceB.currency) return null;
  const label = priceA.price_type === priceB.price_type ? priceTypeLabel(priceA) : '가격';
  return { label, a: priceA.base_price, b: priceB.base_price, unit: priceA.currency, polarity: 'lower', format: 'price' };
}

export function formatValue(row: ShareRow, value: number | null): string {
  if (value == null) return '미확인';
  if (row.format === 'storage') return formatStorage(value);
  if (row.format === 'price') return formatMoney(value, row.unit);
  return `${numberText(value)} ${row.unit}`;
}

export function winnerOf(a: number | null, b: number | null, polarity: Polarity): Winner | null {
  if (a == null || b == null || polarity === 'neutral') return null;
  if (a === b) return 'tie';
  if (polarity === 'higher') return a > b ? 'a' : 'b';
  return a < b ? 'a' : 'b';
}

/**
 * 막대 길이(0~1). 우위인 쪽이 1에 가깝다.
 * lower(가격 등)는 작은 값이 긴 막대를 갖도록 뒤집는다.
 */
export function advantageRatio(value: number | null, other: number | null, polarity: Polarity): number {
  if (value == null || value <= 0) return 0;
  if (polarity === 'lower') {
    const values = [value, other].filter((v): v is number => v != null && v > 0);
    const best = Math.min(...values);
    return best / value;
  }
  return value / Math.max(value, other ?? 0, 1);
}

function relativeText(loser: number, winner: number): string {
  if (loser <= 0 || winner <= 0) return '';
  const ratio = winner / loser;
  for (const factor of [2, 3, 4, 5, 8, 10]) {
    if (ratio >= factor * 0.95 && ratio <= factor * 1.05) return `약 ${factor}배`;
  }
  return `+${Math.round((ratio - 1) * 100)}%`;
}

export function buildShareMetrics(rows: ShareRow[]): ShareMetric[] {
  return rows.map((row) => {
    const winner = winnerOf(row.a, row.b, row.polarity);
    const aRatio = advantageRatio(row.a, row.b, row.polarity);
    const bRatio = advantageRatio(row.b, row.a, row.polarity);
    const comparable = row.a != null && row.b != null;
    const score = comparable ? Math.abs(row.a! - row.b!) / Math.max(Math.min(Math.abs(row.a!), Math.abs(row.b!)), 1) : 0;

    let deltaText = '';
    if (comparable && winner === 'tie') {
      deltaText = '동일';
    } else if (comparable && winner) {
      const winnerValue = winner === 'a' ? row.a! : row.b!;
      const loserValue = winner === 'a' ? row.b! : row.a!;
      deltaText = row.format === 'price'
        ? `${formatMoney(Math.abs(winnerValue - loserValue), row.unit)} 저렴`
        : relativeText(loserValue, winnerValue);
    }

    return {
      ...row,
      aText: formatValue(row, row.a),
      bText: formatValue(row, row.b),
      aRatio,
      bRatio,
      winner,
      deltaText,
      score,
    };
  });
}

/** CPU 코어 명칭 체계(super/performance/efficiency)가 달라졌는지 판별한다. */
export function hasCpuArchitectureChange(a: string, b: string): boolean {
  const tokens = (label: string) => {
    const lower = label.toLowerCase();
    return ['super', 'performance', 'efficiency'].filter((token) => lower.includes(token)).sort().join('|');
  };
  return tokens(a) !== tokens(b);
}
