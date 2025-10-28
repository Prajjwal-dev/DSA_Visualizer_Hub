export function bubbleSortSteps(arr){
  const steps = [];
  const n = arr.length;
  for(let i=0;i<n;i++){
    for(let j=0;j<n-1-i;j++){
      steps.push({type:'compare', i:j, j:j+1});
      if(arr[j]>arr[j+1]){
        [arr[j], arr[j+1]] = [arr[j+1], arr[j]];
        steps.push({type:'swap', i:j, j:j+1});
      }
    }
  }
  return steps;
}

export function mergeSortSteps(arr){
  const steps = [];
  function mergeSort(a,l,r){
    if(r-l<=0) return [a[l]];
    const m = Math.floor((l+r)/2);
    const left = mergeSort(a,l,m);
    const right = mergeSort(a,m+1,r);
    const merged = [];
    let i=0,j=0;
    while(i<left.length || j<right.length){
      if(j>=right.length || (i<left.length && left[i]<=right[j])){
        merged.push(left[i++]);
      } else merged.push(right[j++]);
    }
    // emit sets for simplicity
    for(let k=0;k<merged.length;k++){
      steps.push({type:'set', i:l+k, value:merged[k], max:Math.max(...arr), msg:`Set index ${l+k} to ${merged[k]}`});
    }
    return merged;
  }
  mergeSort(arr,0,arr.length-1);
  return steps;
}

export function quickSortSteps(arr){
  const steps = [];
  function quick(l,r){
    if(l>=r) return;
    const pivot = arr[r];
    let i=l;
    for(let j=l;j<r;j++){
      steps.push({type:'compare', i:j, j:r});
      if(arr[j]<pivot){ [arr[i],arr[j]]=[arr[j],arr[i]]; steps.push({type:'swap', i:i, j:j}); i++; }
    }
    [arr[i],arr[r]]=[arr[r],arr[i]]; steps.push({type:'swap', i:i, j:r});
    quick(l,i-1); quick(i+1,r);
  }
  quick(0,arr.length-1);
  return steps;
}

export function selectionSortSteps(arr){
  const steps = [];
  for(let i=0;i<arr.length;i++){
    let min=i;
    for(let j=i+1;j<arr.length;j++){
      steps.push({type:'compare', i:min, j:j});
      if(arr[j]<arr[min]) min=j;
    }
    if(min!==i){ [arr[i],arr[min]]=[arr[min],arr[i]]; steps.push({type:'swap', i:i, j:min}); }
  }
  return steps;
}

export function insertionSortSteps(arr){
  const steps = [];
  for(let i=1;i<arr.length;i++){
    let key = arr[i]; let j=i-1;
    while(j>=0 && arr[j]>key){ steps.push({type:'compare', i:j, j:i}); arr[j+1]=arr[j]; steps.push({type:'set', i:j+1, value:arr[j+1], max:Math.max(...arr), msg:`Move index ${j} to ${j+1}`}); j--; }
    arr[j+1]=key; steps.push({type:'set', i:j+1, value:key, max:Math.max(...arr), msg:`Insert key at ${j+1}`});
  }
  return steps;
}

export function heapSortSteps(arr){
  const steps = [];
  function heapify(n,i){
    let largest=i; const l=2*i+1; const r=2*i+2;
    if(l<n){ steps.push({type:'compare', i:l, j:largest}); if(arr[l]>arr[largest]) largest=l; }
    if(r<n){ steps.push({type:'compare', i:r, j:largest}); if(arr[r]>arr[largest]) largest=r; }
    if(largest!==i){ [arr[i],arr[largest]]=[arr[largest],arr[i]]; steps.push({type:'swap', i:i, j:largest}); heapify(n,largest); }
  }
  const n=arr.length;
  for(let i=Math.floor(n/2)-1;i>=0;i--) heapify(n,i);
  for(let i=n-1;i>0;i--){ [arr[0],arr[i]]=[arr[i],arr[0]]; steps.push({type:'swap', i:0, j:i}); heapify(i,0); }
  return steps;
}
