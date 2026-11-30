import { z } from 'zod';
import { apiSchema } from './api.js';
export const scanSchema = z.object({
  mode:z.enum(['circuit','car']),object_name:z.string().max(250),model_guess:z.string().max(250),confidence:z.enum(['high','medium','low']),summary:z.string().max(4000),
  parts:z.array(z.object({id:z.number().int(),name:z.string().max(160),short_role:z.string().max(1000),point:z.object({x:z.number().min(0).max(1),y:z.number().min(0).max(1)}),label_side:z.enum(['l','r'])})).min(1).max(8),
  search_queries:z.array(z.string().max(300)).max(3)
});
export type Scan = z.infer<typeof scanSchema>;
export const scanJSONSchema = apiSchema(z.toJSONSchema(scanSchema));
