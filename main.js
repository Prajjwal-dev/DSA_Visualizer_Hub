import { bubbleSortSteps, mergeSortSteps, quickSortSteps, selectionSortSteps, insertionSortSteps, heapSortSteps } from './sorting.js';
import { linearSearchSteps, binarySearchSteps } from './searching.js';
import { stackDemo, queueDemo, linkedListDemo, hashtableDemo } from './structures.js';
import { tohDemo } from './toh.js';
import { treeTraversals } from './trees.js';
import { graphDemos } from './graphs.js';
import { initGraphBuilder, getGraph, exportGraph, saveGraph, loadGraph } from './graphBuilder.js';
import { compressToBase64, decompressFromBase64 } from './lz-string.js';
import { primMST } from './mst.js';
import { huffmanDemo } from './huffman.js';

const canvas = document.getElementById('canvas');
const log = document.getElementById('log');
const sizeRange = document.getElementById('sizeRange');
const speedRange = document.getElementById('speedRange');
const btnGenerate = document.getElementById('btnGenerate');
const btnPlay = document.getElementById('btnPlay');
const btnPause = document.getElementById('btnPause');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const btnReset = document.getElementById('btnReset');
const algoSelect = document.getElementById('algoSelect');
const fpsRange = document.getElementById('fpsRange');
const fpsValue = document.getElementById('fpsValue');
const svgArea = document.getElementById('svgArea');
const canvasEl = document.getElementById('canvas');

// info panel
const infoPanel = document.createElement('div');
infoPanel.className = 'info-panel';
infoPanel.innerHTML = `<div class="panel-title">Algorithm Info</div><div id="algoInfo">Select an algorithm</div><div id="stepCount">Steps: 0</div><div id="currentStep">Current: 0</div>`;
document.querySelector('.visual-area').appendChild(infoPanel);

// guide panel (usage hints)
const guidePanel = document.createElement('div');
guidePanel.className = 'guide-panel';
guidePanel.innerHTML = `<h4>Guide</h4><div id="guideText"><p>Select an algorithm to see usage tips.</p></div>`;
document.querySelector('.visual-area').appendChild(guidePanel);

// audio context for tick
let audioCtx = null;
function tick(){
  try{
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
    o.frequency.value = 880; o.type='sine'; g.gain.value = 0.02;
    o.connect(g); g.connect(audioCtx.destination); o.start(); setTimeout(()=>{o.stop()},60);
  }catch(e){/* ignore on older browsers */}
}

let arr = [];
let steps = [];
let playing = false;
let stepIndex = 0;
let timer = null;

function randArray(n){
  const a = [];
  for(let i=0;i<n;i++) a.push(Math.floor(Math.random()*500)+5);
  return a;
}

function renderArray(a){
  canvas.innerHTML = '';
  const max = Math.max(...a);
  a.forEach((v,i)=>{
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = (v / max * 100) + '%';
    bar.dataset.index = i;
    bar.dataset.value = v;
    canvas.appendChild(bar);
  });
}

function logStep(text){
  log.textContent = text;
}

function applyStep(s){
  // step shape: {type:'compare'|'swap'|'set'|'visit', i, j, values}
  const bars = canvas.children;
  Array.from(bars).forEach(b=>{b.classList.remove('compare','swap','visited')});
  if(!s) return;
  if(s.type==='compare'){
    bars[s.i]?.classList.add('compare');
    bars[s.j]?.classList.add('compare');
    logStep(`Compare index ${s.i} and ${s.j}`);
  } else if(s.type==='swap'){
    // swap heights
    const bi = bars[s.i], bj = bars[s.j];
    if(bi && bj){
      const hi = bi.style.height, hj = bj.style.height;
      bi.style.height = hj; bj.style.height = hi;
      bi.classList.add('swap'); bj.classList.add('swap');
    }
    logStep(`Swap index ${s.i} and ${s.j}`);
  } else if(s.type==='set'){
    const b = bars[s.i];
    if(b){ b.style.height = (s.value/s.max*100)+'%'; b.classList.add('visited') }
    logStep(s.msg || 'Set value');
  } else if(s.type==='visit'){
    bars[s.i]?.classList.add('visited');
    logStep(s.msg || `Visit ${s.i}`);
  }
  // play small sound for comparisons/swaps/visits
  if(s && (s.type==='compare' || s.type==='swap' || s.type==='visit' || s.type==='set')) tick();

  // animate graph if this step pertains to graph
  if(typeof animateGraphStep==='function') animateGraphStep(s);

    // animate tree traversal if visiting tree nodes
    if(s && s.type==='visit' && ['preorder','inorder','postorder'].includes(algoSelect.value)){
      try{ highlightTreeNode(s.i); }catch(e){}
    }

  // update current step indicator
  const cur = document.getElementById('currentStep');
  if(cur) cur.textContent = `Current: ${Math.max(0, Math.min(stepIndex, steps.length))}`;
}

