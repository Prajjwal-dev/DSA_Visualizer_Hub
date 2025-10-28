export function treeTraversals(type){
  // simple static tree values and traversal
  const steps = [];
  const tree = { val:1, left:{val:2,left:{val:4},right:{val:5}}, right:{val:3}};
  function preorder(node){ if(!node) return; steps.push({type:'visit', i:node.val, msg:`Visit ${node.val}`}); preorder(node.left); preorder(node.right); }
  function inorder(node){ if(!node) return; inorder(node.left); steps.push({type:'visit', i:node.val, msg:`Visit ${node.val}`}); inorder(node.right); }
  function postorder(node){ if(!node) return; postorder(node.left); postorder(node.right); steps.push({type:'visit', i:node.val, msg:`Visit ${node.val}`}); }
  if(type==='preorder') preorder(tree);
  if(type==='inorder') inorder(tree);
  if(type==='postorder') postorder(tree);
  return steps;
}
