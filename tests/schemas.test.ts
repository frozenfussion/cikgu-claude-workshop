import {test} from 'node:test';
import assert from 'node:assert/strict';
import {z} from 'zod';
import {apiSchema} from '../server/schemas/api.js';
import {scanJSONSchema,scanSchema} from '../server/schemas/scan.js';
import {panelSchemas} from '../server/schemas/panels.js';
import {preset,presetIds} from '../server/presets.js';
test('API schemas omit unsupported keywords recursively and close every object',()=>{
 const walk=(node:any)=>{if(!node||typeof node!=='object')return;for(const [key,value] of Object.entries(node)){assert.ok(!['$schema','maxLength','minimum','maximum','prefixItems'].includes(key),key);if(key==='minItems')assert.ok(Number(value)<=1);walk(value);}if(node.type==='object')assert.equal(node.additionalProperties,false);};
 for(const schema of [scanJSONSchema,...Object.values(panelSchemas).map(s=>apiSchema(z.toJSONSchema(s)))])walk(schema);
 assert.equal(scanSchema.safeParse({...preset('pi','en')!.scan,parts:[{...preset('pi','en')!.scan.parts[0],point:{x:2,y:0}}]}).success,false);
});
test('every illustrated preset has valid scans and scalar names in both languages',()=>{
 for(const id of presetIds)for(const lang of ['en','bm'] as const){const saved=preset(id,lang)!;scanSchema.parse(saved.scan);assert.equal(typeof saved.scan.object_name,'string');assert.ok(saved.scan.object_name.length);}
});
