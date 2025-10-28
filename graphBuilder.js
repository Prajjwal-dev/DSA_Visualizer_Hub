// Simple SVG-based graph builder
const svg = document.getElementById('graphSvg');
const nodes = [];
const edges = [];
let nodeId = 1;
let mode = null; // 'addNode' | 'addEdge'
let edgeFrom = null;
let pendingEdge = null; // used for modal/adding
let dragging = null;
let previewLine = null;

export function initGraphBuilder(){
  document.getElementById('btnAddNode').addEventListener('click', ()=>{ mode='addNode'; svg.style.cursor='crosshair' });
  document.getElementById('btnAddEdge').addEventListener('click', ()=>{ mode='addEdge'; svg.style.cursor='crosshair' });
  // create arrow marker defs for directed edges
  const defs = document.createElementNS('http://www.w3.org/2000/svg','defs');
  const marker = document.createElementNS('http://www.w3.org/2000/svg','marker');
  marker.setAttribute('id','arrowhead'); marker.setAttribute('markerWidth','10'); marker.setAttribute('markerHeight','7'); marker.setAttribute('refX','10'); marker.setAttribute('refY','3.5'); marker.setAttribute('orient','auto');
  const path = document.createElementNS('http://www.w3.org/2000/svg','path'); path.setAttribute('d','M0,0 L10,3.5 L0,7 Z'); path.setAttribute('fill','#4fa');
  marker.appendChild(path); defs.appendChild(marker); svg.appendChild(defs);
  document.getElementById('btnClearGraph').addEventListener('click', ()=>{ clearGraph(); refreshNodeSelectors(); });
  svg.addEventListener('click', onSvgClick);
  // right-click cancels addNode/addEdge
  svg.addEventListener('contextmenu', (ev)=>{
    const modeBefore = mode;
    if(mode==='addNode' || mode==='addEdge'){
      ev.preventDefault();
      mode=null; edgeFrom=null; pendingEdge=null; if(previewLine){ previewLine.remove(); previewLine=null; }
      svg.style.cursor='default';
    }
  });
  // live pointer move for edge preview while in addEdge mode
  svg.addEventListener('pointermove', (e)=>{
    if(mode!=='addEdge') return;
    const rect = svg.getBoundingClientRect(); const x = e.clientX - rect.left; const y = e.clientY - rect.top;
    if(edgeFrom){ // show preview line from edgeFrom to current pointer
      // shorten the preview to circle border
      const r = 18;
      const dx = x - edgeFrom.x; const dy = y - edgeFrom.y; const dist = Math.hypot(dx,dy) || 1;
      const ux = dx / dist, uy = dy / dist;
      const px = edgeFrom.x + ux * r; const py = edgeFrom.y + uy * r;
      const tx = x - ux * r; const ty = y - uy * r;
      if(!previewLine){ previewLine = document.createElementNS('http://www.w3.org/2000/svg','line'); previewLine.setAttribute('class','edge-preview'); svg.appendChild(previewLine); }
      previewLine.setAttribute('x1', px); previewLine.setAttribute('y1', py); previewLine.setAttribute('x2', tx); previewLine.setAttribute('y2', ty);
    }
  });
  // modal handlers (edge weight)
  const edgeSave = document.getElementById('edgeSave'); if(edgeSave) edgeSave.addEventListener('click', ()=>{ finishEdgeModal(); });
  const edgeCancel = document.getElementById('edgeCancel'); if(edgeCancel) edgeCancel.addEventListener('click', ()=>{ cancelEdgeModal(); });
  // load button handled elsewhere; enable pointer capture for dragging
  svg.addEventListener('pointerup', (e)=>{ if(dragging!==null) { dragging=null; } });
}

// Save graph to localStorage
export function saveGraph(name='graph'){ const data = {nodes:nodes.map(n=>({id:n.id,x:n.x,y:n.y})), edges:edges.map(e=>({u:e.u,v:e.v,w:e.w}))}; localStorage.setItem(`dsh_${name}`, JSON.stringify(data)); }

// Load graph from serialized data
export function loadGraph(serialized){
  try{
    clearGraph();
    const data = typeof serialized==='string'?JSON.parse(serialized):serialized;
    // recreate nodes with same IDs and positions
    for(const n of data.nodes){ addNode(n.x,n.y,n.id); }
    nodeId = Math.max(...data.nodes.map(p=>p.id))+1;
    // recreate edges by IDs
    for(const ed of data.edges){ const nu = nodes.find(x=>x.id===ed.u); const nv = nodes.find(x=>x.id===ed.v); if(nu && nv) addEdge(nu.id,nv.id,ed.w); }
    refreshNodeSelectors();
  }catch(e){console.error('loadGraph error',e)}
}

function findNearestNodeById(id){ return nodes.find(n=>n.id===id) }
function findNearestNodeByCoord(id){ return nodes.find(n=>n.id===id) }

