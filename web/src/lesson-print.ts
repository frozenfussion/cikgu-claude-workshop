// Clone the already-sanitized lesson only; quiz controls become plain answer options.
export function prepareLessonPrint(panel:HTMLElement,root:HTMLElement){
 if(panel.dataset.panelAction!=='lesson')return false;
 const lesson=panel.cloneNode(true) as HTMLElement;lesson.removeAttribute('id');
 lesson.querySelectorAll('.panel-foot,.panel-head button,.panel-head .ic,.fb').forEach(element=>element.remove());
 lesson.querySelectorAll('.qo').forEach(choices=>{
  const list=document.createElement('ol');list.className='print-options';list.type='A';
  choices.querySelectorAll('button').forEach(button=>{const item=document.createElement('li');item.textContent=button.textContent;list.append(item);});
  choices.replaceWith(list);
 });
 root.replaceChildren(lesson);document.body.classList.add('printing-lesson');return true;
}
export function clearLessonPrint(root:HTMLElement){document.body.classList.remove('printing-lesson');root.replaceChildren();}
