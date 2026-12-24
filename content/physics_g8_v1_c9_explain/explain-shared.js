/* explain-shared.js — C9 R32 六线讲解页共享交互（STAMP 20261224C9R35）
 * 范式照 c8_s1/explain.html：tab 分节 + question-box 设问揭示 + steps 折叠。
 * R34：章节导航真可滚——容器 tabindex=0 + ←/→ 键 scrollBy(±160)；点击后 scrollIntoView 保当前按钮可见。 */
(function(){
'use strict';
document.querySelectorAll('#tabs .tab-btn').forEach(function(btn){
  btn.addEventListener('click',function(){
    document.querySelectorAll('#tabs .tab-btn').forEach(function(b){b.classList.remove('active')});
    document.querySelectorAll('.tab-panel').forEach(function(p){p.classList.remove('active')});
    btn.classList.add('active');
    document.getElementById('panel-'+btn.dataset.tab).classList.add('active');
    btn.scrollIntoView({inline:'nearest',block:'nearest',behavior:'smooth'});
  });
});
var tabsEl=document.getElementById('tabs');
if(tabsEl){
  tabsEl.setAttribute('tabindex','0');
  tabsEl.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'){tabsEl.scrollBy({left:-160,behavior:'smooth'});e.preventDefault();}
    else if(e.key==='ArrowRight'){tabsEl.scrollBy({left:160,behavior:'smooth'});e.preventDefault();}
  });
}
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