function prepareStepsForAlgo(name){
  const speed = Number(speedRange.value);
  steps = [];
  if(name==='bubble') steps = bubbleSortSteps([...arr]);
  else if(name==='merge') steps = mergeSortSteps([...arr]);
  else if(name==='quick') steps = quickSortSteps([...arr]);
  else if(name==='selection') steps = selectionSortSteps([...arr]);
  else if(name==='insertion') steps = insertionSortSteps([...arr]);
  else if(name==='heap') steps = heapSortSteps([...arr]);
  else if(name==='linear') steps = linearSearchSteps([...arr], Math.max(...arr));
  else if(name==='binary') steps = binarySearchSteps([...arr].sort((a,b)=>a-b), Math.max(...arr));
  else if(name==='stack') steps = stackDemo();
  else if(name==='queue') steps = queueDemo();
  else if(name==='linkedlist') steps = linkedListDemo();
  else if(name==='hashtable') steps = hashtableDemo();
  else if(name==='toh') steps = tohDemo(3);
  else if(name==='preorder'||name==='inorder'||name==='postorder') steps = treeTraversals(name);
  else if(name==='bfs'||name==='dfs'||name==='dijkstra'||name==='astar'){
    const graph = getGraph();
    // if start/target provided, pass them via graph param
    const start = Number(document.getElementById('startNode')?.value || Object.keys(graph.g)[0]);
    const target = Number(document.getElementById('targetNode')?.value || null);
    if(start) graph.start = start; if(target) graph.target = target;
    // graphDemos may return an array of steps or {steps:[], result:...}
    const out = graphDemos(name, graph);
    if(Array.isArray(out)) steps = out;
    else if(out && Array.isArray(out.steps)){
      steps = out.steps;
      if(out.result) {
        try{ showResultModal('Result', `<pre>${JSON.stringify(out.result,null,2)}</pre>`); }catch(e){}
      }
    }
  }
  // if user selected a tree traversal, render a demo tree in the SVG and show SVG area
  if(['preorder','inorder','postorder'].includes(name)){
    renderDemoTree();
    updateVisiblePanel(name);
  }
  else if(name==='mst') steps = primMST();
  else if(name==='huffman') steps = huffmanDemo();
  stepIndex = 0;
  // update info panel
  const info = document.getElementById('algoInfo');
  info.innerHTML = `<strong>${algoSelect.options[algoSelect.selectedIndex].text}</strong>
  <div>Time: ${algoMeta(name).time || '—'}</div>
  <div>Space: ${algoMeta(name).space || '—'}</div>
  <div id="stepCount">Steps: ${steps.length}</div>`;
}

// result modal helper
function showResultModal(title, html){
  const modal = document.getElementById('resultModal'); if(!modal) return; modal.setAttribute('aria-hidden','false'); const t = document.getElementById('resultTitle'); const b = document.getElementById('resultBody'); if(t) t.textContent = title; if(b) b.innerHTML = html; const close = document.getElementById('resultClose'); if(close) close.onclick = ()=>{ modal.setAttribute('aria-hidden','true'); };
}

function algoMeta(name){
  const map = {
    bubble:{time:'O(n²)',space:'O(1)'}, merge:{time:'O(n log n)',space:'O(n)'}, quick:{time:'O(n log n)',space:'O(log n)'},
    selection:{time:'O(n²)',space:'O(1)'}, insertion:{time:'O(n²)',space:'O(1)'}, heap:{time:'O(n log n)',space:'O(1)'},
    linear:{time:'O(n)',space:'O(1)'}, binary:{time:'O(log n)',space:'O(1)'}
  };
  return map[name]||{};
}

