export function tohDemo(n){
  const steps = [];
  function move(k, from, to, aux){
    if(k===0) return;
    move(k-1, from, aux, to);
    steps.push({type:'visit', i:0, msg:`Move disk ${k} from ${from} to ${to}`});
    move(k-1, aux, to, from);
  }
  move(n,'A','C','B');
  return steps;
}
