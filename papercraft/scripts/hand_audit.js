// Probe both hands, including the holder. Mesh-local tests avoid the empty
// corners of rotated world boxes. Ignore transparent pixels on cutout cards.
const alphaCache = new WeakMap();
function solid(mesh, pt, bounds) {
    const image = mesh.material?.map?.image;
    if (!image?.getContext || !mesh.material.alphaTest) return true;
    if (!alphaCache.has(image)) alphaCache.set(image,
        image.getContext('2d').getImageData(0,0,image.width,image.height).data);
    const pixel = (v, n) => Math.max(0,Math.min(n-1,Math.floor(v*n)));
    const uv = bounds.getParameter(pt.clone().setZ(bounds.min.z), new Vector3());
    const x = pixel(uv.x,image.width), y = pixel(1-uv.y,image.height);
    return alphaCache.get(image)[4*(y*image.width+x)+3] >= 255*mesh.material.alphaTest;
}

function inspectHands(actor, item) {
    const probes = [];
    for (const {hand, joints, fore, s} of actor.a.limbs) {
        const side = s < 0 ? 'L' : 'R';
        const scale = hand.getWorldScale(new Vector3()).x;
        const add = (name,point,r) => probes.push([side+' '+name,point,r*scale]);
        const center = hand.getWorldPosition(new Vector3());
        add('palm',center,.085);
        for(const sign of [-1,1])
            add('palm',hand.localToWorld(new Vector3(.087*sign,0,0)),.064);
        for (const [base,tip] of joints) {
            add('finger',base.getWorldPosition(new Vector3()),.032);
            add('finger',tip.getWorldPosition(new Vector3()),.034);
            add('finger',tip.localToWorld(new Vector3(0,.061,0)),.032);
        }
        for (const f of [.2,.4,.6,.8])
            add('forearm',fore.getWorldPosition(new Vector3()).lerp(center,f),.095);
    }
    const hits = new Set();
    item.traverseVisible(mesh=>{
        if (!mesh.isMesh) return;
        const geo=mesh.geometry;
        if (!geo.boundingBox) geo.computeBoundingBox();
        const bounds=geo.boundingBox, inverse=new Matrix4().copy(mesh.matrixWorld).invert();
        const scale=mesh.getWorldScale(new Vector3());
        if(Math.min(scale.x,scale.y,scale.z)<.01) return;
        for(const [part,point,r] of probes) {
            const local=point.clone().applyMatrix4(inverse);
            const gap=bounds.clampPoint(local,new Vector3()).sub(local).multiply(scale).length();
            if (gap < r-.014 && solid(mesh,local,bounds)) hits.add(part);
        }
    });
    return hits;
}

// Check the settled part of a gesture, never a transition into another pose.
const waves = new Map();
function inspectPose(actor,t,on) {
    const act = poses.findLast(a=>a.id===actor.id && a.t<=t && a.pose);
    if(!act || t<act.t+(act.dur??.28)) return;
    const pose=act.pose;
    const warn=(side,reason)=>on(['pose',actor.id,side,reason].join('|'),
        'pose',actor.id,side+' '+reason,0);
    for (const [i,{hand,joints,fore}] of actor.a.limbs.entries()) {
        const side=i?'R':'L';
        if(held.some(n=>{
            const g=n.userData.grasp;
            return g.by===actor.id && g.hand===side && t>=g.take-.43 && t<g.put+.43;
        })) continue;
        const center=hand.getWorldPosition(new Vector3());
        const axis=new Vector3(0,1,0).applyQuaternion(hand.quaternion);
        const arm=hand.position.clone().sub(fore.position).normalize();
        if(axis.dot(arm)<-.62) warn(side,'wrist bent backwards');
        if(pose==='idle' && new Vector3(0,0,1).applyQuaternion(hand.quaternion).z>.85)
            warn(side,'palm facing out at rest');
        if(pose==='wave' && i===1 && t-act.t<1.45) {
            const wave=waves.get(act) ?? {q:hand.quaternion.clone(),range:0,start:t};
            waves.set(act,wave);
            wave.range=Math.max(wave.range,wave.q.angleTo(hand.quaternion));
            if(t-wave.start>.45 && wave.range<.1) warn(side,'wave has no swing');
        }
        if(pose==='pointDown' && i===0) {
            if(joints[1][0].rotation.x>.35 || joints[2][0].rotation.x<1)
                warn(side,'index not isolated');
            const tip=joints[1][1].localToWorld(new Vector3(0,.082,0));
            const delta=tip.clone().sub(p.camera.position);
            const sight=new Raycaster(p.camera.position,delta.clone().normalize(),p.camera.near,delta.length()-.04);
            if(tip.clone().project(p.camera).y>=center.project(p.camera).y) warn(side,'not pointing down');
            for(const obj of products) {
                if(!shown(obj)) continue;
                const blocked=sight.intersectObject(obj,true).some(({object,point})=>{
                    if(!object.isMesh || !shown(object)) return false;
                    if(!object.geometry.boundingBox) object.geometry.computeBoundingBox();
                    return solid(object,object.worldToLocal(point),object.geometry.boundingBox);
                });
                if(blocked) {warn(side,'index hidden by product');break;}
            }
        }
    }
}
