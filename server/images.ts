import {imageSize} from 'image-size';

export function imageDimensions(image:string){
  const match=image.match(/^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+=*)$/);
  if(!match)throw new Error('Invalid image');
  const {width,height}=imageSize(Buffer.from(match[1],'base64'));
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<=0||height<=0)throw new Error('Invalid image dimensions');
  return {width,height};
}