function play(){
  if(playing) return;
  playing = true;
  // fpsRange is user-facing cap (1..60). We'll convert to ms per frame.
  const fpsCap = Number(fpsRange?.value || 30);
  const msPerFrame = 1000 / Math.max(1, fpsCap);
  // speedRange still controls step delay inversely (lower => faster). We'll combine both by taking the max.
  const speedDelay = Math.max(1, Number(speedRange.value));
  const fpsLimit = Math.max(msPerFrame, 1000 / Math.max(1, 1000 / speedDelay));
  let last = performance.now();
  function frame(now){
    if(!playing) return;
    const elapsed = now - last;
    if(elapsed >= fpsLimit){
      last = now;
      if(stepIndex>=steps.length){ playing=false; return }
      applyStep(steps[stepIndex]); stepIndex++;
      const sc = document.getElementById('stepCount'); if(sc) sc.textContent = `Steps: ${steps.length}`;
      const cur = document.getElementById('currentStep'); if(cur) cur.textContent = `Current: ${stepIndex}`;
      // if we've reached the end, show a small summary result for sorts/searches
      if(stepIndex>=steps.length){
        // build a small summary depending on algorithm
        const name = algoSelect.value;
        try{
          if(['bubble','merge','quick','selection','insertion','heap'].includes(name)){
            const arrValues = Array.from(canvasEl.children).map(b=>b.dataset.value);
            showResultModal('Sorted result', `<div>Algorithm: ${algoSelect.options[algoSelect.selectedIndex].text}</div><div>Final array: <pre>[${arrValues.join(', ')}]</pre></div><div>Time: ${algoMeta(name).time||'—'}</div><div>Space: ${algoMeta(name).space||'—'}</div>`);
          } else if(['linear','binary'].includes(name)){
            showResultModal('Search result', `<div>${algoSelect.options[algoSelect.selectedIndex].text} finished.</div>`);
          }
        }catch(e){}
      }
    }
    timer = requestAnimationFrame(frame);
  }
  timer = requestAnimationFrame(frame);
}

function pause(){ if(timer) { cancelAnimationFrame(timer); timer=null } playing=false }

function reset(){ pause(); stepIndex=0; steps=[]; renderArray(arr); clearGraphHighlights(); logStep('Reset'); }
// clear graph highlights
function clearGraphHighlights(){ try{ const svg=document.getElementById('graphSvg'); svg.querySelectorAll('circle').forEach(c=>c.setAttribute('fill','#123')); svg.querySelectorAll('line').forEach(l=>l.setAttribute('stroke','#0ea5a4')); }catch(e){} }

// Save graph to localStorage
document.getElementById('btnSaveGraph')?.addEventListener('click', ()=>{ try{ saveGraph('default'); alert('Graph saved to localStorage (dsh_default)'); }catch(e){alert('Save failed')} });

// Export/share graph via URL (base64)
document.getElementById('btnExportGraph')?.addEventListener('click', ()=>{
  try{
    const payload = exportGraph();
    const encoded = compressToBase64(payload);
    const u = new URL(location.href);
    u.searchParams.set('g', encoded);
    navigator.clipboard.writeText(u.toString()).then(()=>alert('Share URL copied to clipboard'));
  }catch(e){alert('Export failed')}
});

// Load graph from localStorage
document.getElementById('btnLoadGraph')?.addEventListener('click', ()=>{
  try{
    const raw = localStorage.getItem('dsh_default'); if(!raw) return alert('No saved graph');
    loadGraph(raw); alert('Graph loaded');
  }catch(e){alert('Load failed')}
});

// load graph from URL param 'g' if present
try{
  const params = new URLSearchParams(location.search); const g = params.get('g'); if(g){ const decoded = decompressFromBase64(g); if(decoded) loadGraph(decoded); }
}catch(e){}

btnGenerate.addEventListener('click', ()=>{
  arr = randArray(Number(sizeRange.value));
  renderArray(arr);
  logStep('Generated new array');
});