export function exportGraph(){ return JSON.stringify({nodes:nodes.map(n=>({id:n.id,x:n.x,y:n.y})), edges:edges.map(e=>({u:e.u,v:e.v,w:e.w}))}); }

function onSvgClick(e){
  const rect = svg.getBoundingClientRect();
  const x = e.clientX - rect.left; const y = e.clientY - rect.top;
  if(mode==='addNode'){
    addNode(x,y);
    mode=null; svg.style.cursor='default';
  } else if(mode==='addEdge'){
    // select nearest node
    const nearest = findNearestNode(x,y);
    if(!nearest) return;
    if(!edgeFrom) { edgeFrom = nearest; highlightNode(nearest.id); }
    else {
      // create a pending edge object and show modal instead of prompt
      pendingEdge = {u:edgeFrom.id, v:nearest.id};
      // hide preview line and open modal
      if(previewLine){ previewLine.remove(); previewLine=null; }
      openEdgeModal(pendingEdge);
    }
  }
}

function addNode(x,y, idOverride){
  const id = typeof idOverride==='number' ? idOverride : nodeId++;
  if(typeof idOverride==='number') nodeId = Math.max(nodeId, id+1);
  const g = document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('data-id', id);
  const c = document.createElementNS('http://www.w3.org/2000/svg','circle');
  c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 18); c.setAttribute('fill', '#123'); c.setAttribute('class','gnode');
  const t = document.createElementNS('http://www.w3.org/2000/svg','text');
  t.setAttribute('x', x); t.setAttribute('y', y+5); t.setAttribute('text-anchor','middle'); t.setAttribute('fill','#fff'); t.textContent = id;
  g.appendChild(c); g.appendChild(t);
  svg.appendChild(g);
  nodes.push({id, x, y, g});
  // add pointerdown on circle to begin drag
  const circ = g.querySelector('circle');
  circ.style.cursor = 'grab';
  circ.addEventListener('pointerdown', (ev)=>{ ev.stopPropagation(); dragging = id; circ.setPointerCapture(ev.pointerId); });
  refreshNodeSelectors();
}

function addEdge(u,v,w){
  const nu = nodes.find(n=>n.id===u), nv = nodes.find(n=>n.id===v);
  if(!nu||!nv) return;
  // compute shortened endpoints so the line stops at the circle boundary (r = 18)
  const r = 18;
  const dx = nv.x - nu.x; const dy = nv.y - nu.y; const dist = Math.hypot(dx,dy) || 1;
  const ux = dx / dist, uy = dy / dist;
  const x1 = nu.x + ux * r; const y1 = nu.y + uy * r;
  const x2 = nv.x - ux * r; const y2 = nv.y - uy * r;
  const line = document.createElementNS('http://www.w3.org/2000/svg','line');
  line.setAttribute('x1', x1); line.setAttribute('y1', y1); line.setAttribute('x2', x2); line.setAttribute('y2', y2); line.setAttribute('stroke', '#4fa'); line.setAttribute('stroke-width','2');
  line.setAttribute('data-u', nu.id); line.setAttribute('data-v', nv.id);
  // if directed toggle is on, attach marker-end
  try{ const directed = document.getElementById('directedToggle')?.checked; if(directed){ line.setAttribute('marker-end','url(#arrowhead)'); } }catch(e){}
  svg.insertBefore(line, svg.firstChild);
  const midx = (x1 + x2)/2, midy = (y1 + y2)/2;
  const tw = document.createElementNS('http://www.w3.org/2000/svg','text'); tw.setAttribute('x', midx); tw.setAttribute('y', midy-6); tw.setAttribute('fill','#bfe'); tw.setAttribute('text-anchor','middle'); tw.textContent = w;
  svg.appendChild(tw);
  edges.push({u,v,w,line,tw});
  // double-click to edit weight
  line.addEventListener('dblclick', ()=>{ openEdgeModal(line); });

  // small connect animation: briefly pulse the nodes and line
  line.setAttribute('stroke-opacity','0');
  setTimeout(()=>{ line.setAttribute('stroke-opacity','1'); line.style.transition='stroke-opacity 240ms ease'; },10);
  const gu = nodes.find(n=>n.id===u), gv = nodes.find(n=>n.id===v);
  if(gu) gu.g.querySelector('circle').classList.add('highlight'), setTimeout(()=>gu.g.querySelector('circle').classList.remove('highlight'),400);
  if(gv) gv.g.querySelector('circle').classList.add('highlight'), setTimeout(()=>gv.g.querySelector('circle').classList.remove('highlight'),400);
}

