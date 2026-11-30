let stream:MediaStream|null=null;
let facing:'environment'|'user'='environment';
export function stopCamera(){stream?.getTracks().forEach(track=>track.stop());stream=null;}
export async function camera(container:HTMLElement,flip=false) {
 stopCamera();if(flip)facing=facing==='environment'?'user':'environment';
 if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera needs HTTPS / Kamera memerlukan HTTPS');
 stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1600}},audio:false});
 const video=document.createElement('video');video.autoplay=true;video.playsInline=true;video.muted=true;video.srcObject=stream;container.replaceChildren(video);await video.play();
}
export function capture(video:HTMLVideoElement|HTMLImageElement) {
 const width=video instanceof HTMLVideoElement?video.videoWidth:video.naturalWidth,height=video instanceof HTMLVideoElement?video.videoHeight:video.naturalHeight;
 if(!width||!height)throw new Error('Camera is not ready');
 const factor=Math.min(1,1600/Math.max(width,height)),canvas=document.createElement('canvas');canvas.width=Math.round(width*factor);canvas.height=Math.round(height*factor);canvas.getContext('2d')!.drawImage(video,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',0.86);
}
export async function upload(file:File) {
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Use a JPEG, PNG or WebP image');
 if(file.size>25*1024*1024)throw new Error('Maximum image size is 25 MB');
 const url=URL.createObjectURL(file);try{const image=new Image();image.src=url;await image.decode();return capture(image);}finally{URL.revokeObjectURL(url);}
}
