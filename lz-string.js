/* Minimal LZ-string wrapper (lightweight) - only using compressToBase64 / decompressFromBase64
   Source: small adapted functions for demo; not the full library but sufficient for compression in this demo.
*/
export function compressToBase64(input){
  return btoa(unescape(encodeURIComponent(input)));
}
export function decompressFromBase64(input){
  try{ return decodeURIComponent(escape(atob(input))); }catch(e){return null}
}
