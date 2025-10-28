// Accepts optional graph parameter: {g: {id:[{to,w}]}, pos: {id:{x,y}}}
export function graphDemos(type, graph){
  const steps = [];
  const adj = graph?.g || {1:[{to:2,w:1}],2:[{to:3,w:1}],3:[]};
  const start = graph?.start || Object.keys(adj)[0];
  const target = graph?.target || null;
  const positions = graph?.pos || {};
  if(type==='bfs'){
    const q=[parseInt(start)]; const vis=new Set([parseInt(start)]);
    while(q.length){
      const u=q.shift(); steps.push({type:'visit', i:u, msg:`BFS visit ${u}`, pos:graph?.pos?.[u]});
      for(const e of adj[u]||[]){ const v=e.to; if(!vis.has(v)){ vis.add(v); q.push(v); }}
    }
  } else if(type==='dfs'){
    const vis=new Set();
    function dfs(u){ vis.add(u); steps.push({type:'visit', i:u, msg:`DFS visit ${u}`, pos:graph?.pos?.[u]}); for(const e of adj[u]||[]) if(!vis.has(e.to)) dfs(e.to); }
    dfs(parseInt(start));
  } else if(type==='dijkstra'){
    const nodes = Object.keys(adj).map(k=>parseInt(k));
    const dist = {}; for(const n of nodes) dist[n]=Infinity;
    const s = parseInt(start); dist[s]=0;
    const pq = new Set(nodes);
    while(pq.size){
      let u=null; let best=Infinity; for(const v of pq) if(dist[v]<best){best=dist[v];u=v}
      if(u===null) break; pq.delete(u); steps.push({type:'visit', i:u, msg:`Extract ${u}`, pos:graph?.pos?.[u]});
      for(const e of adj[u]||[]){ const v=e.to; if(dist[v] > dist[u]+e.w){ dist[v]=dist[u]+e.w; steps.push({type:'visit', i:v, msg:`Update ${v} dist=${dist[v]}`, pos:graph?.pos?.[v]}) } }
    }
  } else if(type==='astar'){
    // A* implementation with Euclidean heuristic using positions
    const nodes = Object.keys(adj).map(k=>parseInt(k));
  const s = parseInt(start);
  const t = target ? Number(target) : (nodes[nodes.length-1] || s); // default target: last node
    const h = (u)=>{ const p = positions[u], q = positions[t]; if(!p||!q) return 0; return Math.hypot(p.x-q.x,p.y-q.y); };
    const open = new Set([s]);
    const cameFrom = {};
    const gScore = {}; const fScore = {};
    for(const n of nodes){ gScore[n]=Infinity; fScore[n]=Infinity; }
    gScore[s]=0; fScore[s]=h(s);
    while(open.size){
      // pick node in open with smallest fScore
      let u=null, best=Infinity; for(const n of open) if(fScore[n]<best){best=fScore[n];u=n}
      if(u===null) break;
      steps.push({type:'visit', i:u, msg:`A* visit ${u}`, pos:positions[u]});
      if(u===t) break;
      open.delete(u);
      for(const e of adj[u]||[]){ const v=e.to; const tentative = gScore[u] + e.w; if(tentative < gScore[v]){ cameFrom[v]=u; gScore[v]=tentative; fScore[v]=tentative + h(v); open.add(v); steps.push({type:'visit', i:v, msg:`Consider ${v} g=${gScore[v]} f=${fScore[v]}`, pos:positions[v]}); } }
    }
    // reconstruct path
    const path=[]; let cur = t; while(cur){ path.push(cur); cur = cameFrom[cur]; if(cur===s){ path.push(s); break } }
    path.reverse();
    for(const node of path){ steps.push({type:'visit', i:node, msg:`Path node ${node}`, pos:positions[node]}); }
    return steps;
  }
  return steps;
}
