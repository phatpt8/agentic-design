/** Inspect GIF framing metadata only; this does not decode or validate pixels. */
export function inspectGif(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError('Expected GIF bytes');
  let offset=0;
  function read(count) { if (!Number.isSafeInteger(count) || count<0 || offset+count>bytes.length) throw new Error('Truncated GIF'); const value=bytes.subarray(offset,offset+count);offset+=count;return value; }
  function byte() { return read(1)[0]; }
  function word() { const b=read(2);return b[0]+b[1]*256; }
  function blocks() { const result=[];for(;;){const size=byte();if(size===0) return result;result.push(read(size));} }
  const signature=String.fromCharCode(...read(6));
  if(signature!=='GIF89a' && signature!=='GIF87a') throw new Error('Invalid GIF signature');
  const width=word(),height=word(),packed=byte();read(2);
  if(!width || !height) throw new Error('Invalid GIF dimensions');
  if(packed & 0x80) read(3 * (2 ** ((packed & 7)+1)));
  let delay=0,repeat=null,terminated=false;
  const frames=[];
  while(offset<bytes.length) {
    const kind=byte();
    if(kind===0x3b) {terminated=true;break;}
    if(kind===0x21) {
      const label=byte();
      if(label===0xf9) {
        if(byte()!==4) throw new Error('Invalid graphic control extension');
        byte();delay=word()*10;byte();if(byte()!==0) throw new Error('Invalid graphic control terminator');
      } else {
        const parts=blocks();
        if(label===0xff && parts.length>=2 && String.fromCharCode(...parts[0])==='NETSCAPE2.0' && parts[1].length>=3 && parts[1][0]===1) repeat=parts[1][1]+parts[1][2]*256;
      }
    } else if(kind===0x2c) {
      const left=word(),top=word(),frameWidth=word(),frameHeight=word(),flags=byte();
      if(!frameWidth || !frameHeight || left+frameWidth>width || top+frameHeight>height) throw new Error('Invalid GIF frame bounds');
      if(flags & 0x80) read(3 * (2 ** ((flags & 7)+1)));
      byte();blocks();frames.push({left,top,width:frameWidth,height:frameHeight,delayMs:delay});delay=0;
    } else throw new Error('Unexpected GIF block');
  }
  if(!terminated || !frames.length) throw new Error('Incomplete GIF');
  return {width,height,repeat,frames};
}
