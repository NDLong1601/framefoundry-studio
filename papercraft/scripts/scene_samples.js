/** Sample transforms before post-processing. A camera move must not count as acting. */
async ({shots, fps, duration}) => {
  const {Vector2, Vector3, Raycaster} = await import('three');
  const p = window.__papercraft, camera = p.camera;
  const roots = new Map(), rigs = new Map(), pixels = new Map();
  p.scene.traverse(n => {
    if (n.userData.filmPropId) roots.set(n.userData.filmPropId, n);
    if (n.userData.actor) rigs.set(n.name.slice(6), n);
  });
  const ray = new Raycaster();
  function solid(hit) {
    const m = Array.isArray(hit.object.material)
      ? hit.object.material[hit.face?.materialIndex ?? 0] : hit.object.material;
    if (!m?.visible || m.opacity < .5) return false;
    const map = m.map;
    if (!m.alphaTest || !map?.image || !hit.uv) return true;
    if (!pixels.has(map)) {
      const {width:w,height:h} = map.image;
      const ctx = new OffscreenCanvas(w,h).getContext('2d');
      ctx.drawImage(map.image,0,0);
      pixels.set(map, {w,h,data:ctx.getImageData(0,0,w,h).data});
    }
    const {w,h,data} = pixels.get(map);
    const uv = map.transformUv(hit.uv.clone());
    const x = Math.max(0,Math.min(w-1,Math.floor(uv.x*w)));
    const y = Math.max(0,Math.min(h-1,Math.floor(uv.y*h)));
    return data[4*(x+y*w)+3] >= 255*m.alphaTest;
  }
  function coverage(meshes, scene) {
    let left=1, right=-1, bottom=1, top=-1;
    const v = new Vector3();
    for (const mesh of meshes) {
      const geom=mesh.geometry;
      if (!geom.boundingBox) geom.computeBoundingBox();
      const bounds=geom.boundingBox;
      for (let i=0;i<8;i++) {
        v.set((i&1?bounds.max:bounds.min).x,(i&2?bounds.max:bounds.min).y,
              (i&4?bounds.max:bounds.min).z).applyMatrix4(mesh.matrixWorld).project(camera);
        if (v.z < -1 || v.z > 1) continue;
        left=Math.min(left,v.x); right=Math.max(right,v.x);
        bottom=Math.min(bottom,v.y); top=Math.max(top,v.y);
      }
    }
    if (left>=right || bottom>=top) return {height:0, visible:0, hits:0};
    let hits=0, visible=0;
    const own=new Set(meshes);
    for(let y=0;y<7;y++) for(let x=0;x<5;x++) {
      const u=left+(right-left)*(x+.5)/5, v=bottom+(top-bottom)*(y+.5)/7;
      ray.setFromCamera(new Vector2(u,v),camera);
      ray.near=camera.near;
      ray.far=camera.far;
      const hit=ray.intersectObjects(meshes,false).find(solid);
      if (!hit) continue;
      hits++;
      if (Math.abs(u)>1 || Math.abs(v)>1) continue;
      ray.far=hit.distance-.012;
      if (!ray.intersectObjects(scene,false).some(h=>!own.has(h.object) && solid(h))) visible++;
    }
    return {height: Math.max(0,Math.min(1,top)-Math.max(-1,bottom))/2,
            visible: hits ? visible/hits : 0, hits};
  }
  function pose(rig) {
    const {limbs,head,torso}=rig.userData.actor;
    const xyz = node=>node.getWorldPosition(new Vector3()).toArray();
    return [...xyz(rig), ...rig.quaternion.toArray(), ...head.quaternion.toArray(),
      ...torso.quaternion.toArray(), ...limbs.flatMap(({hand,foot})=>
        [...hand.position.toArray(),...hand.quaternion.toArray(),...foot.position.toArray()])];
  }
  const frames=[];
  // This disposable page only needs scene matrices and the real film clock.
  p.post.render=()=>{};
  p.restart();
  for(let i=0;i<duration*fps;i++) {
    const t=i/fps;
    p.step(i?t+1e-8-p.time:0,30);
    const k=shots.findLastIndex(s=>s.start<=t);
    if (k<0 || t>=shots[k].end) continue;
    const shot=shots[k];
    p.scene.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    const scene=[];
    p.scene.traverseVisible(n=>{if(n.isMesh) scene.push(n);});
    const subjects={};
    for(const id of shot.subjects) {
      const root=roots.get(id);
      if (!root) throw Error('Unknown subject '+id);
      const meshes=[];
      root.traverseVisible(n=>{if(n.isMesh) meshes.push(n);});
      const info=coverage(meshes,scene);
      if (rigs.has(id)) info.pose=pose(rigs.get(id));
      subjects[id]=info;
    }
    frames.push({t,k,subjects});
  }
  return frames;
}
