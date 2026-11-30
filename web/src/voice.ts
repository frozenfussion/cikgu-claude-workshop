let recorder:MediaRecorder|null=null,stream:MediaStream|null=null,timer:ReturnType<typeof setTimeout>|undefined;
export function stopVoice(){if(recorder?.state==='recording')recorder.stop();}
export async function record(onComplete:(audio:Blob)=>void,onError:(error:Error)=>void) {
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Microphone needs HTTPS and a supported browser');
 stream=await navigator.mediaDevices.getUserMedia({audio:true});
 const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(type=>MediaRecorder.isTypeSupported(type));
 const chunks:BlobPart[]=[];recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
 recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
 recorder.onerror=()=>{stream?.getTracks().forEach(t=>t.stop());onError(new Error('Recording failed'));};
 recorder.onstop=()=>{clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());const audio=new Blob(chunks,{type:recorder!.mimeType});recorder=null;onComplete(audio);};
 recorder.start();timer=setTimeout(stopVoice,60000);
}
