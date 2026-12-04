/**
 * HonestFruit 데이터 검증.
 *
 * - 모든 레코드가 DeviceSchema(Zod discriminated union)를 통과하는지 확인한다.
 *   (models.ts 로드 시 1차 파싱되지만, 스크립트에서 한 번 더 검증한다.)
 * - id 중복 없음.
 * - predecessor_id 가 존재하고, 같은 comparison_group 을 참조하는지 확인한다.
 * - 그룹 간 비교를 유발하는 참조가 없는지 확인한다.
 *
 * 실패 시 0이 아닌 종료 코드를 반환한다.
 */
import { models, modelsById, COMPARISON_GROUPS } from '../src/data/models';
import { DeviceSchema } from '../src/schemas/device';

const problems: string[] = [];
const ids = new Set<string>();

for (const model of models) {
  // 스키마 재검증
  const parsed = DeviceSchema.safeParse(model);
  if (!parsed.success) {
    problems.push(`${model.id}: 스키마 검증 실패 - ${parsed.error.issues.map((i) => i.message).join(', ')}`);
    continue;
  }

  if (ids.has(model.id)) problems.push(`${model.id}: 중복 id`);
  ids.add(model.id);

  if (!COMPARISON_GROUPS.includes(model.comparison_group)) {
    problems.push(`${model.id}: 알 수 없는 comparison_group ${model.comparison_group}`);
  }

  if (model.predecessor_id) {
    const pred = modelsById.get(model.predecessor_id);
    if (!pred) {
      problems.push(`${model.id}: predecessor_id ${model.predecessor_id} 가 존재하지 않습니다.`);
    } else if (pred.comparison_group !== model.comparison_group) {
      problems.push(`${model.id}: predecessor ${pred.id} 가 다른 comparison_group(${pred.comparison_group})을 참조합니다.`);
    }
  }
}

// 그룹별 기본 비교쌍이 생성되는지 확인(데이터가 있는 그룹).
for (const group of COMPARISON_GROUPS) {
  const inGroup = models.filter((m) => m.comparison_group === group);
  if (inGroup.length === 0) continue;
  const latest = inGroup.find((m) => m.discontinued_date === null) ?? inGroup[0];
  if (latest && latest.predecessor_id && !modelsById.has(latest.predecessor_id)) {
    problems.push(`${group}: 최신 모델 ${latest.id} 의 predecessor 가 없습니다.`);
  }
}

const summary = COMPARISON_GROUPS.map((group) => {
  const count = models.filter((m) => m.comparison_group === group).length;
  return `  ${group.padEnd(12)} ${count}종`;
}).join('\n');

if (problems.length > 0) {
  console.error('✗ 데이터 검증 실패:');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}

console.log(`✓ 데이터 검증 통과: ${models.length}종`);
console.log(summary);