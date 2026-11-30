import type {Scan} from '../../server/schemas/scan.js';
export type Language='bm'|'en';
export type Bilingual<T=string>={bm:T;en:T};
export type Localized<T=string>=T|Bilingual<T>;
export type Action='learn'|'diagnose'|'repair'|'lesson'|'tanya';
export type Usage={scans:number;messages:number;scanLimit:number|null;messageLimit:number|null};
export type Account={username:'demo'|'aziz';language:Language;usage:Usage};
export type ChatMessage={who:'me'|'bot';text:Localized;typing?:boolean};
export type UIState={
 lang:Language;mode:'circuit'|'car';sample:string;scanned:boolean;scanning:boolean;action:string|null;part:number|null;used:number;lvl:number;
 phase?:'scan'|'find';diag:{a1:number|null;a2:number|null;done:boolean}|null;quiz:Record<number,number>;steps:Set<number>;chat:ChatMessage[];listening:boolean;research?:unknown;saved?:boolean;notEquipment?:boolean;chatDraft?:string;
};
export type StagePart={id?:number;pt:number[];end:number[];side:string;name:Bilingual;role:Bilingual;specs:[string,string,Localized][];faults:Bilingual<string[]>;tip:Bilingual};
// The UI accepts the legacy illustrated panel format and validated AI panel JSON.
export type UISample={
 mode:string;chip:Localized;thing:Bilingual;summary:Bilingual;parts:StagePart[];queries:string[];sources:string[][];svg:()=>string;tanya:{q:Bilingual;a:Bilingual};
 learn:{lv:Bilingual[];keys:Bilingual<string[]>}|null;
 diag:{q1:Bilingual;o1:Bilingual<string[]>;q2:Bilingual;o2:Bilingual<string[]>;res:{c:[Bilingual,number][];check:Bilingual}[]}|null;
 repair:{title:Bilingual;time:number;level:Bilingual;tools:Bilingual<string[]>;safety:Bilingual;steps:Bilingual<string[]>;tests?:Bilingual<string[]>}|null;
 lesson:{title:Bilingual;meta:Bilingual;obj:Bilingual<string[]>;flow:[number,Bilingual][];quiz:{q:Bilingual;o:Bilingual<string[]>;a:number}[]}|null;
};
export type ScanEvent={scanId:string;scan:Scan;saved:boolean;usage:Usage};