btnPlay.addEventListener('click', ()=>{
  prepareStepsForAlgo(algoSelect.value);
  play();
});
btnPause.addEventListener('click', pause);
btnPrev.addEventListener('click', ()=>{ pause(); if(stepIndex>0) stepIndex--; applyStep(steps[stepIndex]); });
btnNext.addEventListener('click', ()=>{ pause(); if(stepIndex<steps.length-1) stepIndex++; applyStep(steps[stepIndex]); });
btnReset.addEventListener('click', reset);

// update fps display and ensure value persists in UI
if(fpsRange){ fpsValue.textContent = fpsRange.value; fpsRange.addEventListener('input', ()=>{ fpsValue.textContent = fpsRange.value; }); }

// algorithm-specific guide/help texts
const guides = {
  default: `<p>Choose an algorithm. For graph/tree visualizers, build or load a graph first using the Graph tab controls (Add Node, Add Edge, Save/Load).</p><p>Use Start/Target selectors before running BFS/DFS/Dijkstra/A*.</p>` ,
  graphs: `<p>Graph workflow: 1) Click 'Add Node' then click canvas to place nodes. 2) Click 'Add Edge' and drag between nodes, then set weight in the modal. 3) Select Start and Target.</p><p>Tip: drag nodes to rearrange for clearer visuals. Save to local storage or export a share URL.</p>` ,
  trees: `<p>Tree workflow: use the Trees tab to pick traversal (pre/in/post). To visualize BST operations later, use the input form (coming soon).</p>` ,
  sorting: `<p>Sorting: change array size, click Generate, then Play. Speed slider adjusts delay; FPS cap limits frame rate for smoother performance.</p>`
};

function updateGuideForAlgo(name){
  const g = document.getElementById('guideText');
  if(!g) return;
  if(['bfs','dfs','dijkstra','astar'].includes(name)) g.innerHTML = guides.graphs;
  else if(['preorder','inorder','postorder'].includes(name)) g.innerHTML = guides.trees;
  else if(['bubble','merge','quick','selection','insertion','heap'].includes(name)) g.innerHTML = guides.sorting;
  else g.innerHTML = guides.default;
}

// update guide when algorithm changes
algoSelect.addEventListener('change', (e)=>{ updateGuideForAlgo(e.target.value); });
// also set on load
updateGuideForAlgo(algoSelect.value);

// show/hide visualization panels based on algorithm selection
function updateVisiblePanel(name){
  // default: show array canvas for sorting/searching/structures/toh
  if(['bubble','merge','quick','selection','insertion','heap','linear','binary','stack','queue','linkedlist','hashtable','toh'].includes(name)){
    canvasEl.style.display='flex'; svgArea.style.display='none';
  } else if(['bfs','dfs','dijkstra','astar','mst'].includes(name)){
    canvasEl.style.display='none'; svgArea.style.display='block';
  } else if(['preorder','inorder','postorder','huffman'].includes(name)){
    canvasEl.style.display='none'; svgArea.style.display='block';
  } else {
    // fallback show both
    canvasEl.style.display='flex'; svgArea.style.display='block';
  }
}

// apply initial visibility
updateVisiblePanel(algoSelect.value);
// change wrapper background to reflect section
const algoWrapper = document.getElementById('algoWrapper');
function updateAlgoWrapperClass(name){
  if(!algoWrapper) return;
  algoWrapper.classList.remove('select-sorting','select-graphs','select-trees');
  if(['bubble','merge','quick','selection','insertion','heap','linear','binary'].includes(name)) algoWrapper.classList.add('select-sorting');
  else if(['bfs','dfs','dijkstra','astar','mst'].includes(name)) algoWrapper.classList.add('select-graphs');
  else if(['preorder','inorder','postorder'].includes(name)) algoWrapper.classList.add('select-trees');
}
updateAlgoWrapperClass(algoSelect.value);
algoSelect.addEventListener('change', (e)=>{ updateVisiblePanel(e.target.value); updateGuideForAlgo(e.target.value); updateAlgoWrapperClass(e.target.value); });

// When selecting an array-based algorithm ensure the array visualization is visible and rendered
algoSelect.addEventListener('change', (e)=>{
  const name = e.target.value;
  if(['bubble','merge','quick','selection','insertion','heap','linear','binary','stack','queue','linkedlist','hashtable','toh'].includes(name)){
    // ensure there's an array to visualize
    if(!arr || arr.length===0) { arr = randArray(Number(sizeRange.value)); renderArray(arr); }
    updateVisiblePanel(name);
  }
});

