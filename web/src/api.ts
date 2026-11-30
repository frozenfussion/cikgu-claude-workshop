export class ApiError extends Error { constructor(public status:number,message:string){super(message);} }
export async function api<T=any>(path:string,body?:unknown):Promise<T> {
 const response=await fetch('/api'+path,{method:body===undefined?'GET':'POST',credentials:'same-origin',headers:body instanceof FormData?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)});
 const data=await response.json();if(!response.ok)throw new ApiError(response.status,data.message||'Request failed');return data;
}
export async function events(path:string,body:unknown,onEvent:(event:string,data:any)=>void) {
 const response=await fetch('/api'+path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!response.ok){const data=await response.json();throw new ApiError(response.status,data.message||'Request failed');}
 if(!response.body)throw new Error('Streaming is unavailable');
 const reader=response.body.getReader(),decoder=new TextDecoder();let pending='';
 while(true){const {value,done}=await reader.read();pending+=decoder.decode(value,{stream:!done});let end;while((end=pending.indexOf('\n\n'))>=0){const packet=pending.slice(0,end);pending=pending.slice(end+2);const event=packet.match(/^event: (.+)$/m)?.[1],data=packet.match(/^data: (.+)$/m)?.[1];if(event&&data){const parsed=JSON.parse(data);if(event==='error')throw new Error(parsed.message);onEvent(event,parsed);}}if(done)break;}
}
