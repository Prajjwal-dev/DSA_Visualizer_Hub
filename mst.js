export function primMST(){
  const steps = [];
  // static graph
  const nodes = [1,2,3,4];
  const edges = [ [1,2,1],[1,3,4],[2,3,2],[3,4,1],[2,4,5] ];
  const inMST = new Set([1]);
  while(inMST.size < nodes.length){
    let best = null; let bestW = Infinity;
    for(const [u,v,w] of edges){
      if(inMST.has(u) && !inMST.has(v) && w<bestW){ best=[u,v]; bestW=w }
      if(inMST.has(v) && !inMST.has(u) && w<bestW){ best=[v,u]; bestW=w }
    }
    if(!best) break;
    inMST.add(best[1]);
    steps.push({type:'visit', i:best[0], j:best[1], msg:`Add edge ${best[0]}-${best[1]} weight ${bestW}`});
  }
  return steps;
}