function refreshNodeSelectors(){ try{ const start = document.getElementById('startNode'); const target = document.getElementById('targetNode'); if(!start||!target) return; start.innerHTML='<option value="">—</option>'; target.innerHTML='<option value="">—</option>'; for(const n of nodes){ const o1=document.createElement('option'); o1.value=n.id; o1.textContent=n.id; start.appendChild(o1); const o2=document.createElement('option'); o2.value=n.id; o2.textContent=n.id; target.appendChild(o2); } }catch(e){} }

function openEdgeModal(lineOrPending){ const modal = document.getElementById('edgeModal'); modal.setAttribute('aria-hidden','false'); const inp = document.getElementById('edgeWeightInput'); if(lineOrPending instanceof SVGElement){ const obj = edges.find(e=>e.line===lineOrPending); inp.value = obj?obj.w:1; pendingEdge = lineOrPending; } else if(lineOrPending && lineOrPending.u){ // pending add
  inp.value = 1; pendingEdge = {u:lineOrPending.u, v:lineOrPending.v, addMode:true};
  // position modal near the midpoint of edge if possible (UI nicety)
  try{ const rect = svg.getBoundingClientRect(); const mu = nodes.find(n=>n.id===pendingEdge.u), mv = nodes.find(n=>n.id===pendingEdge.v); if(mu && mv){ const mx = (mu.x+mv.x)/2, my=(mu.y+mv.y)/2; const modalRect = document.getElementById('edgeModal').querySelector('.modal-content').getBoundingClientRect(); const left = rect.left + mx - modalRect.width/2; const top = rect.top + my - modalRect.height - 10; const modal = document.getElementById('edgeModal'); modal.style.left = `${left}px`; modal.style.top = `${top}px`; modal.style.position='absolute'; } }catch(e){}
 }
}

function openEdgeModalFor(line){ openEdgeModal(line); }

function finishEdgeModal(){ const modal = document.getElementById('edgeModal'); const inp = document.getElementById('edgeWeightInput'); const w = Number(inp.value||1);
  if(pendingEdge){ if(pendingEdge.addMode){ addEdge(pendingEdge.u,pendingEdge.v,w); unhighlightNode(pendingEdge.u); pendingEdge=null; } else { const obj = edges.find(e=>e.line===pendingEdge); if(obj){ obj.w = w; obj.tw.textContent = w; } pendingEdge=null; } }
  modal.setAttribute('aria-hidden','true'); mode=null; svg.style.cursor='default'; }

function cancelEdgeModal(){ const modal = document.getElementById('edgeModal'); pendingEdge=null; modal.setAttribute('aria-hidden','true'); unhighlightNode(edgeFrom?.id); edgeFrom=null; mode=null; svg.style.cursor='default'; }

// handle pointermove globally to move dragged node
window.addEventListener('pointermove', (ev)=>{
  if(dragging===null) return; const rect = svg.getBoundingClientRect(); const x = ev.clientX - rect.left; const y = ev.clientY - rect.top; const n = nodes.find(p=>p.id===dragging); if(!n) return; n.x = x; n.y = y; const circ = n.g.querySelector('circle'); const txt = n.g.querySelector('text'); circ.setAttribute('cx', x); circ.setAttribute('cy', y); txt.setAttribute('x', x); txt.setAttribute('y', y+5);
  // update edges
  edges.forEach(e=>{ if(e.u===n.id || e.v===n.id){ const nu = nodes.find(p=>p.id===e.u), nv = nodes.find(p=>p.id===e.v); if(nu && nv){ e.line.setAttribute('x1', nu.x); e.line.setAttribute('y1', nu.y); e.line.setAttribute('x2', nv.x); e.line.setAttribute('y2', nv.y); e.tw.setAttribute('x', (nu.x+nv.x)/2); e.tw.setAttribute('y', (nu.y+nv.y)/2 - 6); } } });
});

function findNearestNode(x,y){
  let best=null, bd=Infinity;
  for(const n of nodes){ const d = Math.hypot(n.x-x,n.y-y); if(d<bd && d<40){ bd=d; best=n } }
  return best;
}

function highlightNode(id){ const n = nodes.find(x=>x.id===id); if(n) n.g.querySelector('circle').setAttribute('stroke','#f59'); }
function unhighlightNode(id){ const n = nodes.find(x=>x.id===id); if(n) n.g.querySelector('circle').removeAttribute('stroke'); }

function clearGraph(){ nodes.slice().forEach(n=>n.g.remove()); edges.slice().forEach(e=>{ e.line.remove(); e.tw.remove() }); nodes.length=0; edges.length=0; nodeId=1 }

export function getGraph(){
  // convert to adjacency list
  const g = {};
  for(const n of nodes) g[n.id]=[];
  const directed = document.getElementById('directedToggle')?.checked;
  for(const e of edges){
    g[e.u].push({to:e.v,w:e.w});
    if(!directed) g[e.v].push({to:e.u,w:e.w});
  }
  // include positions
  const pos = {}; for(const n of nodes) pos[n.id]={x:n.x,y:n.y};
  return {g, pos};
}
