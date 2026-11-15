import test from 'node:test';import assert from 'node:assert/strict';
import {GOALS,collideGoals} from '../.test/src/goals.js';
import {createState,serve,step} from '../.test/src/simulation.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} vs ${b}`);
test('back mesh reflects angled shots and absorbs normal and tangential energy at both ends',()=>{
 for(const [i,g] of GOALS.entries()){
  const sign=i===0?1:-1,p={x:200,y:g.back-sign*6,vx:80,vy:sign*200};
  collideGoals(p);near(p.vx,64);near(p.vy,-sign*50);
  assert.ok(Math.hypot(p.vx,p.vy)<Math.hypot(80,200));
 }
});
test('side net reflects against the surface normal and separating contacts do not bounce again',()=>{
 const p={x:151,y:45,vx:200,vy:40};collideGoals(p);near(p.vx,-50);near(p.vy,32);
 const velocity={vx:p.vx,vy:p.vy};collideGoals(p);near(p.vx,velocity.vx);near(p.vy,velocity.vy);
});
test('posts rebound more strongly than soft netting',()=>{
 const p={x:157,y:62,vx:0,vy:-200};collideGoals(p);near(p.vy,130);assert.ok(p.y>=63);
});
test('fast back and side shots cannot pass through a net or score at either end',()=>{
 for(const [i,g] of GOALS.entries())for(const side of ['back','left','right']){
  const s=createState();serve(s);s.players=[];
  s.puck=side==='back'?{x:200,y:i===0?23:697,vx:0,vy:i===0?520:-520}:
   {x:side==='left'?140:260,y:i===0?45:675,vx:side==='left'?520:-520,vy:0};
  for(let tick=0;tick<90;tick++)step(s,[]);
  assert.deepEqual(s.score,[0,0]);assert.equal(s.phase,'playing');
 }
});
test('a puck already inside or entering from behind cannot become a goal',()=>{
 for(const [i,g] of GOALS.entries()){
  const s=createState();serve(s);s.players=[];
  s.puck={x:200,y:g.line+(i===0?-3:3),vx:0,vy:i===0?-100:100};
  for(let tick=0;tick<10;tick++)step(s,[]);
  assert.deepEqual(s.score,[0,0]);
 }
});
test('valid front shots still count once at both ends',()=>{
 for(const [i,g] of GOALS.entries()){
  const s=createState();serve(s);s.players=[];s.puck={x:200,y:g.line+(i===0?20:-20),vx:0,vy:i===0?-520:520};
  for(let tick=0;tick<20&&s.phase==='playing';tick++)step(s,[]);
  assert.equal(s.score[i],1);assert.equal(s.phase,'goal');
 }
});
