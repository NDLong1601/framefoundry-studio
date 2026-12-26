// Wrapper for an existing custom or stock build copied to scenes.js.
import {build as scenes} from './scenes.js'
import {typography} from './motion-type.js'

export async function build(ctx){
 const paint=await scenes(ctx)
 const overlay=typography(ctx)
 return frame=>{
  paint(frame)
  overlay(frame)
 }
}
