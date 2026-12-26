'use strict';
/* Real multi-track hybrid timeline editor (V1 real footage, V2 Science 2D/PiP, T1 text, A1 voice, A2 music). */
const ed={
  proj:null, library:{videos:[],music:[]}, tab:'assets', pps:42, time:0,
  playing:false, raf:0, lastTs:0, selected:null, snap:true,
  undo:[], redo:[], saveTimer:0, dirty:false, saving:false,
  audioEls:{}, v1Key:'', v2Key:'', exportJobId:''
};
const ED_TAGS={real:'Quay thật',science:'Science 2D',photo:'Ảnh',overlay:'Phủ',voice:'Voice',music:'Nhạc'};
const ED_LAYOUTS={full:'Toàn màn (cutaway)','pip-tr':'PiP góc trên phải','pip-tl':'PiP góc trên trái','split-top':'Chia đôi nửa trên','split-bottom':'Chia đôi nửa dưới'};
const ED_TEXT_STYLES={pill:'Viên nang tối',clean:'Chữ trắng gọn',gold:'Dải vàng',headline:'Tiêu đề nổi',badge:'Nhãn góc'};

const edUrl=(name,sub)=>'/api/editor/projects/'+encodeURIComponent(name)+'/'+sub;
const edFmt=t=>{t=Math.max(0,Number(t)||0);const m=Math.floor(t/60),s=t%60;return String(m).padStart(2,'0')+':'+s.toFixed(2).padStart(5,'0')};
const edUid=()=>Math.random().toString(16).slice(2,10)+Date.now().toString(16).slice(-4);
const edAsset=id=>(ed.proj?.assets||[]).find(a=>a.id===id);
const edDur=()=>{
  const tr=ed.proj?.tracks||{};let d=0;
  for(const k of ['v1','v2','a1','a2'])for(const c of tr[k]||[])d=Math.max(d,c.start+(c.out-c.in));
  for(const c of tr.t1||[])d=Math.max(d,c.end);
  return d;
};
const edClipLoc=sel=>{
  if(!sel||!ed.proj)return null;
  const list=ed.proj.tracks[sel.track]||[];
  const idx=list.findIndex(c=>c.id===sel.id);
  return idx>=0?{track:sel.track,list,idx,clip:list[idx]}:null;
};
async function edJson(path,body){
  const res=await fetch('/api/'+path,body!==undefined?{
    method:'POST',body:JSON.stringify(body),
    headers:{'X-Studio':db.token,'Content-Type':'application/json'}
  }:{});
  if(!res.ok)throw Error((await res.json().catch(()=>({}))).error||'Lỗi thao tác trình dựng.');
  return res.json();
}
function edStop(){
  ed.playing=false;cancelAnimationFrame(ed.raf);
  const v1=$('#ed-v1'),v2=$('#ed-v2');if(v1)v1.pause();if(v2)v2.pause();
  for(const a of Object.values(ed.audioEls))a.pause();
  const pb=$('#ed-play');if(pb)pb.textContent='▶ Phát';
}
function edPushUndo(){
  if(!ed.proj)return;
  ed.undo.push(JSON.stringify({tracks:ed.proj.tracks,title:ed.proj.title,coverTime:ed.proj.coverTime,aiDisclosure:ed.proj.aiDisclosure}));
  if(ed.undo.length>40)ed.undo.shift();
  ed.redo=[];
}
function edMarkDirty(){
  ed.dirty=true;
  const st=$('#ed-save-state');if(st)st.textContent='Chưa lưu…';
  clearTimeout(ed.saveTimer);
  ed.saveTimer=setTimeout(()=>edSave(true),900);
}
async function edSave(silent=false){
  if(!ed.proj||ed.saving)return;
  clearTimeout(ed.saveTimer);ed.saving=true;
  try{
    const saved=await edJson('editor/projects/'+encodeURIComponent(ed.proj.name)+'/save',{
      title:ed.proj.title,coverTime:ed.proj.coverTime,aiDisclosure:ed.proj.aiDisclosure,
      assets:ed.proj.assets.map(a=>({id:a.id,tag:a.tag})),
      tracks:ed.proj.tracks
    });
    ed.proj.stats=saved.stats;ed.proj.updated=saved.updated;ed.dirty=false;
    const st=$('#ed-save-state');if(st)st.textContent='Đã lưu '+saved.updated.slice(11,19);
    edUpdateRatio();
    if(!silent)msg('Đã lưu dự án.');
  }catch(e){msg(e.message)}finally{ed.saving=false}
}

async function editorPage(){
  edStop();
  document.body.classList.add('ed-open');
  const q=params();
  window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#editor')){edStop();document.body.classList.remove('ed-open')}},{once:true});
  $('article').innerHTML='<div id="ed-root"><p>Đang tải trình dựng hybrid…</p></div>';
  try{
    const info=await edJson('editor/projects');
    ed.library=info.library;
    if(q.get('name')){
      ed.proj=await edJson('editor/projects/'+encodeURIComponent(q.get('name')));
      ed.time=0;ed.selected=null;ed.undo=[];ed.redo=[];ed.dirty=false;ed.v1Key='';ed.v2Key='';
      edRenderWorkbench();
    }else{
      edRenderHome(info.projects);
    }
  }catch(e){$('#ed-root').innerHTML=`<div class="box"><p>${esc(e.message)}</p><a href="#editor">← Danh sách dự án hybrid</a></div>`}
}

