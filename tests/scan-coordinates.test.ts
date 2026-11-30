import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createScanner} from '../server/claude.js';
import {imageDimensions} from '../server/images.js';
import {pixelScanJSONSchema,scanSchema} from '../server/schemas/scan.js';

// A fake image header is enough here: the model is stubbed, not called over the network.
function png(width:number,height:number){
 const bytes=Buffer.alloc(33);Buffer.from([137,80,78,71,13,10,26,10]).copy(bytes);
 bytes.writeUInt32BE(13,8);bytes.write('IHDR',12);bytes.writeUInt32BE(width,16);bytes.writeUInt32BE(height,20);bytes[24]=8;bytes[25]=2;
 return 'data:image/png;base64,'+bytes.toString('base64');
}
function modelScan(points:{x:number;y:number}[]){
 return {is_equipment:true,not_equipment_reason:'',mode:'circuit',object_name:'Test board',model_guess:'Test board',confidence:'high',summary:'Visible equipment.',search_queries:[],parts:points.map((point,i)=>({id:i+1,name:'Part '+(i+1),short_role:'Visible part',point,label_side:'l'}))};
}
const close=(actual:number,expected:number)=>assert.ok(Math.abs(actual-expected)<1e-12,`${actual} != ${expected}`);

test('1000×462 scan requests original pixel coordinates and normalizes each axis separately',async()=>{
 const image=png(1000,462);let calls=0;
 const scan=createScanner(async(prompt,language,_emit,options)=>{
  calls++;assert.equal(language,'en');assert.equal(options?.image,image);
  assert.match(prompt,/1000 pixels wide and 462 pixels high/);assert.match(prompt,/PIXELS/);assert.match(prompt,/\(500, 231\)/);
  assert.equal(options?.schema,pixelScanJSONSchema);
  return JSON.stringify(modelScan([{x:730,y:254.1},{x:620,y:346.5},{x:500,y:231}]));
 });
 const result=await scan(image,'circuit','en',()=>{});assert.equal(calls,1);
 close(result.parts[0].point.x,.73);close(result.parts[0].point.y,.55);
 close(result.parts[1].point.x,.62);close(result.parts[1].point.y,.75);
 assert.deepEqual(result.parts[2].point,{x:.5,y:.5});scanSchema.parse(result);
});

test('portrait scan uses its height for y and clamps pixel positions to 0–1',async()=>{
 const scan=createScanner(async()=>JSON.stringify(modelScan([{x:250,y:750},{x:-10,y:1200},{x:650,y:-20}])));
 const result=await scan(png(500,1000),'circuit','bm',()=>{});
 assert.deepEqual(result.parts.map(p=>p.point),[{x:.5,y:.75},{x:0,y:1},{x:1,y:0}]);
});

test('invalid image dimensions fail before the model is called',async()=>{
 let called=false;const scan=createScanner(async()=>{called=true;return '';});
 await assert.rejects(()=>scan(png(1000,0),'circuit','en',()=>{}));
 await assert.rejects(()=>scan('data:image/png;base64,YWJj','circuit','en',()=>{}));
 assert.equal(called,false);
});

test('image dimensions come from JPEG and WebP headers as well as PNG',()=>{
 // Minimal dimension-bearing SOF0 and VP8X chunks, with the same wide dimensions.
 const app0=Buffer.alloc(20);Buffer.from([0xff,0xd8,0xff,0xe0,0,16]).copy(app0);app0.write('JFIF',6);
 const jpeg=Buffer.concat([app0,Buffer.from([0xff,0xc0,0,17,8,1,206,3,232,3,1,0x11,0,2,0x11,0,3,0x11,0,0xff,0xd9])]);
 const webp=Buffer.alloc(30);webp.write('RIFF',0);webp.writeUInt32LE(22,4);webp.write('WEBPVP8X',8);webp.writeUInt32LE(10,16);webp.writeUIntLE(999,24,3);webp.writeUIntLE(461,27,3);
 for(const [type,bytes] of [['jpeg',jpeg],['webp',webp]] as const)assert.deepEqual(imageDimensions(`data:image/${type};base64,`+bytes.toString('base64')),{width:1000,height:462});
});
