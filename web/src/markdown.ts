import {Marked} from 'marked';
import DOMPurify from 'dompurify';

const parser=new Marked({gfm:true,breaks:false,renderer:{html:()=>''}});
const tags=['p','br','h1','h2','h3','h4','h5','h6','ul','ol','li','strong','em','del','code','pre','blockquote','a','hr'];
function render(value:unknown,inline:boolean){
 // Preserve the mockup's legacy inline-code strings without accepting arbitrary HTML.
 const source=String(value??'').replace(/<code>([^<>]*)<\/code>/g,(_match,code:string)=>'`'+code+'`');
 const html=inline?parser.parseInline(source,{async:false}):parser.parse(source,{async:false});
 const clean=DOMPurify.sanitize(html,{ALLOWED_TAGS:tags,ALLOWED_ATTR:['href','title','start'],ALLOW_DATA_ATTR:false,RETURN_TRUSTED_TYPE:false});
 const template=document.createElement('template');template.innerHTML=clean;
 template.content.querySelectorAll('a').forEach(link=>{
  if(!link.hasAttribute('href')){link.replaceWith(...Array.from(link.childNodes));return;}
  link.target='_blank';link.rel='noopener noreferrer';
 });
 return template.innerHTML;
}
export const renderMarkdown=(value:unknown)=>render(value,false);
export const renderMarkdownInline=(value:unknown)=>render(value,true);
