const test = require("node:test");
const assert = require("node:assert/strict");
const {createCookingMode} = require("../src/site/scripts/recipe-wake-lock.js");
class Sentinel extends EventTarget {
  released = false;
  async release() { this.released = true; this.dispatchEvent(new Event("release")); }
}
function setup(request) {
  let visible=true,state, calls=0;
  const locks=[];
  const controller=createCookingMode({request:async type=>{assert.equal(type,"screen");calls++;if(request)return request();const s=new Sentinel();locks.push(s);return s;},visible:()=>visible,render:s=>{state=s}});
  return {controller,locks,get state(){return state},get calls(){return calls},setVisible(v){visible=v;return controller.onVisibility()}};
}
test("starts off; explicit activation and release",async()=>{
  const t=setup(); assert.equal(t.calls,0); assert.equal(t.state.wanted,false);
  await t.controller.setWanted(true);assert.equal(t.state.active,true);
  await t.controller.setWanted(false);assert.equal(t.state.active,false);assert.equal(t.locks[0].released,true);
});
test("hidden tab releases, returning reacquires; leaving stops",async()=>{
  const t=setup();await t.controller.setWanted(true);await t.setVisible(false);
  assert.equal(t.state.active,false);assert.equal(t.state.wanted,true);
  await t.setVisible(true);assert.equal(t.calls,2);assert.equal(t.state.active,true);
  t.controller.onPageHide();t.controller.onPageShow();await t.setVisible(true);
  assert.equal(t.calls,2);assert.equal(t.state.wanted,false);
});
test("system release is reported, not immediately retried",async()=>{
  const t=setup();await t.controller.setWanted(true);await t.locks[0].release();
  assert.equal(t.state.active,false);assert.ok(t.state.failure);assert.equal(t.calls,1);
});
test("denied request does not report active",async()=>{
  const t=setup(()=>Promise.reject(new Error("NotAllowedError")));await t.controller.setWanted(true);
  assert.equal(t.state.active,false);assert.ok(t.state.failure);
});
test("late result after switch off is released and no duplicate request",async()=>{
  let resolve;const sentinel=new Sentinel();const t=setup(()=>new Promise(r=>resolve=r));
  const pending=t.controller.setWanted(true);await Promise.resolve();
  await t.controller.setWanted(true);assert.equal(t.calls,1);
  await t.controller.setWanted(false);resolve(sentinel);await pending;
  assert.equal(sentinel.released,true);assert.equal(t.state.active,false);
});
