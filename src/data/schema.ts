import { z } from 'zod';

const MetricSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('measured'), value: z.number(), unit: z.string().min(1),
    sourceName: z.string().min(1), sourceUrl: z.url(), sourceCheckedAt: z.iso.date(), measuredAt: z.iso.date().optional(),
    testConfig: z.string().optional(), toolVersion: z.string().optional(), runs: z.number().int().positive().optional(),
  }),
  z.object({ status: z.literal('unmeasured'), reason: z.string().min(1) }),
  z.object({ status: z.literal('not_applicable'), reason: z.string().min(1) }),
]);

export const ModelSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  category: z.enum(['macbook-air', 'macbook-pro', 'mac-mini', 'mac-studio', 'imac']),
  screenSizeInch: z.number().positive().optional(),
  chipFamily: z.string().min(1),
  chipTier: z.enum(['base', 'pro', 'max', 'ultra']),
  generationIndex: z.number().int().positive(),
  releaseDate: z.iso.date(),
  predecessorId: z.string().optional(),
  sourceUrl: z.url(),
  specs: z.object({
    cpuCores: MetricSchema, gpuCores: MetricSchema, memoryGb: MetricSchema,
    memoryBandwidth: MetricSchema, baseStorageGb: MetricSchema, geekbenchMulti: MetricSchema,
    sustainedRetention: MetricSchema, basePriceKrw: MetricSchema,
  }),
  redFlags: z.array(z.object({ code: z.string(), label: z.string(), severity: z.enum(['low', 'medium', 'high']), detail: z.string(), sourceUrl: z.url() })),
});

export type Metric = z.infer<typeof MetricSchema>;
export type Model = z.infer<typeof ModelSchema>;