function edRenderHome(list){
  $('#ed-root').innerHTML=`<div id="ed-home">
    <h1>Dựng video hybrid (Quay thật + Science 2D)</h1>
    <p>Nhập video quay thật của sản phẩm, cắt ghép trên timeline đa track, lồng cảnh hoạt hình minh họa Science 2D, phụ đề tiếng Việt và xuất MP4 thật bằng FFmpeg.</p>
    <div class="ed-home-grid">
      <div class="box">
        <h2><small>+</small> Tạo dự án dựng mới</h2>
        <label for="ed-new-name">Tên dự án (slug không dấu sẽ tự tạo)</label>
        <input id="ed-new-name" maxlength="60" placeholder="Ví dụ: luoc-gap-yis-hybrid-01">
        <label for="ed-new-title">Tiêu đề hiển thị</label>
        <input id="ed-new-title" maxlength="80" placeholder="Ví dụ: Lược gấp YIS — Test thật + minh họa">
        <button class="primary" id="ed-create-btn">Mở timeline dựng →</button>
      </div>
      <div class="box">
        <h2><small>!</small> Quy tắc để tránh bị quét lặp/spam</h2>
        <ul class="ed-note-list">
          <li><strong>Tối thiểu 40–60%</strong> thời lượng là cảnh quay thật trên tay (mở hộp, test trực tiếp, xoay dưới ánh sáng thật).</li>
          <li>Dùng <strong>Science 2D</strong> trên track <code>V2</code> (PiP hoặc cutaway ngắn) để giải thích cơ chế, bật nhãn <strong>“Minh họa 2D / AI”</strong>.</li>
          <li>Chọn <strong>ảnh bìa từ khung quay thật</strong> (dùng nút “Đặt bìa tại kim”) thay vì bìa Noel/Tết giống hệt nhau.</li>
          <li>Không lặp cùng 1 bản nhạc nền cho mọi video — có thể để trống <code>A2</code> để gắn nhạc trend trực tiếp trên TikTok.</li>
        </ul>
      </div>
    </div>
    <h2 style="margin-top:26px">Dự án hybrid gần đây (${list.length})</h2>
    <div class="ed-list">${list.map(p=>`<a class="ed-proj-card" href="#editor?name=${encodeURIComponent(p.name)}">
      <strong>${esc(p.title)}</strong>
      <div class="ed-meta"><span>${esc(p.name)}</span><span>${p.duration.toFixed(1)}s</span><span>${p.clips} clip</span></div>
      <div class="ed-meta"><span class="ed-pill-real">Quay thật ${p.realPct.toFixed(0)}%</span><span class="ed-pill-sci">${p.assets} tư liệu</span></div>
    </a>`).join('')||'<p>Chưa có dự án hybrid nào. Tạo dự án đầu tiên ở trên.</p>'}</div>
  </div>`;
  $('#ed-create-btn').onclick=async()=>{
    const name=$('#ed-new-name').value.trim();
    if(!name){msg('Nhập tên dự án.');return}
    try{
      const p=await edJson('editor/projects',{name,title:$('#ed-new-title').value.trim()||name});
      location.hash='editor?name='+encodeURIComponent(p.name);
    }catch(e){msg(e.message)}
  };
}

function edRenderWorkbench(){
  const p=ed.proj;
  $('#ed-root').innerHTML=`<div class="ed-shell" tabindex="-1">
    <div class="ed-topbar">
      <a class="ed-back" href="#editor">← Dự án</a>
      <input class="ed-title-in" id="ed-title" value="${esc(p.title)}" aria-label="Tiêu đề dự án">
      <div class="ed-ratio" title="Tính trực tiếp từ khung hình trên track V1/V2">
        <div class="ed-ratio-bar"><i class="r" id="ed-bar-r"></i><i class="s" id="ed-bar-s"></i></div>
        <span class="ed-ratio-txt" id="ed-ratio-txt">Quay thật 0% · 2D 0%</span>
      </div>
      <span class="ed-save-state" id="ed-save-state">${ed.dirty?'Chưa lưu…':'Đã đồng bộ'}</span>
      <button id="ed-save-btn">Lưu</button>
      <button class="primary" id="ed-export-btn">Xuất MP4 thật →</button>
    </div>
    <div id="ed-banner"></div>
    <div class="ed-deck">
      <div class="ed-pane left">
        <div class="ed-tabs">
          <button class="${ed.tab==='assets'?'active':''}" data-tab="assets">Tư liệu (${p.assets.length})</button>
          <button class="${ed.tab==='lib'?'active':''}" data-tab="lib">Thư viện</button>
          <button class="${ed.tab==='music'?'active':''}" data-tab="music">Nhạc (${ed.library.music.length})</button>
        </div>
        <div class="ed-bin-body" id="ed-bin"></div>
      </div>
      <div class="ed-center">
        <div class="ed-stage-wrap" id="ed-stage">
          <div class="ed-stage-empty" id="ed-empty">Thêm video quay thật vào track V1<br>để xem trước 9:16 tại đây</div>
          <video id="ed-v1" playsinline muted hidden></video>
          <img id="ed-img1" alt="" hidden>
          <div class="ed-ov" id="ed-ov" hidden>
            <video id="ed-v2" playsinline muted hidden></video>
            <img id="ed-img2" alt="" hidden>
          </div>
          <div class="ed-stage-texts" id="ed-texts"></div>
        </div>
        <div class="ed-transport">
          <button id="ed-start" title="Về đầu">⏮</button>
          <button id="ed-stepb" title="Lùi 0.1s">-0.1s</button>
          <button id="ed-play" class="primary">▶ Phát</button>
          <button id="ed-stepf" title="Tiến 0.1s">+0.1s</button>
          <button id="ed-end" title="Đến cuối">⏭</button>
          <span class="ed-tc" id="ed-tc">00:00.00 / 00:00.00</span>
        </div>
      </div>
      <div class="ed-pane right">
        <div class="ed-pane-hd"><span>THUỘC TÍNH & XUẤT</span><button id="ed-add-text" title="Thêm chữ tại kim phát">+ Chữ</button></div>
        <div class="ed-insp-body" id="ed-insp"></div>
      </div>
    </div>
    <div class="ed-tl-bar">
      <button id="ed-split">✂ Cắt tại kim (S)</button>
      <button id="ed-del" class="danger">🗑 Xóa clip (Del)</button>
      <button id="ed-undo" ${ed.undo.length?'':'disabled'}>↶ Hoàn tác</button>
      <button id="ed-redo" ${ed.redo.length?'':'disabled'}>↷ Làm lại</button>
      <button id="ed-set-cover">🖼 Đặt bìa tại kim</button>
      <label class="ed-check" style="font-size:11px;color:#cfd5ee"><input type="checkbox" id="ed-snap" ${ed.snap?'checked':''}> Bắt dính</label>
      <div class="spacer"></div>
      <button id="ed-zout">−</button>
      <button id="ed-zfit">Vừa</button>
      <button id="ed-zin">+</button>
    </div>
    <div class="ed-tl-wrap">
      <div class="ed-tl-heads">
        <div class="ed-tl-head-ruler">TIMELINE</div>
        <div class="ed-tl-head"><i style="background:#f5b027"></i>T1 Chữ</div>
        <div class="ed-tl-head"><i style="background:#8b6eff"></i>V2 Minh họa</div>
        <div class="ed-tl-head"><i style="background:#22c58b"></i>V1 Chính</div>
        <div class="ed-tl-head"><i style="background:#27b5d4"></i>A1 Voice</div>
        <div class="ed-tl-head"><i style="background:#e05a8d"></i>A2 Nhạc</div>
      </div>
      <div class="ed-tl-scroll" id="ed-scroll">
        <div class="ed-tl-canvas" id="ed-canvas">
          <div class="ed-ruler" id="ed-ruler"></div>
          <div class="ed-lane" data-track="t1"></div>
          <div class="ed-lane" data-track="v2"></div>
          <div class="ed-lane" data-track="v1"></div>
          <div class="ed-lane" data-track="a1"></div>
          <div class="ed-lane" data-track="a2"></div>
          <div class="ed-playhead" id="ed-head"></div>
        </div>
      </div>
    </div>
  </div>`;

  $('#ed-title').oninput=e=>{ed.proj.title=e.target.value;edMarkDirty()};
  $('#ed-save-btn').onclick=()=>edSave(false);
  $('#ed-export-btn').onclick=edExport;
  $('#ed-start').onclick=()=>{ed.time=0;edSyncPreview(true);edMoveHead()};
  $('#ed-end').onclick=()=>{ed.time=edDur();edSyncPreview(true);edMoveHead()};
  $('#ed-stepb').onclick=()=>{ed.time=Math.max(0,ed.time-0.1);edSyncPreview(true);edMoveHead()};
  $('#ed-stepf').onclick=()=>{ed.time=Math.min(edDur(),ed.time+0.1);edSyncPreview(true);edMoveHead()};
  $('#ed-play').onclick=edTogglePlay;
  $('#ed-split').onclick=edSplitSelected;
  $('#ed-del').onclick=edDeleteSelected;
  $('#ed-undo').onclick=edUndo;
  $('#ed-redo').onclick=edRedo;
  $('#ed-add-text').onclick=edAddText;
  $('#ed-set-cover').onclick=()=>{ed.proj.coverTime=Number(ed.time.toFixed(2));edMarkDirty();edRenderInspector();msg('Đã chọn khung bìa ở '+edFmt(ed.proj.coverTime))};
  $('#ed-snap').onchange=e=>{ed.snap=e.target.checked};
  $('#ed-zin').onclick=()=>{ed.pps=Math.min(180,ed.pps*1.3);edRenderTimeline()};
  $('#ed-zout').onclick=()=>{ed.pps=Math.max(12,ed.pps/1.3);edRenderTimeline()};
  $('#ed-zfit').onclick=()=>{const w=($('#ed-scroll')?.clientWidth||800)-40;ed.pps=Math.max(12,Math.min(120,w/Math.max(12,edDur()+2)));edRenderTimeline()};
  all('.ed-tabs button').forEach(b=>b.onclick=()=>{ed.tab=b.dataset.tab;all('.ed-tabs button').forEach(x=>x.classList.toggle('active',x===b));edRenderBin()});
  edBindTimelineScrub();
  edRenderBin();edRenderTimeline();edRenderInspector();edUpdateRatio();edRenderBanner();edSyncPreview(true);
  window.onkeydown=e=>{
    if(page!=='editor'||!ed.proj)return;
    if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
    if(e.code==='Space'){e.preventDefault();edTogglePlay()}
    else if(e.key==='s'||e.key==='S'){edSplitSelected()}
    else if(e.key==='Delete'||e.key==='Backspace'){edDeleteSelected()}
    else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?edRedo():edUndo()}
    else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();edRedo()}
  };
}

