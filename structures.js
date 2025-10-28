export function stackDemo(){
  const steps = [];
  const stack = [];
  steps.push({type:'visit', i:0, msg:'Push 10'}); stack.push(10);
  steps.push({type:'visit', i:1, msg:'Push 20'}); stack.push(20);
  steps.push({type:'visit', i:2, msg:'Push 30'}); stack.push(30);
  steps.push({type:'visit', i:2, msg:'Pop 30'}); stack.pop();
  return steps;
}

export function queueDemo(){
  const steps = [];
  const q = [];
  steps.push({type:'visit', i:0, msg:'Enqueue 1'}); q.push(1);
  steps.push({type:'visit', i:1, msg:'Enqueue 2'}); q.push(2);
  steps.push({type:'visit', i:0, msg:'Dequeue 1'}); q.shift();
  return steps;
}

export function linkedListDemo(){
  const steps = [];
  steps.push({type:'visit', i:0, msg:'Insert head 5'});
  steps.push({type:'visit', i:1, msg:'Insert after head 12'});
  steps.push({type:'visit', i:2, msg:'Delete node with value 5'});
  return steps;
}

export function hashtableDemo(){
  const steps = [];
  steps.push({type:'visit', i:0, msg:'Insert key "foo" => 42'});
  steps.push({type:'visit', i:1, msg:'Insert key "bar" => 7'});
  steps.push({type:'visit', i:2, msg:'Lookup "foo"'});
  return steps;
}
