import { ModelSchema, type Metric, type Model } from './schema';

const metric = {
  known: (value: number, unit: string, sourceName: string, sourceUrl: string): Metric => ({ status: 'measured', value, unit, sourceName, sourceUrl, sourceCheckedAt: '2026-12-03' }),
  pending: (reason: string): Metric => ({ status: 'unmeasured', reason }),
};

const appleM2Specs = 'https://support.apple.com/en-gb/111340';
const appleM3Specs = 'https://support.apple.com/en-us/117736';

const sourceModels: Model[] = [
  {
    id: 'mbp-14-m3-pro-11c', name: 'MacBook Pro 14 · M3 Pro 11코어',
    category: 'macbook-pro', screenSizeInch: 14, chipFamily: 'M3', chipTier: 'pro', generationIndex: 3,
    releaseDate: '2023-11-07', predecessorId: 'mbp-14-m2-pro-10c', sourceUrl: appleM3Specs,
    specs: {
      cpuCores: metric.known(11, '코어', 'Apple 기술 사양', appleM3Specs),
      gpuCores: metric.known(14, '코어', 'Apple 기술 사양', appleM3Specs),
      memoryGb: metric.known(18, 'GB', 'Apple 기술 사양', appleM3Specs),
      memoryBandwidth: metric.known(150, 'GB/s', 'Apple 기술 사양', appleM3Specs),
      baseStorageGb: metric.known(512, 'GB', 'Apple 기술 사양', appleM3Specs),
      geekbenchMulti: metric.pending('동일한 벤치마크 버전과 구성으로 확인된 값이 아직 없습니다.'),
      sustainedRetention: metric.pending('반복 횟수와 부하 조건을 공개한 측정 자료를 아직 확인하지 않았습니다.'),
      basePriceKrw: metric.pending('한국 공식 출시가 출처를 연결하기 전까지 가격은 표시하지 않습니다.'),
    }, redFlags: [],
  },
  {
    id: 'mbp-14-m2-pro-10c', name: 'MacBook Pro 14 · M2 Pro 10코어',
    category: 'macbook-pro', screenSizeInch: 14, chipFamily: 'M2', chipTier: 'pro', generationIndex: 2,
    releaseDate: '2023-01-24', sourceUrl: appleM2Specs,
    specs: {
      cpuCores: metric.known(10, '코어', 'Apple 기술 사양', appleM2Specs),
      gpuCores: metric.known(16, '코어', 'Apple 기술 사양', appleM2Specs),
      memoryGb: metric.known(16, 'GB', 'Apple 기술 사양', appleM2Specs),
      memoryBandwidth: metric.known(200, 'GB/s', 'Apple 기술 사양', appleM2Specs),
      baseStorageGb: metric.known(512, 'GB', 'Apple 기술 사양', appleM2Specs),
      geekbenchMulti: metric.pending('동일한 벤치마크 버전과 구성으로 확인된 값이 아직 없습니다.'),
      sustainedRetention: metric.pending('반복 횟수와 부하 조건을 공개한 측정 자료를 아직 확인하지 않았습니다.'),
      basePriceKrw: metric.pending('한국 공식 출시가 출처를 연결하기 전까지 가격은 표시하지 않습니다.'),
    }, redFlags: [],
  },
];

export const models = sourceModels.map((model) => ModelSchema.parse(model));
export const modelsById = new Map(models.map((model) => [model.id, model]));

export function matchPredecessor(model: Model): Model | undefined {
  if (model.predecessorId) return modelsById.get(model.predecessorId);
  return models.find((candidate) => candidate.id !== model.id
    && candidate.category === model.category && candidate.screenSizeInch === model.screenSizeInch
    && candidate.chipTier === model.chipTier && candidate.generationIndex === model.generationIndex - 1);
}
