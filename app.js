(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var PH=['اللهم صلِّ وسلِّم على نبينا محمد','صلى الله عليه وسلم','اللهم صلِّ على محمد وعلى آل محمد كما صليتَ على إبراهيم وعلى آل إبراهيم إنك حميد مجيد'];
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function load(){try{return Object.assign({on:false,times:['09:00','15:00','21:00'],goal:100,total:0,days:{},ph:0,last:{}},JSON.parse(localStorage.getItem('salat')||'{}'))}catch(e){return {on:false,times:['09:00','15:00','21:00'],goal:100,total:0,days:{},ph:0,last:{}}}}
var S=load();
function save(){localStorage.setItem('salat',JSON.stringify(S));pushCfg()}
function streak(){var n=0,d=new Date();if(!S.days[today()])d.setDate(d.getDate()-1);for(;;){var k=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);if(S.days[k]>0){n++;d.setDate(d.getDate()-1)}else break}return n}
function render(){
 var t=S.days[today()]||0;
 $('tap').textContent=t;$('stT').textContent=t;$('stA').textContent=S.total;$('stS').textContent=streak();
 $('phrase').textContent=PH[S.ph%PH.length];
 var p=Math.min(100,t/S.goal*100);$('gbar').style.width=p+'%';
 $('gtxt').textContent=t>=S.goal?'ما شاء الله، أتممت هدف اليوم':'الهدف: '+S.goal+' (باقي '+(S.goal-t)+')';
 $('on').checked=S.on;$('goal').value=S.goal;
 var h='';S.times.slice().sort().forEach(function(x){h+='<div class="row"><span style="font-size:20px;direction:ltr">'+x+'</span><button class="b g" data-d="'+x+'">حذف</button></div>'});
 $('times').innerHTML=h||'<p class="note">لا توجد أوقات</p>';
 cal();
}
function msg(t){$('msg').textContent=t}
$('tap').onclick=function(){var k=today();S.days[k]=(S.days[k]||0)+1;S.total++;if(navigator.vibrate)navigator.vibrate(15);save();render()};
$('chg').onclick=function(){S.ph=(S.ph+1)%PH.length;save();render()};
$('rst').onclick=function(){if(confirm('تصفير عدّاد اليوم؟')){S.total=Math.max(0,S.total-(S.days[today()]||0));S.days[today()]=0;save();render()}};
$('times').onclick=function(e){var d=e.target.dataset.d;if(d){S.times=S.times.filter(function(x){return x!==d});save();render()}};
$('addT').onclick=function(){var v=$('newT').value;if(v&&S.times.indexOf(v)<0){S.times.push(v);save();render()}};
$('goal').onchange=function(){S.goal=Math.max(1,parseInt(this.value)||100);save();render()};
$('on').onchange=function(){S.on=this.checked;if(S.on)ask();save();regPeriodic();msg(S.on?'تم التفعيل':'تم الإيقاف')};
function ask(cb){if(!('Notification' in window)){msg('هذا المتصفح لا يدعم الإشعارات');return}
 Notification.requestPermission().then(function(p){msg(p==='granted'?'الإشعارات مسموحة':'الإشعارات غير مسموحة. فعّلها من إعدادات الموقع/التطبيق');if(cb)cb(p)})}
$('perm').onclick=function(){ask()};
function notify(body){
 if(!('Notification' in window)||Notification.permission!=='granted'){msg('اسمح بالإشعارات أولًا');return}
 var o={body:body||'صلِّ على النبي ﷺ: اللهم صلِّ وسلِّم على نبينا محمد',icon:'icon-192.png',badge:'icon-192.png',tag:'salat',lang:'ar',dir:'rtl'};
 if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(function(r){r.showNotification('صلِّ على النبي ﷺ',o)});else new Notification('صلِّ على النبي ﷺ',o);
}
$('test').onclick=function(){if(Notification.permission==='granted')notify();else ask(function(p){if(p==='granted')notify()})};
// while-open scheduler + catch-up
function tick(){
 if(!S.on)return;var n=new Date(),k=today(),cur=('0'+n.getHours()).slice(-2)+':'+('0'+n.getMinutes()).slice(-2);
 S.times.forEach(function(t){var key=k+' '+t;if(t<=cur&&!S.last[key]){
   var late=(n.getHours()*60+n.getMinutes())-(+t.slice(0,2)*60+ +t.slice(3));
   S.last[key]=1;if(late<=60)notify();}});
 var keys=Object.keys(S.last);if(keys.length>40){keys.sort().slice(0,keys.length-40).forEach(function(x){delete S.last[x]})}
 localStorage.setItem('salat',JSON.stringify(S));
}
setInterval(tick,20000);document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});
function pushCfg(){if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.controller.postMessage({cfg:{on:S.on,times:S.times}})}
function regPeriodic(){
 if(!S.on||!navigator.serviceWorker)return;
 navigator.serviceWorker.ready.then(function(r){if(r.periodicSync)r.periodicSync.register('salat',{minInterval:3600000}).catch(function(){})});
}
function cal(){
 var t=(S.times.slice().sort()[0]||'09:00'),d=new Date(),y=d.getFullYear(),m=('0'+(d.getMonth()+1)).slice(-2),dd=('0'+d.getDate()).slice(-2);
 var st=y+m+dd+'T'+t.replace(':','')+'00',eh=new Date(y,d.getMonth(),d.getDate(),+t.slice(0,2),+t.slice(3)+5);
 var en=y+m+dd+'T'+('0'+eh.getHours()).slice(-2)+('0'+eh.getMinutes()).slice(-2)+'00';
 var tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'Africa/Cairo';
 $('cal').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('صلِّ على النبي ﷺ')+'&details='+encodeURIComponent('اللهم صلِّ وسلِّم على نبينا محمد')+'&dates='+st+'/'+en+'&ctz='+encodeURIComponent(tz)+'&recur='+encodeURIComponent('RRULE:FREQ=DAILY');
}
var dp;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;$('inst').style.display='block';$('iosn').style.display='none'});
$('inst').onclick=function(){if(dp){dp.prompt();dp=null;$('inst').style.display='none'}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(){pushCfg();regPeriodic()});
render();tick();
})();
