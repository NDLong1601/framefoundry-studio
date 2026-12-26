'use strict';
const controls={
 shot:['Bố cục',{actor:'Nhân vật',product:'Sản phẩm',detail:'Cận chi tiết',alert:'Vấn đề',result:'Kết quả'}],
 move:['Máy quay',{push:'Tiến gần',pull:'Lùi ra',slide:'Di chuyển ngang',hold:'Giữ khung'}],
 mood:['Biểu cảm',{curious:'Tò mò',concern:'Lo lắng',joy:'Vui',focus:'Tập trung',surprise:'Bất ngờ'}],
 focus:['Điểm nhìn',{top:'Phía trên',center:'Chính giữa',bottom:'Phía dưới'}],
 sound:['Tiếng động',{none:'Không thêm',tap:'Gõ nhẹ',chime:'Chuông',swish:'Lướt',click:'Tách',pop:'Bật'}]
};
const stamp=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
const params=()=>new URLSearchParams(location.hash.split('?')[1]);
const goBoard=(i,n,k=0)=>'#director?'+new URLSearchParams({skill:i,name:n,scene:k});
const directRoot=()=>$('#director');
const btnBack='<a class="return" href="#director">← Phân tích mới</a>';
const devStatus=on=>`<span class="service ${on?'':'off'}"><i></i>${on?'Đã tìm thấy Codex CLI':'Chế độ cục bộ'}</span>`;
const sourceURL=id=>'/api/director/voice/'+id+'/audio';
const consentText='Chỉ gửi lời đã chép, mốc thời gian, tiêu đề, mô tả, tên skill và yêu cầu sửa cho Codex. Ảnh và tệp âm thanh ở lại trên máy. Có thể sử dụng hạn mức tài khoản Codex.';
const optIn=on=>`<label class="accept"><input type="checkbox" id="consent" ${on?'':'disabled'}><span>${on?'Tôi đồng ý gửi dữ liệu văn bản cho Codex.':'Cần cài Codex CLI và chạy codex login để dùng AI.'}</span></label>`;
function dShow(html){if(directRoot())directRoot().innerHTML=html}
function dTitle(name,desc,on){
 return `<div class="dhead"><div><h1>${esc(name)}</h1><p>${esc(desc)}</p></div>${devStatus(on)}</div>`;
}
async function directorPage(){
 const hash=location.hash, q=params();
 $('article').innerHTML='<section id="director"><p>Đang tải…</p></section>';
 try{
  if(q.has('job')){directorTick();return}
  const status=await api('director');
  if(hash!==location.hash)return;
  if(q.has('voice')){
   const a=await api('director/voice/'+encodeURIComponent(q.get('voice')));
   if(hash===location.hash)directPlan(a,status);
  }else if(q.has('skill')){
   const b=await api('director/board/'+encodeURIComponent(q.get('skill'))+'/'+encodeURIComponent(q.get('name')));
   if(hash===location.hash)directReview(b,status,Number(q.get('scene')||0));
  }else directHome(status);
 }catch(e){dShow(btnBack+'<p>'+esc(e.message)+'</p>')}
}
function directorTick(){
 const id=params().get('job');
 if(!id||!directRoot())return;
 const j=jobs.find(x=>x.id===id);
 if(!j){dShow('<p>Đang nhận tác vụ… <a href="#jobs">Tiến trình →</a></p>');return}
 if(j.state==='done'){
  const target=j.board?goBoard(j.skill,j.board,j.scene||0):'#director?voice='+j.analysis;
  location.replace(target);
  return;
 }
 const retry=j.board?goBoard(j.skill,j.board,j.scene||0):j.analysis?'#director?voice='+j.analysis:'#director';
 dShow(`<div class="box work"><b>${actions[j.op]}</b><h1>${esc(j.name)}</h1>
 <progress value="${j.progress}" max="100"></progress><p class="log">${esc(j.message)}</p>
 <div class="events">${j.events.map(e=>`<span>${e.time} · ${esc(e.message)}</span>`).join('')}</div>
 <footer>${j.state==='error'?`<a href="${retry}">← Quay lại</a>`:''}<a href="#jobs">Tất cả tác vụ →</a></footer></div>`)
}
async function directSend(endpoint,data,button){
 if(busy)return;
 busy=true;button.disabled=true;
 const old=button.innerHTML;button.textContent='Đang gửi…';
 try{
  const res=await api('director/'+endpoint,data);
  location.hash='director?job='+res.id;
  await poll();
 }catch(e){msg(e.message)}finally{busy=false;button.disabled=false;button.innerHTML=old}
}
function directHome(status){
 const boards=db.projects.filter(p=>p.board);
 dShow(dTitle('Đạo diễn từ giọng đọc','Phân tích lời, chọn phong cách rồi duyệt từng cảnh trước khi xuất.',status.codex)+`
 <div class="dsteps"><strong>01 &nbsp; Nguồn</strong><span>02 &nbsp; Phân tích & chọn skill</span><span>03 &nbsp; Kịch bản & dựng cảnh</span><span>04 &nbsp; Duyệt storyboard</span></div>
 <div class="din"><div class="box setup">
 <h2>Thêm giọng đọc</h2>
 <input id="dFiles" type="file" hidden multiple accept=".wav,.mp3,.m4a,.flac,.png,.jpg,.jpeg,.webp,.json">
 <button id="dDrop">${icon('upload')}<strong>Kéo thả nguồn hoặc <em>chọn tệp</em></strong>
 <span>Voice WAV, MP3, M4A hoặc FLAC · Tối đa 10 phút</span><span>Có thể kèm ảnh sản phẩm và timeline JSON</span></button>
 <div id="inputs"></div>
 <label for="dName">Tên dự án</label><input id="dName" maxlength="56" placeholder="Ví dụ: Cốc giữ nhiệt">
 <div class="dline"><p>Chép lời và đề xuất skill trên máy.</p><button id="analyze" class="primary" disabled>Phân tích voice ${icon('arrow')}</button></div>
 </div><div class="box picks"><h2>Ba phong cách dựng</h2>
 ${db.skills.filter(s=>['papercraft','realtoon','science'].includes(s.id)).map(s=>`<div><img src="/demo/${s.id}.jpg" alt=""><div><strong>${s.label}</strong> <b>V${s.version.split('.')[0]}</b><p>${esc(s.description)}</p></div></div>`).join('')}
 <a href="#new">Chọn thủ công hoặc phân tích video mẫu →</a></div></div>
 <div class="dline"><h2>Làm việc gần đây</h2><a href="#projects">Mở dự án →</a></div>
 <div class="recents">${[...boards.slice(-3).reverse().map(p=>`<a class="box" href="${goBoard(p.skill,p.name)}"><b>${skill(p.skill).label} · Storyboard</b><h3>${esc(p.name)}</h3><p>${p.board.approved}/${p.board.total} cảnh đã duyệt</p></a>`),
 ...status.history.slice(0,6).map(a=>`<a class="box" href="#director?voice=${a.id}"><b>Phân tích · ${stamp(a.duration)}</b><h3>${esc(a.name)}</h3><p>Đề xuất ${skill(a.recommended)?.label||'—'}</p></a>`)].join('')||'<p>Chưa có phân tích V2. Thêm một voice để bắt đầu.</p>'}</div>`);
 const src={},drop=$('#dDrop');
 const roles={voice:'Voice',image:'Ảnh',timeline:'Timeline'};
 function ready(){
  $('#inputs').innerHTML=Object.entries(src).map(([k,f])=>`<div><b>${roles[k]}</b><span>${esc(f.name)}</span><button data-del="${k}" aria-label="Bỏ ${roles[k]}">${icon('close')}</button></div>`).join('');
  all('[data-del]').forEach(b=>b.onclick=()=>{delete src[b.dataset.del];ready()});
  $('#analyze').disabled=!src.voice||!$('#dName').value.trim()
 }
 function add(list){
  for(const f of list){
   const k=/\.(mp3|m4a|wav|flac)$/i.test(f.name)?'voice':/\.(png|webp|jpe?g)$/i.test(f.name)?'image':/\.json$/i.test(f.name)?'timeline':'';
   if(!k){msg('Không hỗ trợ '+f.name);continue}
   if(src[k])msg('Đã thay '+roles[k]);
   src[k]=f;
  }
  if(src.voice&&!$('#dName').value)$('#dName').value=src.voice.name.replace(/\.[^.]+$/,'').slice(0,56);
  ready()
 }
 drop.onclick=()=>$('#dFiles').click();
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');add(e.dataTransfer.files)};
 $('#dFiles').onchange=e=>{add(e.target.files);e.target.value=''};
 $('#dName').oninput=ready;
 $('#analyze').onclick=e=>{
  const data=new FormData();data.append('name',$('#dName').value.trim());
  for(const [k,f] of Object.entries(src))data.append(k,f);
  directSend('analyze',data,e.currentTarget)
 }
}
function directPlan(a,status){
 let choice=a.recommended;
 dShow(btnBack+dTitle(a.name,'Kiểm tra lời và chọn phong cách cho bản dựng đầu tiên.',status.codex)+`
 <div class="box listen"><div class="line"><h2>${a.transcribed?'Lời chép tự động':'Timeline đã nhập'}</h2>
 <span>${stamp(a.duration)} · ${a.count} từ · ${a.wpm} từ/phút · ${a.scenes.length} cảnh</span></div>
 <div class="wave">${a.waveform.map(v=>`<i style="height:${Math.max(5,Math.sqrt(v)*100)}%"></i>`).join('')}</div>
 <audio controls src="${sourceURL(a.id)}"></audio>
 <details open><summary>Nghe theo đoạn</summary><div class="transcript">${a.scenes.map(s=>`<button data-seek="${s.start}"><time>${stamp(s.start)}</time><span>${esc(s.speech)}</span></button>`).join('')}</div></details></div>
 <div class="dline"><h2>Chọn skill</h2><span>${a.uncertain?'Tín hiệu chưa rõ · Hãy đối chiếu trước khi dựng':'Dựa trên từ khóa trong lời đọc'} · Điểm theo từ khóa</span></div>
 <div class="ranks">${a.ranks.map(r=>`<button class="box rank" data-choice="${r.skill}" aria-pressed="${choice===r.skill}">
 <div class="line"><h3>${esc(skill(r.skill)?.label||r.skill)}</h3><b>${r.points} điểm</b></div>
 <strong>${r.skill===a.recommended?'Đề xuất':'Lựa chọn khác'}</strong>
 ${r.evidence.map(v=>`<span>${esc(v.reason)} · “${esc(v.phrase)}” <time>${stamp(v.time)}</time></span>`).join('')||'<span>Không có từ khóa đặc trưng</span>'}
 </button>`).join('')}</div>
 <div class="box launch"><h2>Viết kịch bản và dựng cảnh</h2>
 ${a.hasImage?'<p>Đã có ảnh sản phẩm.</p>':'<label>Thêm ảnh sản phẩm <input id="picture" type="file" accept=".png,.jpg,.jpeg,.webp"></label>'}
 <div id="planCover">${coverFields(choice)}</div>
 <label for="brief">Chỉ dẫn cho Codex · tùy chọn</label><textarea id="brief" maxlength="600" placeholder="Ví dụ: Mở đầu với vấn đề, cận nhãn ở giữa, kết bằng nụ cười."></textarea>
 <p>${consentText}</p>${optIn(status.codex)}
 <div class="dline"><button id="localBuild">Dựng theo quy tắc</button><button id="aiBuild" class="primary" disabled>Codex viết & dựng ${icon('arrow')}</button></div></div>`);
 const audio=$('#director audio'),bars=all('.wave i'),rows=all('[data-seek]');
 audio.ontimeupdate=()=>{const t=audio.currentTime;bars.forEach((b,j)=>b.classList.toggle('heard',j/bars.length<t/a.duration));rows.forEach((b,j)=>b.classList.toggle('playing',t>=a.scenes[j].start&&t<a.scenes[j].end))};
 rows.forEach(b=>b.onclick=()=>{audio.currentTime=Number(b.dataset.seek);audio.play()});
 $('.wave').onclick=e=>{let r=e.currentTarget.getBoundingClientRect();audio.currentTime=(e.clientX-r.left)/r.width*a.duration};
 all('[data-choice]').forEach(b=>b.onclick=()=>{
  choice=b.dataset.choice;all('[data-choice]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $('#planCover').innerHTML=coverFields(choice);watchCover()
 });
 watchCover();
 $('#consent').onchange=e=>$('#aiBuild').disabled=!e.target.checked;
 for(const id of ['localBuild','aiBuild'])$('#'+id).onclick=e=>{
  const img=$('#picture')?.files[0];
  if(!img&&!a.hasImage){msg('Chọn thêm ảnh sản phẩm để dựng.');return}
  const data=new FormData();
  if(img)data.append('image',img);
  data.append('skill',choice);data.append('mode',id==='localBuild'?'local':'codex');
  data.append('note',$('#brief').value);data.append('consent',$('#consent').checked?'yes':'no');addCover(data,choice);
  directSend('voice/'+a.id+'/build',data,e.currentTarget)
 }
}
function directReview(b,status,index){
 const endpoint='board/'+b.skill+'/'+b.name;
 const base='director/'+endpoint;
 const view=j=>'/api/'+base+'/'+b.revision+'/'+j+'.jpg';
 const count=b.scenes.filter(s=>s.approved).length;
 index=Number.isInteger(index)&&b.scenes[index]?index:0;
 dShow(`<a class="return" href="#director?voice=${b.analysis}">← Phân tích & đổi skill</a>`+
 dTitle('Duyệt storyboard',b.name+' · '+skill(b.skill).label+' · '+(b.source==='codex'?'Kịch bản Codex':'Kịch bản cục bộ'),status.codex)+`
 <div class="dline"><b id="score">Đã duyệt ${count}/${b.scenes.length} cảnh</b><div class="buttons"><button id="playBoard">${icon('play')} Phát storyboard</button><button id="dRender" class="primary" ${b.ready&&!b.busy?'':'disabled'}>Xuất video ${icon('arrow')}</button></div></div>
 ${!b.current?'<p class="warn">Nguồn đã thay đổi bên ngoài. Hãy tạo lại storyboard để tránh ghi đè mã đã sửa.</p>':''}
 <div class="filmstrip">${b.scenes.map((s,n)=>`<button data-scene="${n}" aria-label="Cảnh ${n+1}"><img src="${view(n)}" alt=""><b>${n+1} ${s.approved?'✓':''}</b><time>${stamp(s.start)}</time></button>`).join('')}</div>
 <div class="desk"><div class="screen"><img id="frame" alt="Ảnh cảnh đã dựng"><button id="listenOne">${icon('play')} Nghe đoạn này</button></div>
 <div class="box editor"><div id="edit"></div><audio controls src="${sourceURL(b.analysis)}"></audio>
 <div id="editButtons"></div></div></div>`);
 const audio=$('#director audio');
 let dirty=false,sequence=false;
 const playBoard=$('#playBoard');
 function stopSequence(){
  sequence=false;
  playBoard.innerHTML=icon('play')+' Phát storyboard';
  playBoard.classList.remove('running');
 }
 function startSequence(){
  if(dirty){msg('Hãy dựng lại các thay đổi trước khi phát.');return}
  if(sequence){audio.pause();stopSequence();return}
  show(0);sequence=true;playBoard.innerHTML='Dừng phát';playBoard.classList.add('running');
  audio.play().catch(()=>{stopSequence();msg('Không thể phát giọng đọc.')})
 }
 playBoard.onclick=startSequence;
 audio.onpause=()=>{if(sequence)stopSequence()};

 const unlocked=!b.busy&&b.current;
 function show(n,follow=false){
  if(dirty&&!confirm('Bỏ thay đổi chưa dựng của cảnh này?'))return;
  dirty=false;
  index=n;
  if(!follow){audio.pause();stopSequence()}
  history.replaceState(null,'',goBoard(b.skill,b.name,index));
  const s=b.scenes[n];
  all('[data-scene]').forEach((el,j)=>el.classList.toggle('chosen',j===n));
  const thumb=all('[data-scene]')[n],strip=$('.filmstrip');
  strip.scrollLeft=thumb.offsetLeft-strip.offsetLeft-strip.clientWidth/2+thumb.clientWidth/2;
  $('#frame').src=view(n);
  $('#edit').innerHTML=`<div class="line"><b>Cảnh ${n+1} · ${stamp(s.start)} – ${stamp(s.end)}</b><span class="badge ${s.approved?'done':''}">${s.approved?'Đã duyệt':'Chờ duyệt'}</span></div>
  <p class="spoken">“${esc(s.speech)}”</p>`;
  if(!follow)audio.currentTime=s.start;
  $('#editButtons').innerHTML=`<fieldset ${unlocked?'':'disabled'}><label>Thẻ chữ<input id="titleField" maxlength="40" value="${esc(s.title)}"></label>
  <label>Chỉ dẫn cảnh<textarea id="actionField" maxlength="260">${esc(s.action)}</textarea></label>
  <div class="choices">${Object.entries(controls).filter(([k])=>k!=='sound'||b.skill!=='papercraft').map(([k,[label,opts]])=>`<label>${label}<select data-field="${k}">${Object.entries(opts).map(([v,l])=>`<option value="${v}" ${v===s[k]?'selected':''}>${l}</option>`).join('')}</select></label>`).join('')}</div>
  <p>Ảnh duyệt ở ${stamp(s.time)}. Chỉ dẫn là ghi chú biên tập. Bố cục, thẻ chữ và các lựa chọn bên trên điều khiển hình dựng.</p>
  <div class="dline"><button id="redraw">Dựng lại cảnh</button><button id="approve" class="primary">${s.approved?'Bỏ duyệt':'Duyệt cảnh'} ${icon('tick')}</button></div>
  <details><summary>Yêu cầu Codex viết lại cảnh này</summary><textarea id="feedback" maxlength="600" placeholder="Muốn thay đổi điều gì?"></textarea><p>${consentText}</p>${optIn(status.codex)}<button id="rewrite" disabled>Viết lại & dựng</button></details></fieldset>`;
  const mark=()=>{if(sequence)audio.pause();dirty=true;$('#approve').disabled=true;$('#dRender').disabled=true};
  all('#titleField,#actionField,[data-field]').forEach(el=>el.oninput=mark);
  $('#dRender').disabled=!b.ready||!unlocked;
  $('#consent').onchange=e=>$('#rewrite').disabled=!e.target.checked;
  for(const id of ['redraw','rewrite'])$('#'+id).onclick=e=>{
   const scene={title:$('#titleField').value,action:$('#actionField').value,sound:s.sound};
   all('[data-field]').forEach(el=>scene[el.dataset.field]=el.value);
   if(id==='rewrite'&&dirty&&!confirm('Yêu cầu Codex dùng bản đã lưu và bỏ thay đổi chưa dựng?'))return;
   const data=new FormData();
   for(const [k,v] of Object.entries({version:b.version,index,mode:id==='rewrite'?'codex':'local',note:$('#feedback').value,scene:JSON.stringify(scene),consent:$('#consent').checked?'yes':'no'}))data.append(k,v);
   directSend(endpoint+'/revise',data,e.currentTarget)
  };
  $('#approve').onclick=async e=>{
   if(sequence)audio.pause();
   const button=e.currentTarget;
   const initial=location.hash;
   button.disabled=true;
   try{
    const res=await fetch('/api/'+base+'/approve',{method:'POST',headers:{'Content-Type':'application/json','X-Studio':db.token},body:JSON.stringify({version:b.version,index:n,approved:!s.approved})});
    const out=await res.json();
    if(!res.ok)throw Error(out.error);
    const next=s.approved?n:b.scenes.findIndex((v,k)=>k>n&&!v.approved);
    db=await api('catalog');
    if(page!=='director'||!directRoot()||initial!==location.hash)return;
    const dest=goBoard(b.skill,b.name,next<0?n:next);
    if(location.hash!==dest)location.hash=dest;else directorPage()
   }catch(e){msg(e.message);button.disabled=false}
  };
 }
 $('#listenOne').onclick=()=>{stopSequence();audio.currentTime=b.scenes[index].start;audio.play()};
 audio.ontimeupdate=()=>{
  if(sequence){
   const next=b.scenes.findLastIndex(s=>s.start<=audio.currentTime);
   if(next!==index&&next>=0)show(next,true);
  }else if(audio.currentTime>=b.scenes[index].end)audio.pause()
 };
 $('#editButtons').addEventListener('focusin',()=>{if(sequence)audio.pause()});
 all('[data-scene]').forEach(el=>el.onclick=()=>show(+el.dataset.scene));
 $('#dRender').onclick=()=>{if(confirm('Xuất bản mới từ các cảnh đã duyệt?'))submit(b.skill,b.name,'render')};
 show(index)
}