function edRenderBanner(){
  const b=$('#ed-banner');if(!b||!ed.proj)return;
  const active=jobs.find(j=>j.editor===ed.proj.name&&['queued','running'].includes(j.state));
  if(active){
    b.innerHTML=`<div class="ed-export-banner"><span>⏳ Đang xuất video hybrid (${active.progress}%): ${esc(active.message)}</span><a href="#jobs">Xem tiến trình →</a></div>`;
    return;
  }
  const ex=ed.proj.lastExport;
  if(ex){
    const cls=ex.warnings?.length?'warn':'done';
    b.innerHTML=`<div class="ed-export-banner ${cls}"><span>${ex.warnings?.length?'⚠':'✓'} Xuất gần nhất: <strong>${esc(ex.video)}</strong> · ${ex.duration}s · ${ex.sizeMB} MB · Quay thật ${ex.realPct}%</span><span><a href="#library">Mở Thư viện →</a></span></div>`;
  }else b.innerHTML='';
}
function editorTick(){
  if(!ed.proj)return;
  edRenderBanner();
  const done=jobs.find(j=>j.editor===ed.proj.name&&j.id===ed.exportJobId&&j.state==='done');
  if(done){ed.exportJobId='';edJson('editor/projects/'+encodeURIComponent(ed.proj.name)).then(p=>{ed.proj.lastExport=p.lastExport;edRenderBanner();edRenderInspector();msg('Xuất MP4 hoàn tất: '+p.lastExport?.video)}).catch(()=>{})}
}

function edUpdateRatio(){
  if(!ed.proj)return;
  // Quick client-side estimate matching backend 10Hz sampler
  const d=edDur(),tr=ed.proj.tracks;let r=0,s=0;
  if(d>0){
    const dt=0.1,n=Math.ceil(d/dt);
    for(let i=0;i<n;i++){
      const t=(i+0.5)*dt;if(t>d)break;
      const top=[...tr.v2].reverse().find(c=>c.layout==='full'&&c.start<=t&&t<c.start+(c.out-c.in));
      const base=[...tr.v1].reverse().find(c=>c.start<=t&&t<c.start+(c.out-c.in));
      const a=top||base;
      if(a?.tag==='real')r+=dt;else if(a?.tag==='science')s+=dt;
    }
  }
  const rp=d?Math.round(r/d*100):0,sp=d?Math.round(s/d*100):0;
  const br=$('#ed-bar-r'),bs=$('#ed-bar-s'),tx=$('#ed-ratio-txt');
  if(br)br.style.width=rp+'%';if(bs)bs.style.width=sp+'%';
  if(tx)tx.textContent=`Quay thật ${rp}% · 2D ${sp}% · ${d.toFixed(1)}s`;
}

