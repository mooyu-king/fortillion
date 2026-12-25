const exercise=document.querySelector('#practice')
for(const b of exercise.querySelectorAll('button')){
 b.addEventListener('click',()=>{
  for(const choice of exercise.querySelectorAll('button'))choice.setAttribute('aria-pressed',String(choice===b))
  exercise.querySelector('output').textContent=b.dataset.result
 })
}
