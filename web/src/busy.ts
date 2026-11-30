export type BusyJob={update:(key:string)=>void;end:()=>void};
export function createBusyState(changed:(key:string|null)=>void){
 const jobs=new Map<symbol,string>();
 const render=()=>changed([...jobs.values()].at(-1)??null);
 return {
  render,
  begin(key:string):BusyJob{
   const id=Symbol();jobs.set(id,key);render();
   return {update(next){if(jobs.has(id)){jobs.set(id,next);render();}},end(){jobs.delete(id);render();}};
  }
 };
}