function edRenderBin(){
  const bin=$('#ed-bin');if(!bin||!ed.proj)return;
  const tabBtn=$('.ed-tabs button[data-tab="assets"]');if(tabBtn)tabBtn.textContent=`Tư liệu (${ed.proj.assets.length})`;
  if(ed.tab==='assets'){
    bin.innerHTML=`<div class="ed-upload-box">
      <div class="ed-upload-row">
        <select id="ed-up-tag" aria-label="Loại tư liệu">
          <option value="real">Quay thật (MP4)</option>
          <option value="science">Science 2D / AI</option>
          <option value="photo">Ảnh sản phẩm</option>
          <option value="voice">Giọng đọc (Voice)</option>
          <option value="music">Nhạc nền</option>
        </select>
        <button id="ed-up-btn" class="primary">+ Tải tệp</button>
      </div>
      <input id="ed-up-file" type="file" hidden multiple accept=".mp4,.mov,.mkv,.webm,.png,.jpg,.jpeg,.webp,.wav,.mp3,.m4a,.flac">
      <span style="font-size:11px;color:#8e96b8">Kéo vào đây hoặc bấm Tải tệp (MP4, ảnh, WAV/MP3)</span>
    </div>`+ed.proj.assets.map(a=>`<div class="ed-asset">
      <div class="ed-asset-th">${a.thumb?`<img src="${edUrl(ed.proj.name,'thumb/'+encodeURIComponent(a.thumb))}" alt="">`:a.kind==='audio'?'♫':'■'}</div>
      <div class="ed-asset-info">
        <strong title="${esc(a.name)}">${esc(a.name)}</strong>
        <div class="ed-asset-meta"><span class="ed-tag ${a.tag}">${ED_TAGS[a.tag]||a.tag}</span><span>${a.duration.toFixed(1)}s</span>${a.width?`<span>${a.width}×${a.height}</span>`:''}</div>
        <div class="ed-asset-btns">
          ${a.kind!=='audio'?`<button data-add="v1:${a.id}">+ V1</button><button data-add="v2:${a.id}">+ V2</button>`:''}
          ${a.kind!=='image'?`<button data-add="a1:${a.id}">+ Voice</button><button data-add="a2:${a.id}">+ Nhạc</button>`:''}
          <button data-del-asset="${a.id}" class="danger" title="Xóa tư liệu">×</button>
        </div>
      </div>
    </div>`).join('');
    $('#ed-up-btn').onclick=()=>$('#ed-up-file').click();
    $('#ed-up-file').onchange=e=>edUploadFiles(e.target.files);
    const box=$('.ed-upload-box');
    box.ondragover=e=>{e.preventDefault();box.style.borderColor='#8b6eff'};
    box.ondragleave=()=>{box.style.borderColor='#4a4e78'};
    box.ondrop=e=>{e.preventDefault();box.style.borderColor='#4a4e78';edUploadFiles(e.dataTransfer.files)};
    all('[data-add]').forEach(b=>b.onclick=()=>{const [tr,id]=b.dataset.add.split(':');edAddClip(tr,id)});
    all('[data-del-asset]').forEach(b=>b.onclick=async()=>{
      if(!confirm('Xóa tư liệu này và các clip đang dùng nó?'))return;
      try{ed.proj=await edJson('editor/projects/'+encodeURIComponent(ed.proj.name)+'/assets/'+b.dataset.delAsset+'/delete',{});ed.selected=null;edRenderBin();edRenderTimeline();edRenderInspector();edUpdateRatio();edSyncPreview(true)}catch(e){msg(e.message)}
    });
  }else if(ed.tab==='lib'){
    bin.innerHTML=ed.library.videos.map(v=>`<div class="ed-asset" style="grid-template-columns:1fr">
      <div class="ed-asset-info">
        <strong>${esc(v.name)} <span style="color:#9aa2c2">${v.version}</span></strong>
        <div class="ed-asset-meta"><span class="ed-tag ${v.skill==='science'?'science':'overlay'}">${esc(v.skill)}</span><span>${v.sizeMB} MB</span></div>
        <div class="ed-asset-btns"><button data-imp="${esc(v.skill)}|${esc(v.name)}|${esc(v.version)}" class="primary">+ Nhập làm lớp minh họa</button></div>
      </div>
    </div>`).join('')||'<p style="font-size:12px;color:#9aa2c2">Thư viện chưa có video nào.</p>';
    all('[data-imp]').forEach(b=>b.onclick=async()=>{
      const [sk,nm,vr]=b.dataset.imp.split('|');b.disabled=true;b.textContent='Đang nhập…';
      try{const r=await edJson('editor/projects/'+encodeURIComponent(ed.proj.name)+'/import-library',{skill:sk,name:nm,version:vr,tag:sk==='science'?'science':'overlay'});ed.proj=r.project;ed.tab='assets';all('.ed-tabs button').forEach(x=>x.classList.toggle('active',x.dataset.tab==='assets'));edRenderBin();msg('Đã nhập '+nm+' '+vr)}catch(e){msg(e.message);b.disabled=false;b.textContent='+ Nhập lại'}
    });
  }else{
    bin.innerHTML=`<p style="font-size:11px;color:#9aa2c2;margin:0">Mẹo: chọn bài khác nhau cho từng video, hoặc bỏ trống để ghép nhạc trend trên TikTok.</p>`+ed.library.music.map(m=>`<div class="ed-asset" style="grid-template-columns:1fr">
      <div class="ed-asset-info">
        <strong>♫ ${esc(m.name)}</strong>
        <div class="ed-asset-meta"><span class="ed-tag music">Nhạc nền</span><span>${m.sizeKB} KB</span></div>
        <div class="ed-asset-btns"><button data-mus="${esc(m.id)}">+ Nhập vào dự án</button></div>
      </div>
    </div>`).join('');
    all('[data-mus]').forEach(b=>b.onclick=async()=>{
      b.disabled=true;
      try{const r=await edJson('editor/projects/'+encodeURIComponent(ed.proj.name)+'/import-music',{id:b.dataset.mus});ed.proj=r.project;ed.tab='assets';all('.ed-tabs button').forEach(x=>x.classList.toggle('active',x.dataset.tab==='assets'));edRenderBin();msg('Đã thêm nhạc '+b.dataset.mus)}catch(e){msg(e.message);b.disabled=false}
    });
  }
}

async function edUploadFiles(fileList){
  const tag=$('#ed-up-tag')?.value||'real';
  for(const f of fileList){
    const fd=new FormData();fd.append('file',f);fd.append('tag',tag);
    msg('Đang tải '+f.name+'…');
    try{
      const res=await fetch('/api/editor/projects/'+encodeURIComponent(ed.proj.name)+'/upload',{method:'POST',body:fd,headers:{'X-Studio':db.token}});
      if(!res.ok)throw Error((await res.json().catch(()=>({}))).error||'Lỗi tải tệp.');
      const d=await res.json();ed.proj=d.project;edRenderBin();msg('Đã thêm '+f.name);
    }catch(e){msg(e.message)}
  }
}

