// Serve the small local demo video with byte-range support for native seeking.
export function sendMedia(req, res, bytes) {
  const size=bytes.length;
  res.setHeader('Content-Type','video/webm');
  res.setHeader('Accept-Ranges','bytes');
  const range=req.headers.range;
  if (!range) {res.setHeader('Content-Length',size);res.end(bytes);return;}
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) {res.writeHead(416,{'Content-Range':`bytes */${size}`});res.end();return;}
  let start, end;
  if (!match[1]) {const suffix=Number(match[2]);start=Math.max(0,size-suffix);end=size-1;}
  else {start=Number(match[1]);end=match[2] ? Math.min(Number(match[2]),size-1) : size-1;}
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start<0 || start>=size || end<start) {res.writeHead(416,{'Content-Range':`bytes */${size}`});res.end();return;}
  res.writeHead(206,{'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});
  res.end(bytes.subarray(start,end+1));
}
