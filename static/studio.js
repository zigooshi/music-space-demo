(()=>{
const host=document.querySelector('.phone'), get=s=>host.querySelector(s)
const pictures=[10197722,10198020,10198031,10197738,10198036,10198040,10178412,10198015,10198024]
const src=i=>'assets/mood-covers/'+pictures[i]+'.png'
const templates=[
 {name:'落日黑胶机',pic:0,kind:0,desc:'把正在听的歌放上唱机，轻触唱片就能暂停。',by:'QQ音乐官方'},
 {name:'海浪专注钟',pic:1,kind:1,desc:'跟着海浪专注 25 分钟，时间到了就休息一下。',by:'QQ音乐官方'},
 {name:'心情抽歌机',pic:2,kind:2,desc:'选一种心情，抽一首适合现在听的歌。',by:'小鹿在听'},
 {name:'森林白噪音',pic:3,kind:1,desc:'伴着风吹树叶的声音，留一点时间给自己。',by:'阿树'}]
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const icon=(name)=>'<i aria-hidden="true" class="icon-'+name+'"></i>'
const svg=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+p+'"/></svg>'
const code=svg('m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16'), arrow=svg('m9 6 6 6-6 6')
const btn=(a,t,c='')=>'<button type="button" data-do="'+a+'" class="'+c+'">'+t+'</button>'
let items=[],active='',cur,mode,timer,tab=0,track=1,playing=false,seconds=1500
try{({items,active}=JSON.parse(localStorage.musicStudio))}catch{}
const save=()=>{try{localStorage.musicStudio=JSON.stringify({items,active});return true}catch{toast('本机存储不足，请清理草稿后重试');return false}}
const shell=document.createElement('section')
shell.className='studio popupStudio';shell.hidden=true;host.append(shell)

const gallery=(list,cls='')=>'<div class="gallery '+cls+'">'+list.map(t=>btn('view:'+ (t.id||templates.indexOf(t)), '<div class="cover" style="background-image:url('+src(t.pic)+')"><span>'+escape(t.by|| (t.public?'已发布':'仅自己可见'))+'</span>'+icon('展开-h5')+'</div><strong>'+escape(t.name)+'</strong>','tile')).join('')+'</div>'
function home(create=false){
 stream.replaceChildren();stream.style.paddingBottom='';replyStart=null;cs.scrollTop=0
 stream.style.paddingTop=replyTopInset()+'px'
 const root=document.createElement('div');root.className='studio';root.setAttribute('data-cd-added','音乐空间');root.dataset.cdScoped='aiq';stream.append(root)
 root.innerHTML='<h2>Hi Ross，想怎么听歌？</h2><p>试试音乐空间吧。你可以换个播放器，也可以告诉我一个想法，一起把它做出来。</p><div class="row heading"><b>精选空间</b>'+btn('explore','更多作品'+arrow,'more')+'</div>'+gallery(templates)+
 '<div class="row heading"><b>创建 Space</b>'+btn('mine','我的空间'+arrow,'more')+'</div><div class="paths">'+
 btn('chat','<em>'+icon('主对话')+'</em><div><b>对话创建</b><small>用一句话描述你的想法</small></div>'+arrow)+
 btn('upload','<em>'+code+'</em><div><b>上传 Coding 作品</b><small>导入已有的 HTML 作品</small></div>'+arrow)+'</div>'
 const app=items.find(i=>i.id===active)
 if(app)root.querySelector('.heading').insertAdjacentHTML('beforebegin',btn('view:'+active,'<img src="'+src(app.pic)+'"><b>'+escape(app.name)+'</b><small>使用中</small>'+arrow,'running'))
 if(create)go('chat')
}
window.studioHome=home
const examples=['做一个落日黑胶播放器，唱片跟着音乐转','做一个 25 分钟的海浪专注钟','根据我的心情随机抽一首歌']
const exampleCode=`<!doctype html><style>body{background:#202629;color:white;text-align:center;font:15px sans-serif;padding-top:60px}div{display:flex;align-items:center;justify-content:center;gap:5px;height:150px}i{background:#acd3ec;width:7px;border-radius:10px;animation:wave .7s infinite alternate}@keyframes wave{to{transform:scaleY(.18)}}button{border:0;border-radius:32px;padding:12px 28px}</style><h2>声波律动</h2><div></div><button onclick="let a=document.getAnimations();let p=a[0].playState=='running';a.forEach(x=>p?x.pause():x.play());this.textContent=p?'继续律动':'暂停律动'">暂停律动</button><script>for(let i=0;i<24;i++){let bar=document.createElement('i');bar.style.cssText='height:'+(30+Math.random()*106)+'px;animation-delay:-'+Math.random()+'s';document.querySelector('div').append(bar)}</script>`
let log=[],fileName='',error='',pub=false,gen,backStack=[],ctx,beat
function toast(msg){shell.querySelector('.note')?.remove();const n=document.createElement('div');n.className='note';n.textContent=msg;shell.append(n);setTimeout(()=>n.remove(),1900)}
function stop(){clearInterval(timer);clearInterval(beat);playing=false;ctx?.close().catch(()=>{});ctx=null}
function sound(){
 if(playing){stop();return}
 playing=true
 ctx=new AudioContext()
 let n=0
 function note(){
 let o=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime
 o.frequency.value=[196,246.94,293.66,369.99,293.66,440,369.99,246.94][n++%8]*(1+track/12)
 g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(.09,now+.04);g.gain.exponentialRampToValueAtTime(.001,now+1.4)
 o.connect(g).connect(ctx.destination);o.start();o.stop(now+1.45)
 }
 note();beat=setInterval(note,480)
 if(cur.kind===1)timer=setInterval(()=>{seconds--;get('.clock').textContent=clock();if(seconds<=0){stop();seconds=duration();draw();toast('专注结束，休息一下吧')}},1000)
}
function clock(){return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')}
const duration=()=>60*(cur.minutes||25)
function preview(){
 let k=cur.kind
 if(cur.html)return '<div class="screen"><iframe sandbox="allow-scripts" title="作品预览" referrerpolicy="no-referrer"></iframe></div>'
 return '<div class="screen" style="background-image:url('+src(cur.pic)+')">'+(k===1?'<div>专注时间</div><b class="clock">'+clock()+'</b>':k===2?'<h2>今天心情怎么样？</h2><div class="row">'+['开心','平静','低落'].map((s,i)=>btn('mood:'+i,s,'soft')).join('')+'</div>':btn('play','<img src="'+src(cur.pic)+'" alt="转动唱片">','disc'))+
 '<div><b>'+['晚风序曲','落日余晖','潮汐','林间漫步','星光','慢慢晴'][track]+'</b><br>空间音乐 · 试听</div><div class="row">'+btn('prev',svg('M6 5v14M19 5 9 12l10 7Z'))+btn('play',icon('播放单曲'),'ctrl')+btn('next',svg('M18 5v14M5 5l10 7-10 7Z'))+'</div></div>'
}
const primary=(a,t)=>btn(a,t,'cta'),soft=(a,t)=>btn(a,t,'soft')
const ask=()=>'<form class="ask"><input maxlength="140" aria-label="描述想法" placeholder="'+(cur?'告诉我还想改哪里':'描述你想要的音乐空间')+'"><button aria-label="发送">'+icon('发送')+document.querySelector('#send').innerHTML+'</button></form>'
function go(next,replace=false){if(!replace&&mode)backStack.push(mode);mode=next;draw()}
function close(){stop();clearTimeout(gen);mode='';backStack=[];shell.hidden=true;shell.innerHTML='';home()}
function back(){if(!backStack.length)return close();mode=backStack.pop();draw()}
function draw(){
 stop();clearTimeout(gen)
 shell.hidden=false
 let title='',body='',foot='',right=btn('close',icon('关闭-h5'))
 if(mode==='chat'){
 title='对话创建 Space'
 body='<h2>想给 QQ 音乐加点什么？</h2><p>告诉我想在什么时候听歌，喜欢什么样的画面，或者从下面选一个灵感。</p>'+examples.map((x,i)=>btn('example:'+i,x+arrow,'suggest')).join('')+log.map(([q,r])=>'<div class="bubble">'+escape(q)+'</div><p>'+escape(r)+'</p>').join('')
 if(cur)body+=btn('preview','<img class="thumb" src="'+src(cur.pic)+'"><div style="flex:1;text-align:left"><b>'+escape(cur.name)+'</b><small>点击预览作品</small></div>'+arrow,'running')+btn('adjust','调整名称和封面'+arrow,'suggest')
 foot=ask()
 }else if(mode==='upload'){
 title='上传 Coding 作品'
 body='<h2>导入你的互动作品</h2><p class="sub">选择一个独立的 HTML 文件，样式和脚本请写在文件内。文件仅在本机读取。</p><input type="file" hidden accept=".html,.htm" id="codeFile">'+btn('pick',code+'<b>'+escape(fileName||'选择 HTML 文件')+'</b><small>'+(fileName?'重新选择':'支持 .html、.htm，最大 1 MB')+'</small>','drop')+
 (error?'<p class="warn">'+escape(error)+'</p>':'')+(fileName&&!error?'<p>文件已读取，可在隔离窗口内预览。</p>':'<b>还没有文件？</b>'+btn('sample','<b>试用示例 · 声波律动</b><small>体验导入、预览和发布</small>','sample'))
 foot=fileName&&!error?primary('preview','预览作品'):primary('pick','选择文件')
 }else if(mode==='explore'||mode==='mine'){
 const mine=mode==='mine';title=mine?'我的空间':'空间广场'
 const list=mine?items:tab===1?templates.filter(t=>t.by==='QQ音乐官方'):tab===2?[...items.filter(i=>i.public),...templates.slice(2)]:[...templates,...items.filter(i=>i.public)]
 body=mine?'<h2>我的作品</h2>':'<div class="row">'+['全部','官方精选','乐迷创作'].map((x,i)=>btn('tab:'+i,x,i===tab?'toggle':'')).join('')+'</div>'
 body+=list.length?gallery(list,'grid'):'<p class="box">还没有作品，试试用一句话创建空间。</p>'
 foot=mine?soft('upload','上传作品')+primary('chat','对话创建'):soft('mine','我的空间')+primary('chat','创建 Space')
 }else if(mode==='preview'){
 title=cur.by?'作品详情':'作品预览'
 const own=!!cur.id&&items.some(i=>i.id===cur.id),on=own&&active===cur.id
 body='<div class="title">'+escape(cur.name)+'</div><small>'+escape(cur.by|| (cur.public?'已发布到空间广场':'仅自己可见'))+'</small>'+preview()+'<p>'+escape(cur.desc)+'</p>'
 if(own)body+='<div class="row heading">'+btn('adjust','编辑作品')+btn(cur.public?'private':'publish',cur.public?'取消发布':'发布到广场')+btn('delete','删除','warn')+'</div>'
 foot=(cur.html?soft('replace','替换文件'):soft('remix',cur.by?'做同款':'继续对话'))+(on?primary('disable','停用空间'):primary('apply',own||cur.by?'使用空间':'保存并使用'))
 if(!own&&!cur.by)body+=btn('publish','发布到广场'+arrow,'suggest')
 }else if(mode==='adjust'||mode==='publish'){
 pub=mode==='publish';title=pub?'发布作品':'编辑作品'
 body='<div class="box"><label>作品名称</label><input id="spName" maxlength="20" value="'+escape(cur.name)+'"><label>作品简介</label><textarea id="spDesc" maxlength="100" rows="3">'+escape(cur.desc)+'</textarea></div><b>选择封面</b><div class="row heading">'+pictures.slice(0,6).map((p,i)=>btn('pic:'+i,'<img alt="封面 '+(i+1)+'" class="thumb '+(cur.pic===i?'chosen':'')+'" src="'+src(i)+'">')).join('')+'</div>'+(pub?'<p class="sub">发布后，作品将在本机的空间广场展示，其他乐迷可体验作品。请确认你有权分享其中的内容。</p>':'')
 foot=primary('save',pub?'确认发布':'保存作品')
 }else if(mode==='delete'){
 title='删除作品';body='<h2>删除「'+escape(cur.name)+'」？</h2>删除后将无法恢复，同时会从空间广场移除。';foot=soft('back','取消')+primary('remove','确认删除')
 }else{
 title='音乐空间';body='<h2>'+ (mode==='published'?'已发布到空间广场':'已添加到助手首页')+'</h2><p>你可以在「我的空间」里随时管理作品。</p>'+preview()
 foot=soft('close','返回对话')+primary(mode==='published'?'community':'mine',mode==='published'?'在广场查看':'我的空间')
 }
 shell.innerHTML='<header>'+btn('back',icon('返回'))+title+right+'</header><article>'+body+'</article><footer>'+foot+'</footer>'
 shell.querySelectorAll('button:not([aria-label])').forEach(b=>b.setAttribute('aria-label',b.innerText||({back:'返回',close:'关闭',prev:'上一首',next:'下一首',play:'播放或暂停'}[b.dataset.do]||b.dataset.do)))
 const frame=shell.querySelector('iframe')
 if(frame)frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:">'+cur.html
 if(mode==='chat'&&log.length)shell.querySelector('article').scrollTop=99999
}
function start(v){log=[];cur=null;go('chat');if(v)create(v)}
function create(q){
 if(!q.trim())return toast('先写下你的想法吧')
 let kind=/专注|钟|计时|学习/.test(q)?1:/心情|抽|随机/.test(q)?2:/黑胶|播放|唱片/.test(q)?0:cur?.kind??0
 const t=templates[kind],pic=['落日|黄昏|夕阳','海|浪|蓝','气球|红色','森林|树|绿','花|粉','夜|霓虹|城市','金鱼','咖啡','橙色'].findIndex(s=>new RegExp(s).test(q))
 const time=q.match(/(\d+)\s*分钟/),name=q.match(/(?:取名|名叫|改名|名字叫|叫做)(?:为|成)?[「“]?([^，。！"”」]{1,20})/)
 const same=kind===cur?.kind
 cur={...t,...(same?cur:{}),by:null,pic:pic<0?(same?cur.pic:t.pic):pic,minutes:Math.max(1,Math.min(120,Number(time?.[1]||cur?.minutes||25)))}
 const themes=['落日','海浪','气球','森林','花间','霓虹','金鱼','咖啡','暖阳']
 cur.name=name?.[1]||(same&&pic<0?cur.name:themes[cur.pic]+['黑胶机','专注钟','抽歌机'][kind])
 cur.desc=kind===1?'在'+themes[cur.pic]+'的陪伴下专注 '+cur.minutes+' 分钟，倒计时结束后音乐会自动停止。':t.desc
 seconds=duration()
 log.push([q,'正在生成空间…']);draw()
 gen=setTimeout(()=>{log.at(-1)[1]='「'+cur.name+'」做好了。'+cur.desc+' 还可以告诉我换成什么背景，或者给它改名。';draw()},650)
}
window.spacePrompt=v=>{if(!/space|空间|做.*播放|创建.*钟|上传.*作品/i.test(v))return false;if(/上传/.test(v))upload();else start(v);return true}
function upload(){cur=null;error=fileName='';go('upload')}
function persist(apply=false){
 cur.id=cur.id||Date.now().toString();cur.by=null;items=[{...cur},...items.filter(i=>i.id!==cur.id)]
 if(apply)active=cur.id
 return save()
}
function action(e){
 const b=e.target.closest('[data-do]');if(!b||!b.closest('.studio'))return
 e.stopPropagation()
 const [a,v]=b.dataset.do.split(':')
 if(a==='close')return close()
 if(a==='back')return back()
 if(a==='chat')return start()
 if(a==='example')return create(examples[v])
 if(a==='view'){cur={...(items.find(i=>i.id===v)||templates[v])};seconds=duration();return go('preview')}
 if(a==='remix'){if(cur.by)cur.by=null;log=[['用「'+cur.name+'」做基础','想怎么改？试试“换成霓虹夜景”或“改名为晚风”。']];return go('chat',true)}
 if(a==='replace'){fileName='';error='';return go('upload')}if(a==='upload')return upload()
 if(a==='sample'){fileName='声波律动.html';error='';cur={html:exampleCode,name:'声波律动',pic:5,desc:'点击按钮，让声波停下或继续律动。'};return draw()}
 if(a==='pick')return get('#codeFile').click()
 if(a==='tab'){tab=+v;return draw()}
 if(a==='community'){tab=2;backStack=[];return go('explore',true)}
 if(a==='pic'){shell.querySelector('.chosen')?.classList.remove('chosen');b.firstChild.classList.add('chosen');return}
 if(a==='save'){
 const name=get('#spName').value.trim();if(!name)return toast('请填写作品名称')
 cur.name=name;cur.desc=get('#spDesc').value.trim();cur.pic=+(shell.querySelector('.chosen')?.parentNode.dataset.do.split(':')[1]??cur.pic)
 if(pub)cur.public=true
 if(persist()){backStack=[];go(pub?'published':'preview',true)}
 return
 }
 if(a==='apply'){if(persist(true)){backStack=[];go('done',true)}return}
 if(a==='private'){cur.public=false;persist();draw();return toast('已取消发布')}
 if(a==='disable'){active='';save();draw();return toast('已从助手首页移除')}
 if(a==='remove'){items=items.filter(t=>t.id!==cur.id);if(active===cur.id)active='';save();backStack=[];return go('mine',true)}
 if(['play','prev','next','mood'].includes(a)){
 if(a!=='play'){track=a==='mood'?[5,2,0][v]:(track+(a==='next'?1:5))%6;draw()}
 sound()
 const disc=shell.querySelector('.disc');if(disc)disc.style.animationPlayState=playing?'running':'paused'
 shell.querySelector('.ctrl').innerHTML=icon(playing?'暂停单曲':'播放单曲');return
 }
 go(a)
}
host.addEventListener('click',action,true)
shell.onsubmit=e=>{e.preventDefault();create(shell.querySelector('.ask input').value.trim())}
shell.onchange=async e=>{
 if(e.target.id!=='codeFile')return
 const f=e.target.files[0];if(!f)return;fileName=f.name;error=''
 if(!/\.html?$/i.test(f.name)||f.size>1048576)error='请选择 1 MB 以内的 HTML 文件'
 else try{const html=await f.text();if(!/<[a-z][^>]*>/i.test(html))error='没有找到 HTML 内容，请检查文件';else cur={html,pic:2,name:f.name.replace(/\.html?$/i,'').slice(0,20),desc:'由 Coding 作品导入的互动空间。'}}catch{error='读取失败，请重新选择文件'}
 draw()
}
shell.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')back()}
setTimeout(()=>{const page=new URLSearchParams(location.search).get('space');if(page==='chat')start();if(page==='upload')upload();if(page==='explore')go(page);if(page==='preview'){cur={...templates[0]};go(page)}},50)
})();