function edAddClip(track,assetId){
  const a=edAsset(assetId);if(!a)return;
  edPushUndo();
  const list=ed.proj.tracks[track];
  let start=ed.time;
  if(track==='v1'){start=list.reduce((m,c)=>Math.max(m,c.start+(c.out-c.in)),0)}
  const base={id:edUid(),assetId:a.id,start:Number(start.toFixed(2)),in:0,out:Number(a.duration.toFixed(2))};
  if(track==='v1')Object.assign(base,{fit:'cover',volume:1,muted:false,tag:a.tag||'real',badge:''});
  else if(track==='v2')Object.assign(base,{fit:'contain',layout:'pip-tr',scale:0.42,opacity:1,volume:0,muted:true,tag:a.tag||'science',badge:a.tag==='science'?'Minh họa':''});
  else if(track==='a1')Object.assign(base,{volume:1,muted:false,loop:false,fadeOut:0.15});
  else if(track==='a2')Object.assign(base,{volume:0.16,muted:false,loop:true,fadeOut:1.2,out:Number(Math.max(a.duration,edDur()||a.duration).toFixed(2))});
  list.push(base);
  list.sort((x,y)=>x.start-y.start);
  ed.selected={track,id:base.id};
  edMarkDirty();edRenderTimeline();edRenderInspector();edUpdateRatio();edSyncPreview(true);
}

function edAddText(){
  edPushUndo();
  const s=Number(ed.time.toFixed(2)),c={id:edUid(),start:s,end:Number((s+2.5).toFixed(2)),text:'Ghi chú / phụ đề mới',style:'pill',y:0.78,size:48};
  ed.proj.tracks.t1.push(c);
  ed.selected={track:'t1',id:c.id};
  edMarkDirty();edRenderTimeline();edRenderInspector();edSyncPreview(true);
}

function edSplitSelected(){
  const loc=edClipLoc(ed.selected);if(!loc){msg('Chọn một clip để cắt.');return}
  const c=loc.clip,t=ed.time;
  if(loc.track==='t1'){
    if(t<=c.start+0.2||t>=c.end-0.2){msg('Đưa kim phát vào giữa clip chữ để cắt.');return}
    edPushUndo();const copy={...c,id:edUid(),start:Number(t.toFixed(2))};c.end=Number(t.toFixed(2));loc.list.push(copy);
  }else{
    const end=c.start+(c.out-c.in);
    if(t<=c.start+0.15||t>=end-0.15){msg('Đưa kim phát vào giữa clip để cắt.');return}
    edPushUndo();const splitIn=Number((c.in+(t-c.start)).toFixed(2));
    const copy={...c,id:edUid(),start:Number(t.toFixed(2)),in:splitIn};c.out=splitIn;loc.list.push(copy);
  }
  loc.list.sort((x,y)=>x.start-y.start);
  edMarkDirty();edRenderTimeline();edRenderInspector();edUpdateRatio();edSyncPreview(true);
}

function edDeleteSelected(){
  const loc=edClipLoc(ed.selected);if(!loc)return;
  edPushUndo();loc.list.splice(loc.idx,1);ed.selected=null;
  edMarkDirty();edRenderTimeline();edRenderInspector();edUpdateRatio();edSyncPreview(true);
}

function edApplySnapshot(json){
  const s=JSON.parse(json);
  ed.proj.tracks=s.tracks;ed.proj.title=s.title;ed.proj.coverTime=s.coverTime;ed.proj.aiDisclosure=s.aiDisclosure;
  const ti=$('#ed-title');if(ti)ti.value=ed.proj.title;
  edMarkDirty();edRenderTimeline();edRenderInspector();edUpdateRatio();edSyncPreview(true);
}
function edUndo(){
  if(!ed.undo.length)return;
  ed.redo.push(JSON.stringify({tracks:ed.proj.tracks,title:ed.proj.title,coverTime:ed.proj.coverTime,aiDisclosure:ed.proj.aiDisclosure}));
  edApplySnapshot(ed.undo.pop());
  $('#ed-undo').disabled=!ed.undo.length;$('#ed-redo').disabled=!ed.redo.length;
}
function edRedo(){
  if(!ed.redo.length)return;
  ed.undo.push(JSON.stringify({tracks:ed.proj.tracks,title:ed.proj.title,coverTime:ed.proj.coverTime,aiDisclosure:ed.proj.aiDisclosure}));
  edApplySnapshot(ed.redo.pop());
  $('#ed-undo').disabled=!ed.undo.length;$('#ed-redo').disabled=!ed.redo.length;
}

function edRenderTimeline(){
  const canvas=$('#ed-canvas');if(!canvas||!ed.proj)return;
  const dur=Math.max(15,edDur()+4),w=Math.ceil(dur*ed.pps);
  canvas.style.width=w+'px';
  const step=ed.pps>=70?1:ed.pps>=30?2:5;
  let rHtml='';
  for(let t=0;t<=dur;t+=step)rHtml+=`<div class="ed-tick" style="left:${t*ed.pps}px">${t}s</div>`;
  $('#ed-ruler').innerHTML=rHtml;
  for(const tid of ['t1','v2','v1','a1','a2']){
    const lane=$(`.ed-lane[data-track="${tid}"]`);if(!lane)continue;
    lane.innerHTML=(ed.proj.tracks[tid]||[]).map(c=>{
      const d=tid==='t1'?(c.end-c.start):(c.out-c.in);
      const a=tid==='t1'?null:edAsset(c.assetId);
      const lbl=tid==='t1'?c.text:(a?.name||tid.toUpperCase());
      const sel=ed.selected?.track===tid&&ed.selected?.id===c.id?'selected':'';
      const tagCls=tid==='v1'?(c.tag||'real'):'';
      return `<div class="ed-clip ${tid} ${tagCls} ${sel}" data-track="${tid}" data-id="${c.id}" style="left:${c.start*ed.pps}px;width:${Math.max(18,d*ed.pps)}px" title="${esc(lbl)} (${d.toFixed(1)}s)">
        <div class="ed-h l" data-edge="l"></div><span>${esc(lbl)}</span><div class="ed-h r" data-edge="r"></div>
      </div>`;
    }).join('');
  }
  all('.ed-clip').forEach(el=>el.onpointerdown=edStartDragClip);
  const u=$('#ed-undo'),r=$('#ed-redo');if(u)u.disabled=!ed.undo.length;if(r)r.disabled=!ed.redo.length;
  edMoveHead();
}

