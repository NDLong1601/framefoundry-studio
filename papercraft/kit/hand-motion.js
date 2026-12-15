import { Euler, Quaternion, Vector3 } from 'three';
import { ease } from './expression.js';
import { library } from './identity.js';

// Pitch, yaw, roll in the actor frame, finger shape, forearm alignment.
function style(pose, s, age) {
  const rest = [.06, -s*1.32, -s*2.97, 'relax', .18];
  const active = s > 0 ? 'R' : 'L';
  if (pose === 'present'+active) return [-1.24,-s*.2,-s*1.73,'open',.12];
  if (pose === 'reach'+active) return [.38,-s*.6,-s*1.93,'open',.48];
  if (pose === 'pointDown' && s < 0) return [.45,.8,2.55,'point',.06];
  if (pose === 'wave' && s > 0) {
    const wave = Math.sin(age*13)*ease(age,0,.3)*(1-ease(age,1,1.46));
    return [0,-.18,-.28+.36*wave,'open',.08];
  }
  if (pose === 'inspectHand') return s>0 ? [-.68,-2.72,-.75,'open',.12] : [-.93,.07,-1.78,'relax',.28];
  if (pose === 'talk' && s>0) return [-.94,-.64,-1.17+.13*Math.sin(age*6),'relax',.32];
  if (pose === 'shy') return s>0 ? [-.3,-2.4,.4,'relax',.23] : [-.6,.5,-1.8,'relax',.35];
  if (pose === 'clasp') return [-.3,-s*1.55,0,'relax',.08];
  if (pose === 'recoil') return [.12,-s*.66,-s*.44,'open',.35];
  if (pose === 'cheer'||pose === 'flex') return [-.03,-s*.85,-s*.38,'wrap',.55];
  if (pose === 'lift') return [-.61,-s*1.04,-s*.46,'open',.45];
  if (pose === 'lower') return [.65,-s*.96,-s*2.44,'relax',.56];
  return rest;
}
const rotation = ([x,y,z]) => new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ'));
export function handTrack(p, cues, t, i) {
  const side = i ? 'R' : 'L', s = i ? 1 : -1;
  let config = style(p.pose,s,t), q = rotation(config), follow = config[4], grip = library.grips[config[3]];
  for (const a of [p,...cues]) {
    const age = a===p ? t : t-a.t;
    if (age<0) break;
    const u = a===p ? 1 : ease(age,0,a.dur??.28);
    const angles = ['pitch','palm','wrist'].map(key=>a[key+side]);
    const manual = angles.some(v=>v!==undefined);
    if (a.pose || manual) {
      const next = a.pose ? style(a.pose,s,age) : [...config];
      angles.forEach((v,j)=>{ if(v!==undefined) next[j]=v; });
      if(manual) next[4]=0;
      config=next;
      q.slerp(rotation(next),u);
      follow += (next[4]-follow)*u;
    }
    const shape=a['grip'+side] ?? (a.pose ? config[3] : null);
    if(shape) {
      const target=Array.isArray(shape)?shape:library.grips[shape];
      grip=grip.map((v,j)=>v+(target[j]-v)*u);
    }
  }
  return {q,follow,grip};
}

export function constrainHand(m,i,amount,angles) {
  const track=m.tracks?.[i];
  if(!track) return;
  track.q.slerp(rotation(angles),amount);
  track.follow*=1-amount;
}

export function orientHand(hand,track,elbow,wrist) {
  const axis = new Vector3(0,1,0).applyQuaternion(track.q);
  const arm = wrist.clone().sub(elbow).normalize();
  const correction = new Quaternion().setFromUnitVectors(axis,arm);
  // Limit correction to preserve the authored gesture during elbow pole changes.
  const angle = correction.angleTo(new Quaternion());
  hand.quaternion.copy(track.q).premultiply(new Quaternion().slerp(correction,
    Math.min(track.follow,.48/Math.max(.001,angle))));
}
