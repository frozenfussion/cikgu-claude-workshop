import { z } from 'zod';
const text=z.string().max(6000), texts=z.array(text).max(30), bilingual=z.object({en:text,bm:text}), bilingualList=z.object({en:texts,bm:texts});
export const panelSchemas={
  learn:z.object({lv:z.array(bilingual).length(3),keys:bilingualList}),
  diagnose:z.object({q1:bilingual,o1:bilingualList,q2:bilingual,o2:bilingualList,res:z.array(z.object({c:z.array(z.tuple([bilingual,z.number().min(0).max(100)])).max(5),check:bilingual})).min(1).max(10)}),
  repair:z.object({title:bilingual,time:z.number().min(1).max(10000),level:bilingual,tools:bilingualList,safety:bilingual,steps:bilingualList,tests:bilingualList}),
  lesson:z.object({title:bilingual,meta:bilingual,obj:bilingualList,flow:z.array(z.tuple([z.number(),bilingual])).max(20),quiz:z.array(z.object({q:bilingual,o:z.object({en:z.array(text).min(2).max(5),bm:z.array(text).min(2).max(5)}),a:z.number().int().min(0).max(4)})).min(1).max(20)}),
  part:z.object({role:bilingual,specs:z.array(z.tuple([text,text,text])).max(15),faults:bilingualList,tip:bilingual}),
};
export type Action = 'learn'|'diagnose'|'repair'|'lesson';