function edSnapTime(val,excludeId){
  if(!ed.snap)return Math.max(0,val);
  const th=8/ed.pps,pts=[0,ed.time];
  for(const k of ['v1','v2','t1','a1','a2'])for(const c of ed.proj.tracks[k]||[]){
    if(c.id===excludeId)continue;
    pts.push(c.start,k==='t1'?c.end:c.start+(c.out-c.in));
  }
  for(const p of pts)if(Math.abs(val-p)<th)return p;
  return Math.max(0,val);
}

function edStartDragClip(e){
  e.stopPropagation();
  const el=e.currentTarget,tid=el.dataset.track,id=el.dataset.id,edge=e.target.dataset.edge||'move';
  const loc=edClipLoc({track:tid,id});if(!loc)return;
  ed.selected={track:tid,id};
  all('.ed-clip.selected').forEach(x=>x.classList.remove('selected'));el.classList.add('selected');
  edRenderInspector();
  const c=loc.clip,x0=e.clientX,origStart=c.start,origIn=c.in,origOut=c.out,origEnd=c.end;
  const asset=tid==='t1'?null:edAsset(c.assetId);
  const maxDur=tid==='t1'?600:(asset?.kind==='image'?60:(c.loop?600:asset?.duration||60));
  let pushed=false;
  const onMove=ev=>{
    const dt=(ev.clientX-x0)/ed.pps;if(Math.abs(dt)<0.01)return;
    if(!pushed){edPushUndo();pushed=true}
    if(edge==='move'){
      c.start=Number(edSnapTime(origStart+dt,id).toFixed(2));
      if(tid==='t1')c.end=Number((c.start+(origEnd-origStart)).toFixed(2));
    }else if(edge==='l'){
      if(tid==='t1'){
        const ns=Math.min(origEnd-0.25,edSnapTime(origStart+dt,id));
        c.start=Number(ns.toFixed(2));
      }else{
        const ns=Math.max(0,Math.min(origStart+(origOut-origIn)-0.15,edSnapTime(origStart+dt,id)));
        const delta=ns-origStart;
        if(origIn+delta>=0){c.start=Number(ns.toFixed(2));c.in=Number((origIn+delta).toFixed(2))}
      }
    }else{
      if(tid==='t1'){c.end=Number(Math.max(origStart+0.25,edSnapTime(origEnd+dt,id)).toFixed(2))}
      else{const ne=Math.max(origStart+0.15,edSnapTime(origStart+(origOut-origIn)+dt,id));c.out=Number(Math.min(maxDur,origIn+(ne-origStart)).toFixed(2))}
    }
    const d=tid==='t1'?(c.end-c.start):(c.out-c.in);
    el.style.left=c.start*ed.pps+'px';el.style.width=Math.max(18,d*ed.pps)+'px';
    edUpdateRatio();edSyncPreview(true);
  };
  const onUp=()=>{
    window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);
    if(pushed){loc.list.sort((a,b)=>a.start-b.start);edMarkDirty();edRenderTimeline();edRenderInspector()}
  };
  window.addEventListener('pointermove',onMove);window.addEventListener('pointerup',onUp);
}

function edBindTimelineScrub(){
  const scrub=e=>{
    const rect=$('#ed-canvas').getBoundingClientRect();
    ed.time=Math.max(0,(e.clientX-rect.left)/ed.pps);
    edSyncPreview(true);edMoveHead();
  };
  $('#ed-ruler').onpointerdown=e=>{
    scrub(e);
    const mv=ev=>scrub(ev),up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up)};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);
  };
  all('.ed-lane').forEach(l=>l.onclick=e=>{if(e.target===l){ed.selected=null;all('.ed-clip.selected').forEach(x=>x.classList.remove('selected'));scrub(e);edRenderInspector()}});
}

function edMoveHead(){
  const h=$('#ed-head'),tc=$('#ed-tc');
  if(h)h.style.left=ed.time*ed.pps+'px';
  if(tc)tc.textContent=edFmt(ed.time)+' / '+edFmt(edDur());
}

function edTogglePlay(){
  if(ed.playing){edStop();return}
  if(edDur()<=0){msg('Thêm clip vào timeline trước khi phát.');return}
  if(ed.time>=edDur()-0.05)ed.time=0;
  ed.playing=true;ed.lastTs=performance.now();
  $('#ed-play').textContent='⏸ Dừng';
  const tick=now=>{
    if(!ed.playing)return;
    const dt=(now-ed.lastTs)/1000;ed.lastTs=now;
    ed.time+=dt;
    if(ed.time>=edDur()){ed.time=edDur();edStop();edSyncPreview(true);edMoveHead();return}
    edSyncPreview(false);edMoveHead();
    ed.raf=requestAnimationFrame(tick);
  };
  ed.raf=requestAnimationFrame(tick);
}

