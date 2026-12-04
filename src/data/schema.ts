import { z } from 'zod';

/**
 * HonestFruit 데이터 스키마.
 *
 * 원칙:
 * - 실측치(벤치마크, SSD 속도, 쓰로틀링 유지율, 실측 배터리 등)는 반드시
 *   MeasurementSchema 래퍼로 저장한다.
 * - 확인되지 않은 값은 number 대신 null 또는 status: "unmeasured" 로 둔다.
 *   0으로 채우지 않는다.
 * - 공식 사양(Apple Tech Specs)과 독립 실측(Notebookcheck, Geekbench 등)을
 *   구분하기 위해 sources 배열과 Measurement.source_* 를 함께 기록한다.
 */

const YearMonthSchema = z.string().regex(/^\d{4}-\d{2}$/, 'YYYY-MM 형식이어야 합니다.');

export const MeasurementSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('measured'),
    value: z.number(),
    unit: z.string().min(1),
    test_config: z.string().min(1).optional(),
    tool_version: z.string().min(1).optional(),
    source_name: z.string().min(1),
    source_url: z.url(),
    measured_at: z.iso.date().optional(),
  }),
  z.object({
    status: z.literal('unmeasured'),
    value: z.null(),
    unit: z.string().min(1),
    reason: z.string().min(1),
  }),
  z.object({
    status: z.literal('not_applicable'),
    value: z.null(),
    unit: z.string().min(1),
    reason: z.string().min(1),
  }),
]);

export const SourceRefSchema = z.object({
  label: z.string().min(1),
  url: z.url(),
  checked_at: z.iso.date(),
});

const SocSchema = z.object({
  process_node_nm: z.number().positive().nullable(),
  process_node_label: z.string().min(1).nullable(),
  transistor_count_billion: z.number().positive().nullable(),
  /** Apple 표기 그대로의 코어 구성. 예: "4 super + 6 efficiency" */
  cpu_cores_label: z.string().min(1),
  cpu_cores_total: z.number().int().positive(),
  /** Apple이 2026년부터 부르는 "super core". M4 이하에서는 null. */
  cpu_cores_super: z.number().int().nonnegative().nullable(),
  /** Apple 표기상 "performance core" 수. */
  cpu_cores_performance: z.number().int().nonnegative(),
  /** Apple 표기상 "efficiency core" 수. 2026 M5 Pro/Max는 0. */
  cpu_cores_efficiency: z.number().int().nonnegative(),
  cpu_boost_clock_ghz: z.number().positive().nullable(),
  gpu_cores: z.number().int().positive(),
  hardware_ray_tracing: z.boolean(),
  dynamic_caching: z.boolean().nullable(),
  npu_cores: z.number().int().positive().nullable(),
  npu_tops: z.number().positive().nullable(),
  /** Apple이 "Dual 16-core Neural Engine"처럼 코어 구성을 따로 표기한 경우. */
  npu_note: z.string().min(1).optional(),
  video_encode_engines: z.number().int().nonnegative(),
  prores_engines: z.number().int().nonnegative(),
  av1_hardware_decode: z.boolean(),
});

const MemorySchema = z.object({
  memory_type: z.string().min(1).nullable(),
  memory_bandwidth_gbps: z.number().positive().nullable(),
  base_ram_gb: z.number().int().positive(),
  max_ram_gb: z.number().int().positive(),
  available_ram_options_gb: z.array(z.number().int().positive()).min(1),
  /** 상위 칩 구성이 있어야 선택 가능한 RAM 등, 수치만으로 오해하기 쉬운 조건. */
  memory_note: z.string().min(1).optional(),
  /** macOS가 GPU/VRAM 용도로 기본 할당하는 비율. Apple이 공식 수치를 문서화하지 않아 null. */
  max_wired_vram_pct: z.number().min(0).max(100).nullable(),
});

const StorageSchema = z.object({
  base_ssd_gb: z.number().int().positive(),
  max_ssd_gb: z.number().int().positive(),
  base_ssd_nand_count: z.number().int().positive().nullable(),
  base_ssd_nand_note: z.string().min(1).optional(),
  ssd_seq_read_mbps: MeasurementSchema,
  ssd_seq_write_mbps: MeasurementSchema,
  /** 분해 자료로 확인되지 않은 모델은 null. false로 단정하지 않는다. */
  is_user_replaceable: z.boolean().nullable(),
  /** 교체 가능 여부·방식 등 수치로 표현되지 않는 조건. */
  storage_note: z.string().min(1).optional(),
});

const ThermalsSchema = z.object({
  has_fan: z.boolean(),
  /** 분해/1차 자료로 확인되지 않은 모델은 null. 0으로 채우지 않는다. */
  fan_count: z.number().int().nonnegative().nullable(),
  max_fan_noise_dba: MeasurementSchema,
  geekbench6_single: MeasurementSchema,
  geekbench6_multi: MeasurementSchema,
  geekbench6_metal: MeasurementSchema,
  cinebench_2024_single: MeasurementSchema,
  cinebench_2024_multi_10min: MeasurementSchema,
  sustained_throttle_retention_pct: MeasurementSchema,
  llm_token_gen_tps: MeasurementSchema,
  soc_max_power_w: MeasurementSchema,
});