// dropdown open/close visual cue: add 'open' class to wrapper when select focused
if(algoSelect){ algoSelect.addEventListener('focus', ()=>{ if(algoWrapper) algoWrapper.classList.add('open'); }); algoSelect.addEventListener('blur', ()=>{ if(algoWrapper) algoWrapper.classList.remove('open'); }); }

// update guide for graphs to mention directed toggle
const oldGraphGuide = guides.graphs;
guides.graphs = oldGraphGuide + `<p>Toggle <strong>Directed</strong> to make the graph directed (arrowheads will appear). Algorithms will respect directed edges.</p>`;

// initial
arr = randArray(Number(sizeRange.value));
renderArray(arr);
logStep('Ready');

// initialize graph builder
initGraphBuilder();

// static title/logo — use the supplied project image and remove upload UI
const titleImg = document.getElementById('titleImg');
if(titleImg){
  titleImg.src = 'OIP (1).png';
  titleImg.style.display = 'block';
}

// simple tree rendering in SVG area for traversals
function renderDemoTree(){
  const svg = document.getElementById('graphSvg');
  // clear any existing tree nodes (keep graph builder nodes too simple use separate group)
  let tg = svg.querySelector('#treeGroup'); if(tg) tg.remove();
  tg = document.createElementNS('http://www.w3.org/2000/svg','g'); tg.setAttribute('id','treeGroup');
  // create nodes with positions for simple binary tree
  const positions = {1:{x:250,y:40},2:{x:150,y:140},3:{x:350,y:140},4:{x:100,y:240},5:{x:200,y:240}};
  for(const id of Object.keys(positions)){
    const p = positions[id];
    const g = document.createElementNS('http://www.w3.org/2000/svg','g'); g.setAttribute('data-tree-id', id);
    const c = document.createElementNS('http://www.w3.org/2000/svg','circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 18); c.setAttribute('fill','#123'); c.setAttribute('class','gnode');
    const t = document.createElementNS('http://www.w3.org/2000/svg','text'); t.setAttribute('x', p.x); t.setAttribute('y', p.y+5); t.setAttribute('text-anchor','middle'); t.setAttribute('fill','#fff'); t.textContent=id;
    g.appendChild(c); g.appendChild(t); tg.appendChild(g);
  }
  // add connecting lines
  function link(a,b){ const p1=positions[a], p2=positions[b]; const l = document.createElementNS('http://www.w3.org/2000/svg','line'); l.setAttribute('x1',p1.x); l.setAttribute('y1',p1.y+18); l.setAttribute('x2',p2.x); l.setAttribute('y2',p2.y-18); l.setAttribute('stroke','#0ea5a4'); l.setAttribute('stroke-width','2'); tg.appendChild(l); }
  link(1,2); link(1,3); link(2,4); link(2,5);
  svg.appendChild(tg);
}

// highlight a tree node by id (used by tree traversal steps)
function highlightTreeNode(id){ try{ const svg = document.getElementById('graphSvg'); svg.querySelectorAll('#treeGroup circle').forEach(c=>c.setAttribute('fill','#123')); const n = svg.querySelector(`#treeGroup g[data-tree-id='${id}'] circle`); if(n) n.setAttribute('fill','#60a5fa'); }catch(e){} }


function animateGraphStep(s){
  // highlight node circle or edge text if pos exists
  try{
    const svg = document.getElementById('graphSvg');
    // clear previous highlights
    svg.querySelectorAll('circle').forEach(c=>c.setAttribute('fill','#123'));
    svg.querySelectorAll('line').forEach(l=>l.setAttribute('stroke','#4fa'));
    if(!s) return;
    if(s.type==='visit' && s.i){
      const n = svg.querySelector(`g[data-id='${s.i}'] circle`);
      if(n) n.setAttribute('fill','#60a5fa');
      // highlight incident edges
      svg.querySelectorAll(`line[data-u='${s.i}'], line[data-v='${s.i}']`).forEach(l=>l.setAttribute('stroke','#f97316'));
    }
  }catch(e){/* ignore */}
}
