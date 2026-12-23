/* explain-shared.js — C9 R30a2 六线讲解页共享交互（STAMP 20261223C9R30a2）
 * 范式照 c8_s1/explain.html：tab 分节 + question-box 设问揭示 + steps 折叠。 */
(function(){
'use strict';
document.querySelectorAll('#tabs .tab-btn').forEach(function(btn){
  btn.addEventListener('click',function(){
    document.querySelectorAll('#tabs .tab-btn').forEach(function(b){b.classList.remove('active')});
    document.querySelectorAll('.tab-panel').forEach(function(p){p.classList.remove('active')});
    btn.classList.add('active');
    document.getElementById('panel-'+btn.dataset.tab).classList.add('active');
  });
});
document.querySelectorAll('.reveal-btn').forEach(function(btn){
  btn.addEventListener('click',function(){
    var box=btn.closest('.question-box');
    var open=box.classList.toggle('open');
    btn.textContent=open?'🙈 收起答案':'💡 点击揭晓答案';
  });
});
document.querySelectorAll('.steps .st-head').forEach(function(h){
  h.addEventListener('click',function(){h.parentElement.classList.toggle('open')});
});
})();