const DisplaySchema = z.object({
  panel_type: z.enum(['IPS LCD', 'Mini-LED', 'OLED']).nullable(),
  resolution_px: z.string().regex(/^\d+x\d+$/).nullable(),
  ppi: z.number().int().positive().nullable(),
  refresh_rate_hz: z.number().int().positive().nullable(),
  sdr_max_nits: z.number().positive().nullable(),
  hdr_peak_nits: z.number().positive().nullable(),
  has_pwm_flicker: z.boolean().nullable(),
  pwm_frequency_hz: z.number().positive().nullable(),
  nano_texture_option: z.object({
    available: z.boolean(),
    add_price_usd: z.number().nonnegative().nullable(),
  }),
});

const PortsSchema = z.object({
  max_external_displays: z.number().int().nonnegative().nullable(),
  clamshell_required_for_max_displays: z.boolean().nullable(),
  thunderbolt_version: z.enum(['TB3', 'TB4', 'TB5']).nullable(),
  thunderbolt_port_count: z.number().int().nonnegative(),
  hdmi_version: z.enum(['2.0', '2.1']).nullable(),
  has_sdxc_slot: z.boolean(),
  has_magsafe: z.boolean(),
  ethernet_spec: z.string().min(1).nullable(),
  wifi_version: z.enum(['Wi-Fi 6', 'Wi-Fi 6E', 'Wi-Fi 7']).nullable(),
  bluetooth_version: z.string().min(1).nullable(),
});

const BatterySchema = z.object({
  applicable: z.boolean(),
  battery_capacity_wh: MeasurementSchema,
  bundled_adapter_w: MeasurementSchema,
  fast_charge_supported: z.boolean().nullable(),
  /** 동봉 어댑터로는 고속 충전이 안 되는 경우 등. */
  fast_charge_note: z.string().min(1).optional(),
  real_battery_wifi_hours: MeasurementSchema,
});

const UpgradeSchema = z.object({
  from_gb: z.number().int().positive(),
  to_gb: z.number().int().positive(),
  add_price: z.number().nonnegative(),
});

const ChipUpgradeSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  add_price: z.number().nonnegative(),
});

const PriceEntrySchema = z.object({
  region: z.enum(['KR', 'US']),
  currency: z.enum(['KRW', 'USD']),
  price_type: z.enum(['launch_msrp', 'current_msrp']),
  as_of_date: z.iso.date(),
  base_price: z.number().positive(),
  source_url: z.url(),
  cto_ram_upgrades: z.array(UpgradeSchema),
  cto_ssd_upgrades: z.array(UpgradeSchema),
  cto_chip_upgrades: z.array(ChipUpgradeSchema),
  cto_note: z.string().min(1).optional(),
  /** 출시 후 기본 구성·가격이 바뀐 경우. */
  price_note: z.string().min(1).optional(),
});

const PricingSchema = z.object({
  prices: z.array(PriceEntrySchema).min(1),
});

export const RED_FLAG_CODES = [
  'BANDWIDTH_NERF',
  'SINGLE_NAND_SLOW_SSD',
  'FANLESS_THROTTLING',
  'CLAMSHELL_DISPLAY_LIMIT',
  'P_CORE_REDUCTION',
  '60HZ_DISPLAY',
  'BINNED_CHIP',
  'TB_PORT_CUT',
  'RAM_TAX_HIGH',
] as const;

const RedFlagSchema = z.object({
  code: z.enum(RED_FLAG_CODES),
  severity: z.enum(['high', 'medium']),
  label: z.string().min(1),
  detail: z.string().min(1),
  source_url: z.url(),
});

const MarketingDebunkSchema = z.object({
  apple_claim: z.string().min(1),
  footnote_reality: z.string().min(1),
  real_n_minus_1_delta: z.string().min(1),
  source_url: z.url(),
});

export const ModelSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  model_identifier: z.string().min(1),
  name: z.string().min(1),
  category: z.enum(['macbook-air', 'macbook-pro', 'mac-mini', 'mac-studio', 'imac']),
  screen_size_inch: z.number().positive().nullable(),
  chip_generation: z.enum(['M1', 'M2', 'M3', 'M4', 'M5', 'M6']),
  chip_tier: z.enum(['base', 'pro', 'max', 'ultra']),
  is_binned: z.boolean(),
  release_date: YearMonthSchema,
  discontinued_date: YearMonthSchema.nullable(),
  predecessor_id: z.string().nullable(),
  sources: z.array(SourceRefSchema).min(1),
  soc: SocSchema,
  memory: MemorySchema,
  storage: StorageSchema,
  thermals: ThermalsSchema,
  display: DisplaySchema,
  ports: PortsSchema,
  battery: BatterySchema,
  pricing: PricingSchema,
  red_flags: z.array(RedFlagSchema),
  marketing_debunks: z.array(MarketingDebunkSchema),
});

export type Measurement = z.infer<typeof MeasurementSchema>;
export type RedFlagCode = (typeof RED_FLAG_CODES)[number];
export type Model = z.infer<typeof ModelSchema>;

export function isMeasured(metric: Measurement): metric is Extract<Measurement, { status: 'measured' }> {
  return metric.status === 'measured';
}

export function formatMetric(metric: Measurement, locale = 'ko-KR'): string {
  if (metric.status === 'measured') return `${metric.value.toLocaleString(locale)} ${metric.unit}`;
  if (metric.status === 'not_applicable') return '해당 없음';
  return '미측정';
}
