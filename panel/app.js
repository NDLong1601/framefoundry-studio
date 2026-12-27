'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={director:'M2 12h2l3-6 3 13 3-16 3 14 3-7 3 2',
 editor:'M3 6h18M3 12h12M3 18h18M17 9l4 3-4 3z',
 new:'M12 5v14M5 12h14',library:'M3 4h18v16H3zM3 9h18M9 9v11',jobs:'M3 12h5l3-8 4 16 3-8h3',
 projects:'M3 5h7l2 3h9v12H3z',upload:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',
 arrow:'M4 12h15m-6-6 6 6-6 6',tick:'m5 12 4 4L19 6',play:'M7 4v16l13-8z',
 close:'m6 6 12 12M6 18 18 6',double:'M3 5h7v14H3zM14 5h7v14h-7z',download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 retry:'M20 7v5h-5M4 17v-5h5M20 12a8 8 0 0 0-15-4M4 12a8 8 0 0 0 15 4',
};
const icon=k=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const offline=!!window.snapshot, pages=offline?{library:'Thư viện'}:{director:'Đạo diễn V2',editor:'Dựng hybrid',new:'Tạo thủ công',projects:'Dự án',jobs:'Tiến trình',library:'Thư viện'};
const actions={analyze:'Phân tích voice',build:'Dựng storyboard',revise:'Dựng lại cảnh',hybrid:'Xuất hybrid',prepare:'Chuẩn bị nguồn',check:'Kiểm tra cảnh',stills:'Bảng cảnh',qa:'Kiểm tra MP4',pilot:'Dựng thử',render:'Xuất video'};
const statuses={queued:'Chờ xử lý',running:'Đang chạy',error:'Có lỗi',done:'Hoàn tất'};
let allowed=[],db,jobs=[],page,selected='science',files=[],projectName='',filter='',query='',compare=[],busy=false,timer,coverType='auto',coverTitle='';
const skill=id=>db.skills.find(s=>s.id===id);
const media=(r,f)=>(offline?'':'/media/')+[r.skill,r.name,r.version,f].join('/');
const movie=r=>r.files.includes('video.mp4')?'video.mp4':'preview/preview.mp4';
const title=r=>r.name.replaceAll('-',' ');
const msg=text=>{clearTimeout(timer);$('#toast').hidden=false;$('#toast').textContent=text;timer=setTimeout(()=>$('#toast').hidden=true,5000)};
// Science dùng câu mở đầu của phim. Các phong cách khác vẫn có bộ bìa riêng.
const coverFields=(id=selected)=>id==='science'?`<label for="coverTitle">Câu gợi mở trên bìa · tùy chọn</label>
 <input id="coverTitle" maxlength="80" placeholder="Để trống để lấy ý từ lời mở đầu" value="${esc(coverTitle)}">`:`<label for="coverType">Loại bìa</label><select id="coverType">${db.covers.map(([k,name])=>`<option value="${k}" ${k===coverType?'selected':''}>${esc(name)}</option>`).join('')}</select>
 <label for="coverTitle">Tiêu đề bìa · tùy chọn</label><input id="coverTitle" maxlength="80" placeholder="Dòng dẫn | Cụm nhấn" value="${esc(coverTitle)}">`;
