import { z } from 'zod';
import { apiSchema } from './api.js';
const scanShape = z.object({
  is_equipment:z.boolean(),not_equipment_reason:z.string().max(300),
  mode:z.enum(['circuit','car']),object_name:z.string().max(250),model_guess:z.string().max(250),confidence:z.enum(['high','medium','low']),summary:z.string().max(4000),
  parts:z.array(z.object({id:z.number().int(),name:z.string().max(160),short_role:z.string().max(1000),point:z.object({x:z.number().min(0).max(1),y:z.number().min(0).max(1)}),label_side:z.enum(['l','r'])})),
  search_queries:z.array(z.string().max(300)).max(3)
});
const validateScan=(scan:z.infer<typeof scanShape>,ctx:z.RefinementCtx)=>{
  if(scan.is_equipment && (scan.parts.length<1 || scan.parts.length>8))ctx.addIssue({code:'custom',path:['parts'],message:'Equipment scans require 1–8 visible parts'});
  if(!scan.is_equipment && !scan.not_equipment_reason.trim())ctx.addIssue({code:'custom',path:['not_equipment_reason'],message:'Explain why this is not equipment'});
};
export const scanSchema=scanShape.superRefine(validateScan);
export type Scan = z.infer<typeof scanSchema>;
export const scanJSONSchema = apiSchema(z.toJSONSchema(scanShape));

// AI scan coordinates use image pixels; application/preset coordinates remain fractions.
const pixelScanShape=scanShape.extend({parts:z.array(scanShape.shape.parts.element.extend({
  point:z.object({x:z.number().describe('Horizontal pixel coordinate from the left edge'),y:z.number().describe('Vertical pixel coordinate from the top edge')})
}))});
export const pixelScanSchema=pixelScanShape.superRefine(validateScan);
export const pixelScanJSONSchema=apiSchema(z.toJSONSchema(pixelScanShape));
