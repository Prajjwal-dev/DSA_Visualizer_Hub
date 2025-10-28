export function linearSearchSteps(arr, target){
  const steps = [];
  for(let i=0;i<arr.length;i++){
    steps.push({type:'visit', i, msg:`Check index ${i} = ${arr[i]}`});
    if(arr[i]===target){ steps.push({type:'visit', i, msg:'Found target'}); break }
  }
  return steps;
}

export function binarySearchSteps(arr, target){
  const steps = [];
  let l=0,r=arr.length-1;
  while(l<=r){
    const m = Math.floor((l+r)/2);
    steps.push({type:'compare', i:m, j:-1, msg:`Compare middle index ${m}`});
    if(arr[m]===target){ steps.push({type:'visit', i:m, msg:'Found'}); break }
    if(arr[m]<target) l = m+1; else r = m-1;
  }
  return steps;
}