function edSyncPreview(seek){
  if(!ed.proj)return;
  const t=ed.time,tr=ed.proj.tracks;
  const v1c=[...tr.v1].reverse().find(c=>c.start<=t&&t<c.start+(c.out-c.in));
  const v1v=$('#ed-v1'),v1i=$('#ed-img1'),emp=$('#ed-empty');
  if(!v1c){
    v1v.hidden=true;v1v.pause();v1i.hidden=true;emp.hidden=false;ed.v1Key='';
  }else{
    emp.hidden=true;const a=edAsset(v1c.assetId),src=edUrl(ed.proj.name,'media/'+encodeURIComponent(a.file)),ct=v1c.in+(t-v1c.start);
    if(a.kind==='image'){
      v1v.hidden=true;v1v.pause();v1i.hidden=false;if(v1i.getAttribute('src')!==src)v1i.src=src;
      v1i.style.objectFit=v1c.fit==='contain'?'contain':'cover';
    }else{
      v1i.hidden=true;v1v.hidden=false;v1v.style.objectFit=v1c.fit==='contain'?'contain':'cover';
      v1v.muted=!!v1c.muted;v1v.volume=Math.min(1,v1c.volume??1);
      if(ed.v1Key!==src){v1v.src=src;ed.v1Key=src;v1v.currentTime=ct}
      else if(seek||Math.abs(v1v.currentTime-ct)>0.28)v1v.currentTime=ct;
      if(ed.playing&&v1v.paused)v1v.play().catch(()=>{});else if(!ed.playing&&!v1v.paused)v1v.pause();
    }
  }
  const v2c=[...tr.v2].reverse().find(c=>c.start<=t&&t<c.start+(c.out-c.in));
  const ov=$('#ed-ov'),v2v=$('#ed-v2'),v2i=$('#ed-img2');
  if(!v2c){ov.hidden=true;v2v.pause();ed.v2Key=''}
  else{
    ov.hidden=false;const a=edAsset(v2c.assetId),src=edUrl(ed.proj.name,'media/'+encodeURIComponent(a.file)),ct=v2c.in+(t-v2c.start);
    const L=v2c.layout||'pip-tr',sc=(v2c.scale||0.42)*100;
    ov.className='ed-ov'+(L.startsWith('pip')?' pip':'');ov.style.opacity=v2c.opacity??1;
    if(L==='full')ov.style.cssText='inset:0;opacity:'+(v2c.opacity??1);
    else if(L==='split-top')ov.style.cssText='left:0;right:0;top:0;height:50%;opacity:'+(v2c.opacity??1);
    else if(L==='split-bottom')ov.style.cssText='left:0;right:0;bottom:0;height:50%;opacity:'+(v2c.opacity??1);
    else ov.style.cssText=`top:6%;${L==='pip-tr'?'right:3%;left:auto':'left:3%;right:auto'};width:${sc}%;aspect-ratio:9/16;opacity:${v2c.opacity??1}`;
    if(a.kind==='image'){v2v.hidden=true;v2v.pause();v2i.hidden=false;if(v2i.getAttribute('src')!==src)v2i.src=src;v2i.style.objectFit=v2c.fit==='cover'?'cover':'contain'}
    else{
      v2i.hidden=true;v2v.hidden=false;v2v.style.objectFit=v2c.fit==='cover'?'cover':'contain';
      v2v.muted=!!v2c.muted;v2v.volume=Math.min(1,v2c.volume??0);
      if(ed.v2Key!==src){v2v.src=src;ed.v2Key=src;v2v.currentTime=ct}
      else if(seek||Math.abs(v2v.currentTime-ct)>0.28)v2v.currentTime=ct;
      if(ed.playing&&v2v.paused)v2v.play().catch(()=>{});else if(!ed.playing&&!v2v.paused)v2v.pause();
    }
  }
  // Text overlays + automatic disclosure badge preview
  const items=[];
  for(const c of tr.t1||[])if(c.start<=t&&t<c.end)items.push(`<div class="ed-txt-item ${esc(c.style)}" style="top:${(c.y||0.78)*100}%;font-size:${Math.max(10,Math.round((c.size||48)*0.22))}px">${esc(c.text)}</div>`);
  if(ed.proj.aiDisclosure){
    const bSrc=(v2c&&(v2c.tag==='science'||v2c.badge))?v2c:(v1c&&(v1c.tag==='science'||v1c.badge))?v1c:null;
    if(bSrc){const txt=bSrc.badge||'Minh họa 2D / AI';items.push(`<div class="ed-txt-item badge" style="top:6.5%">${esc(txt)}</div>`)}
  }
  $('#ed-texts').innerHTML=items.join('');

  // Sync audio tracks A1/A2
  const activeIds=new Set();
  for(const tid of ['a1','a2'])for(const c of tr[tid]||[]){
    const d=c.out-c.in;if(t<c.start||t>=c.start+d||c.muted||c.volume<=0)continue;
    const a=edAsset(c.assetId);if(!a)continue;
    activeIds.add(c.id);
    let el=ed.audioEls[c.id];
    if(!el){el=new Audio(edUrl(ed.proj.name,'media/'+encodeURIComponent(a.file)));ed.audioEls[c.id]=el}
    el.volume=Math.min(1,c.volume);
    const local=c.in+(t-c.start);const target=c.loop?(local%Math.max(0.1,a.duration)):local;
    if(seek||Math.abs(el.currentTime-target)>0.3)el.currentTime=target;
    if(ed.playing&&el.paused)el.play().catch(()=>{});else if(!ed.playing&&!el.paused)el.pause();
  }
  for(const [id,el] of Object.entries(ed.audioEls))if(!activeIds.has(id))el.pause();
}

