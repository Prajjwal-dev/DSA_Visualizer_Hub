export function huffmanDemo(){
  const steps = [];
  const freq = [{ch:'a',f:5},{ch:'b',f:9},{ch:'c',f:12},{ch:'d',f:13},{ch:'e',f:16},{ch:'f',f:45}];
  const pq = freq.slice().sort((a,b)=>a.f-b.f);
  while(pq.length>1){
    const x = pq.shift(); const y = pq.shift();
    steps.push({type:'visit', i:0, msg:`Combine ${x.ch}:${x.f} and ${y.ch}:${y.f}`});
    pq.push({ch:`(${x.ch}+${y.ch})`, f:x.f+y.f}); pq.sort((a,b)=>a.f-b.f);
  }
  steps.push({type:'visit', i:0, msg:'Huffman tree built'});
  return steps;
}