const watchCover=()=>{const type=$('#coverType');if(type)type.onchange=e=>coverType=e.target.value;$('#coverTitle').oninput=e=>coverTitle=e.target.value};
const addCover=(data,id=selected)=>{if(id!=='science')data.append('cover',coverType);data.append('coverTitle',coverTitle)};
async function api(path,data){
 const res=await fetch('/api/'+path,data?{method:'POST',body:data,headers:{'X-Studio':db.token}}:{});
 if(res.status===413)throw Error('Nguồn vượt dung lượng cho phép.');
 if(!res.ok)throw Error((await res.json().catch(()=>({}))).error||'Không thể hoàn thành yêu cầu.');
 return res.json();
}
function nav(){
 $('nav').innerHTML=Object.entries(pages).map(([id,label])=>`<a class="${page===id?'active':''}" href="#${id}">${icon(id)}${label}<b id="n-${id}"></b></a>`).join('');
 $('#n-library').textContent=db.results.length;
 if(!offline)$('#n-jobs').textContent=jobs.filter(j=>['running','queued'].includes(j.state)).length||'';
}
function display(){
 page=location.hash.slice(1).split('?')[0];
 if(!Object.hasOwn(pages,page))page=Object.keys(pages)[0];
 nav();
 $('header').innerHTML=`<span>Video Studio &nbsp; / &nbsp; <strong>${pages[page]}</strong></span>${offline?'Bản ngoại tuyến':`<button class="plain" id="open">${icon('projects')} Mở thư mục ${page==='library'?'output':page==='projects'||page==='editor'?'projects':'inputs'}</button>`}`;
 if(!offline)$('#open').onclick=()=>api('open',new URLSearchParams({area:page==='library'?'output':page==='projects'||page==='editor'?'projects':'inputs'})).catch(e=>msg(e.message));
 if(page==='director'){directorPage();return}
 if(page==='editor'){editorPage();return}
 const titles={new:'Tạo dự án mới',library:'Thư viện đầu ra',projects:'Dự án sản xuất',jobs:'Tiến trình xử lý'};
 const desc={new:'Chọn phong cách và thêm tư liệu để bắt đầu.',library:'Xem lại video, đối chiếu phiên bản và tải kết quả.',projects:'Dựng thử hoặc xuất phiên bản mới từ các dự án đã biên tập.',jobs:'Từng tác vụ chạy lần lượt trên máy này. Tiến độ được cập nhật theo công đoạn.'};
 $('article').innerHTML=`<h1>${titles[page]}</h1><p>${desc[page]}</p><section></section>`;
 ({new:compose,library,projects,jobs:queue})[page]();
}
function compose(){
 if(!skill(selected))selected=db.skills[0].id;
 let s=skill(selected),audit=s.adapter==='audit';
 $('section').innerHTML=`<h2><small>1</small> Chọn skill</h2><div class="skills">${db.skills.map(item=>{
 const r=db.results.find(r=>r.skill===item.id&&r.files.includes('cover.jpg'));
 const backdrop=r?media(r,'cover.jpg'):['realtoon','science','papercraft','reference-analysis'].includes(item.id)?'/demo/'+item.id+'.jpg':'';
 return `<button class="skill ${item===s?'selected':''}" aria-pressed="${item===s}" data-skill="${item.id}">
 <div class="art" style="${backdrop?`background-image:url('${backdrop}')`:''}"><b>V${item.version.split('.')[0]}</b><i>${item===s?icon('tick'):''}</i></div>
 <strong>${esc(item.label)}</strong><span>${esc(item.description)}</span></button>`}).join('')}</div>
 <div class="cols"><div class="box"><h2><small>2</small> Thêm tư liệu</h2>
 <label for="name">Tên dự án</label><input id="name" placeholder="Ví dụ: Xịt vệ sinh giày" value="${esc(projectName)}" maxlength="60">
 ${audit?'':coverFields()}
 <input type="file" hidden multiple id="files" accept="${audit?'.mp4,.mov,.mkv,.webm':'.png,.jpg,.jpeg,.webp,.wav,.mp3,.m4a,.flac,.json'}">
 <button id="drop">${icon('upload')}<strong>Thả tệp vào đây hoặc <em>chọn tệp</em></strong>
 <span>${audit?'1 video · MP4, MOV, MKV, WebM':'1 ảnh + 1 voice · PNG, JPG, WebP, WAV, MP3, M4A, FLAC'}</span></button>
 <div id="fileset"></div><p class="hint">${audit?'Nhận bảng ảnh và báo cáo phân tích.':'Có thể thêm timeline JSON. Nếu thiếu, Studio sẽ chép lời từ voice.'}</p></div>
 <div class="box flow"><h2><small>3</small> Quy trình</h2>
 ${(audit?['Nhận video mẫu','Tách cảnh và đo nhịp','Lập bảng hình','Xuất báo cáo']:['Chuẩn hóa voice và ảnh',s.adapter==='paper'?'Căn thời gian lời đọc':'Tạo bảng cảnh theo voice','Biên tập và duyệt cảnh','Dựng video và kiểm tra']).map((l,k)=>`<div class="step ${k===0?'first':''}"><i></i>${l}${!audit&&k===2?'<b>Thủ công</b>':''}</div>`).join('')}
 <div class="spacer"></div><button class="primary" id="start">${audit?'Phân tích video':'Chuẩn bị dự án'} ${icon('arrow')}</button></div></div>`;
 all('[data-skill]').forEach(b=>b.onclick=()=>{if(audit!==(skill(b.dataset.skill).adapter==='audit'))files=[];selected=b.dataset.skill;compose()});
 $('#name').oninput=e=>{projectName=e.target.value;ready()};
 if(!audit)watchCover();
 const drop=$('#drop');
 drop.onclick=()=>$('#files').click();
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');add(e.dataTransfer.files)};
 $('#files').onchange=e=>{add(e.target.files);e.target.value=''};
 function add(list){
  for(const f of list){
   const role=/\.(png|jpe?g|webp)$/i.test(f.name)?'Ảnh':/\.(wav|mp3|m4a|flac)$/i.test(f.name)?'Voice':/\.json$/i.test(f.name)?'Timeline':/\.(mov|mp4|webm|mkv)$/i.test(f.name)?'Video':'';
   if(!role||audit!==(role==='Video')){msg('Loại tệp không phù hợp với skill.');continue}
   const index=files.findIndex(x=>x.role===role);
   if(index>=0){msg('Đã thay tệp '+role);files.splice(index,1)}
   files.push({f,role});
  }
  if(!projectName&&files.length){projectName=files[0].f.name.replace(/\.[^.]+$/,'').slice(0,60);$('#name').value=projectName}
  ready();
 }
 function ready(){
  $('#fileset').innerHTML=files.map(({f,role},n)=>`<div><b>${role}</b><span>${esc(f.name)}</span> ${(f.size/1048576).toFixed(1)} MB<button data-remove="${n}" aria-label="Gỡ tệp">${icon('close')}</button></div>`).join('');
  all('[data-remove]').forEach(b=>b.onclick=()=>{files.splice(+b.dataset.remove,1);ready()});
  $('#start').disabled=busy||!projectName.trim()||!(audit?files.length:['Ảnh','Voice'].every(r=>files.some(x=>x.role===r)));
 }
 $('#start').onclick=()=>submit(selected,projectName,'prepare',files);
 ready();
}
async function submit(i,name,op,list=[],interval=''){
 if(busy)return;
 const data=new FormData();
 for(const [k,v] of Object.entries({skill:i,name,op,interval}))data.append(k,v);
 list.forEach(x=>data.append('files',x.f));
 if(op==='prepare')addCover(data);
 busy=true;
 if($('#start'))$('#start').disabled=true;
 try{
  await api('jobs',data);
  if(op==='prepare'){files=[];projectName='';coverTitle=''}
  location.hash='jobs';await poll();
 }catch(e){msg(e.message)}finally{busy=false;if(page==='new')compose()}
}
function projects(){
 $('section').innerHTML=db.projects.filter(p=>skill(p.skill).adapter!=='audit').map((p,j)=>`<div class="row"><div><b>${skill(p.skill).label}</b><h3>${esc(p.name)}</h3>
 <p>${p.musicVideo?'Video âm nhạc giấy · Dựng bằng $papercraft-music-video':p.editor?'Dự án dựng hybrid (timeline thật)':p.board?`Đã duyệt ${p.board.approved}/${p.board.total} cảnh`:p.ops.includes('render')?'Có cảnh dựng · Kiểm tra trước khi xuất':'Cần biên tập '+(p.skill==='papercraft'?'story.json trong papercraft/films':'story.js và plan.json')}</p></div>
 <div class="buttons">${p.editor?`<a href="#editor?name=${encodeURIComponent(p.name)}">Mở trình dựng →</a>`:''}${p.board?`<a href="#director?skill=${p.skill}&name=${p.name}">Duyệt storyboard →</a>`:''}${p.ops.map(o=>`<button data-run="${p.skill} ${p.name} ${o}" class="${o==='render'?'primary':''}">${actions[o]}</button>`).join('')}</div></div>`).join('')||'<p>Chưa có dự án.</p>';
 all('[data-run]').forEach(b=>b.onclick=()=>{
  const [i,n,o]=b.dataset.run.split(' ');
  let interval='';
  if(o==='pilot'){interval=prompt('Chọn giây bắt đầu và kết thúc','9.24:17.24');if(!interval)return}
  if(o==='render'&&!confirm('Xuất phiên bản mới cho '+n+'? Quá trình này có thể mất nhiều phút.'))return;
  submit(i,n,o,[],interval)
 });
}
function queue(){
 $('section').innerHTML=jobs.map(j=>`<div class="box task">
 <div class="line"><b>${skill(j.skill)?.label||"Tự động"} · ${actions[j.op]}</b><span>${esc(j.time)}</span></div>
 <h3>${esc(j.name)} <span class="badge ${j.state}">${statuses[j.state]}</span></h3>
 <progress max="100" value="${j.progress}"></progress>
 <p class="log">${esc(j.message)}</p>
 <div class="events">${j.events.map(e=>`<span>${e.time} · ${esc(e.message)}</span>`).join('')}</div>
 ${j.board?`<footer><a href="#director?skill=${j.skill}&name=${j.board}">Duyệt storyboard →</a></footer>`:j.analysis?`<footer><a href="#director?voice=${j.analysis}">Xem phân tích →</a></footer>`:j.result?`<footer>${/\.(jpg|json|log)$/.test(j.result)?`<a href="/result/${j.id}" target="_blank">Mở kết quả ↗</a>`:''} <a href="#${j.result.startsWith('output/')?'library':'projects'}">${j.result.startsWith('output/')?'Thư viện':'Dự án'} →</a> <span>${esc(j.result)}</span></footer>`:''}</div>`).join('')||'<div class="box empty">Chưa có tác vụ. <a href="#new">Tạo dự án →</a></div>';
}
function library(){
 $('section').innerHTML=`<div class="tools"><input id="query" placeholder="Tìm sản phẩm, phiên bản…" value="${esc(query)}"><select aria-label="Lọc skill"><option value="">Tất cả skill</option>${db.skills.map(s=>`<option value="${s.id}" ${filter===s.id?'selected':''}>${s.label}</option>`).join('')}</select>
 <button id="compare" class="primary"></button></div><div class="grid"></div>`;
 $('#query').oninput=e=>{query=e.target.value;cards()};
 $('select').onchange=e=>{allowed=[];filter=e.target.value;cards()};
 $('#compare').onclick=()=>preview(compare);
 cards();
}
function cards(){
 const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('-',' ').toLowerCase().replaceAll('đ','d');
 $('.grid').innerHTML=db.results.map((r,k)=>{
  if((allowed.length&&!allowed.includes(r.skill))||(filter&&r.skill!==filter)||!norm(r.name+' '+r.version+' '+r.skill).includes(norm(query)))return '';
  return `<div class="card">
  <button class="poster" data-watch="${k}" aria-label="Xem ${esc(r.name)}">${r.files.includes('cover.jpg')?`<img loading="lazy" src="${media(r,'cover.jpg')}" alt="">`:''}
  <span>${r.kind==='audit'?'Báo cáo':r.kind==='pilot'?'Dựng thử':r.version.toUpperCase()}</span>${r.kind==='audit'?'':icon('play')}</button>
  <div class="line"><b>${skill(r.skill).label}</b>${r.kind!=='audit'?`<label><input type="checkbox" data-cmp="${k}" ${compare.includes(k)?'checked':''}> So sánh</label>`:''}</div>
  <h3>${esc(title(r))}</h3></div>`}).join('')||'<p>Không có kết quả.</p>';
 $('#compare').innerHTML=icon('double')+' So sánh ('+compare.length+'/3)';
 $('#compare').disabled=compare.length<2;
 all('[data-cmp]').forEach(b=>b.onchange=()=>{let k=+b.dataset.cmp;if(!b.checked)compare=compare.filter(i=>i!==k);else if(compare.length<3)compare.push(k);else msg('Chọn tối đa 3 bản.');cards()});
 all('[data-watch]').forEach(b=>b.onclick=()=>preview([+b.dataset.watch]));
}
function preview(indices){
 const dlg=$('dialog');
 dlg.innerHTML=`<div class="line"><strong>${indices.length>1?'So sánh phiên bản':'Xem kết quả'}</strong><button id="close" aria-label="Đóng">${icon('close')}</button></div><div class="screens">${indices.map(k=>{
 const r=db.results[k],audit=r.kind==='audit';
 return `<div><h3>${skill(r.skill).label} · ${r.version}</h3><p>${esc(r.name)}</p>
 ${audit?`<img src="${media(r,'cover.jpg')}" alt="Bảng ảnh">`:`<video controls playsinline preload="metadata" src="${media(r,movie(r))}"></video>`}
 <footer>${r.files.map(f=>`<a href="${media(r,f)}" download>${esc(f.split('/').pop())}</a>`).join('')}</footer></div>`}).join('')}</div>
 ${indices.length>1?'<button class="primary" id="sync">Phát cùng lúc</button>':''}`;
 $('#close').onclick=()=>dlg.close();
 dlg.onclose=()=>dlg.innerHTML='';
 dlg.showModal();
 const videos=all('video');
 videos.forEach((v,j)=>v.muted=j>0);
 if($('#sync'))$('#sync').onclick=()=>{const t=videos[0].currentTime;videos.forEach(v=>{v.currentTime=t;v.play()})};
}
async function poll(){
 if(offline)return;
 try{
 const next=await api('jobs');
 if(JSON.stringify(next)!==JSON.stringify(jobs)){
  const latest=await api('catalog');
  const chosen=new Set(compare.map(k=>media(db.results[k],'')));
  compare=latest.results.flatMap((item,k)=>chosen.has(media(item,''))?[k]:[]);
  db=latest;jobs=next;nav();
  if(page==='director')directorTick();if(page==='editor')editorTick();if(page==='jobs')queue();if(page==='projects')projects();if(page==='library')cards();
 }
 $('#local span').textContent='Máy cục bộ';$('#local').classList.remove('offline');
 }catch(e){$('#local span').textContent='Mất kết nối';$('#local').classList.add('offline')}
}
async function start(){
 db=window.snapshot||await api('catalog');
 if(offline){$('#local span').textContent='Thư viện offline';if(location.hash.includes('?')){const q=new URLSearchParams(location.hash.split('?')[1]);query=q.get('q')||'';allowed=(q.get('skills')||'').split(',').filter(Boolean)}}
 else{jobs=await api('jobs');setInterval(poll,2500)}
 window.onhashchange=display;display();
}
start().catch(e=>msg(e.message));