function edRenderInspector(){
  const box=$('#ed-insp');if(!box||!ed.proj)return;
  const loc=edClipLoc(ed.selected);
  let html='';
  if(loc){
    const c=loc.clip,tid=loc.track;
    html+=`<div><strong style="color:#fff">Đang chọn: ${tid.toUpperCase()}</strong></div>`;
    if(tid==='t1'){
      html+=`<label>Nội dung<textarea id="i-text">${esc(c.text)}</textarea></label>
        <div class="ed-grid2"><label>Bắt đầu (s)<input id="i-start" type="number" step="0.1" value="${c.start}"></label><label>Kết thúc (s)<input id="i-end" type="number" step="0.1" value="${c.end}"></label></div>
        <label>Kiểu chữ<select id="i-style">${Object.entries(ED_TEXT_STYLES).map(([k,v])=>`<option value="${k}" ${c.style===k?'selected':''}>${v}</option>`).join('')}</select></label>
        <label>Vị trí dọc (${Math.round(c.y*100)}%)<input id="i-y" type="range" min="0.08" max="0.92" step="0.02" value="${c.y}"></label>
        <label>Cỡ chữ (${c.size}px)<input id="i-size" type="range" min="26" max="96" step="2" value="${c.size}"></label>`;
    }else{
      const a=edAsset(c.assetId);
      html+=`<div style="font-size:11px;color:#9aa2c2">${esc(a?.name||'')}</div>
        <div class="ed-grid2"><label>Bắt đầu (s)<input id="i-start" type="number" step="0.1" value="${c.start}"></label><label>Cắt đầu (s)<input id="i-in" type="number" step="0.1" value="${c.in}"></label></div>
        <div class="ed-grid2"><label>Cắt cuối (s)<input id="i-out" type="number" step="0.1" value="${c.out}"></label><label>Âm lượng (${Math.round((c.volume??1)*100)}%)<input id="i-vol" type="range" min="0" max="1.8" step="0.05" value="${c.volume??1}"></label></div>
        <label class="ed-check"><input id="i-muted" type="checkbox" ${c.muted?'checked':''}> Tắt tiếng clip</label>`;
      if(tid==='v1'||tid==='v2'){
        html+=`<div class="ed-grid2">
          <label>Phân loại<select id="i-tag"><option value="real" ${c.tag==='real'?'selected':''}>Quay thật</option><option value="science" ${c.tag==='science'?'selected':''}>Science 2D</option><option value="photo" ${c.tag==='photo'?'selected':''}>Ảnh</option></select></label>
          <label>Khung<select id="i-fit"><option value="cover" ${c.fit==='cover'?'selected':''}>Lấp đầy</option><option value="contain" ${c.fit==='contain'?'selected':''}>Vừa khung</option></select></label>
        </div>
        <label>Nhãn góc (tùy chọn)<input id="i-badge" maxlength="32" value="${esc(c.badge||'')}" placeholder="Minh họa / Quay thật"></label>`;
      }
      if(tid==='v2'){
        html+=`<label>Bố cục lớp phủ<select id="i-layout">${Object.entries(ED_LAYOUTS).map(([k,v])=>`<option value="${k}" ${c.layout===k?'selected':''}>${v}</option>`).join('')}</select></label>
          <label>Tỉ lệ PiP (${Math.round((c.scale||0.42)*100)}%)<input id="i-scale" type="range" min="0.22" max="0.85" step="0.02" value="${c.scale||0.42}"></label>
          <label>Độ mờ (${Math.round((c.opacity??1)*100)}%)<input id="i-opacity" type="range" min="0.2" max="1" step="0.05" value="${c.opacity??1}"></label>`;
      }
      if(tid==='a1'||tid==='a2'){
        html+=`<div class="ed-grid2"><label class="ed-check"><input id="i-loop" type="checkbox" ${c.loop?'checked':''}> Lặp nhạc</label><label>Fade cuối (s)<input id="i-fade" type="number" step="0.1" min="0" max="5" value="${c.fadeOut??0}"></label></div>`;
      }
    }
    html+=`<button class="danger" id="i-del">Xóa clip đang chọn</button><div class="ed-sep"></div>`;
  }else{
    html+=`<div style="font-size:11px;color:#9aa2c2">Chọn một clip trên timeline để chỉnh cắt gọt, âm lượng, PiP hoặc chữ.</div><div class="ed-sep"></div>`;
  }

  // Subtitles import + export settings
  const stats=ed.proj.stats||{warnings:[]};
  html+=`<div><strong style="color:#fff">Phụ đề & Xuất bản</strong></div>
    <button id="ed-sub-btn">+ Nhập phụ đề (.srt / timeline.json / words.js)</button>
    <input id="ed-sub-file" type="file" hidden accept=".srt,.json,.js,.txt">
    <label>Giây lấy ảnh bìa (khuyên dùng cảnh quay thật)<input id="ed-cov-t" type="number" step="0.1" min="0" value="${ed.proj.coverTime||0}"></label>
    <label class="ed-check"><input id="ed-ai-badge" type="checkbox" ${ed.proj.aiDisclosure!==false?'checked':''}> Tự gắn nhãn “Minh họa 2D / AI” cho đoạn Science</label>`;
  if(stats.warnings?.length)html+=`<div class="ed-warn-box">${stats.warnings.map(esc).join('<br>')}</div>`;
  if(ed.proj.lastExport?.dedup){
    const d=ed.proj.lastExport.dedup;
    html+=`<div class="${d.warnings?.length?'ed-warn-box':'ed-ok-box'}"><strong>Kiểm tra trùng với output/science (${d.compared} video)</strong><br>Bìa cosine max: ${d.maxCoverCosine} · Kết Edge NCC max: ${d.maxEndingEdgeNcc}${d.warnings?.length?'<br>'+d.warnings.map(esc).join('<br>'):'<br>Không vượt ngưỡng lặp.'}</div>`;
  }
  box.innerHTML=html;

  if(loc){
    const c=loc.clip,bind=(id,fn)=>{const el=$(id);if(el)el.oninput=el.onchange=()=>{fn(el);edMarkDirty();edRenderTimeline();edUpdateRatio();edSyncPreview(true)}};
    bind('#i-text',el=>c.text=el.value);
    bind('#i-start',el=>{const d=c.end-c.start;c.start=Math.max(0,+el.value||0);if(loc.track==='t1')c.end=Number((c.start+d).toFixed(2))});
    bind('#i-end',el=>c.end=Math.max(c.start+0.2,+el.value||c.start+1));
    bind('#i-style',el=>c.style=el.value);
    bind('#i-y',el=>c.y=+el.value);
    bind('#i-size',el=>c.size=+el.value);
    bind('#i-in',el=>c.in=Math.max(0,+el.value||0));
    bind('#i-out',el=>c.out=Math.max(c.in+0.1,+el.value||c.in+1));
    bind('#i-vol',el=>c.volume=+el.value);
    bind('#i-muted',el=>c.muted=el.checked);
    bind('#i-tag',el=>c.tag=el.value);
    bind('#i-fit',el=>c.fit=el.value);
    bind('#i-badge',el=>c.badge=el.value);
    bind('#i-layout',el=>c.layout=el.value);
    bind('#i-scale',el=>c.scale=+el.value);
    bind('#i-opacity',el=>c.opacity=+el.value);
    bind('#i-loop',el=>c.loop=el.checked);
    bind('#i-fade',el=>c.fadeOut=Math.max(0,+el.value||0));
    $('#i-del').onclick=edDeleteSelected;
  }
  $('#ed-cov-t').onchange=e=>{ed.proj.coverTime=Math.max(0,+e.target.value||0);edMarkDirty()};
  $('#ed-ai-badge').onchange=e=>{ed.proj.aiDisclosure=e.target.checked;edMarkDirty();edSyncPreview(true)};
  $('#ed-sub-btn').onclick=()=>$('#ed-sub-file').click();
  $('#ed-sub-file').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    const fd=new FormData();fd.append('file',f);
    try{
      const res=await fetch('/api/editor/projects/'+encodeURIComponent(ed.proj.name)+'/subtitles',{method:'POST',body:fd,headers:{'X-Studio':db.token}});
      if(!res.ok)throw Error((await res.json().catch(()=>({}))).error||'Lỗi nhập phụ đề.');
      const d=await res.json();ed.proj=d.project;edRenderTimeline();edSyncPreview(true);msg(`Đã thêm ${d.added} dòng phụ đề vào T1.`);
    }catch(err){msg(err.message)}finally{e.target.value=''}
  };
}

async function edExport(){
  if(!ed.proj)return;
  if(edDur()<0.2){msg('Thêm ít nhất 1 clip vào timeline trước khi xuất.');return}
  await edSave(true);
  const btn=$('#ed-export-btn');btn.disabled=true;
  try{
    const r=await edJson('editor/projects/'+encodeURIComponent(ed.proj.name)+'/export',{});
    ed.exportJobId=r.id;msg('Đã đưa tác vụ xuất MP4 thật vào hàng đợi.');await poll();edRenderBanner();
  }catch(e){msg(e.message)}finally{btn.disabled=false}
}
