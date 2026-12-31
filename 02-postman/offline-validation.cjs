const assert=require('node:assert/strict'),fs=require('node:fs');
const c=JSON.parse(fs.readFileSync('ParaBank.postman_collection.json'));
function expect(actual, label=''){
 let negate=false;
 const chain={};
 const check=(ok)=>{assert.ok(negate?!ok:ok,label||String(actual));negate=false;return chain};
 for (const p of ['to','be','and','at']) Object.defineProperty(chain,p,{get(){return chain}});
 Object.defineProperty(chain,'not',{get(){negate=!negate;return chain}});
 Object.defineProperty(chain,'empty',{get(){return check(actual?.length===0)}});
 Object.defineProperty(chain,'exist',{get(){return check(actual!==undefined&&actual!==null)}});
 chain.equal=(v)=>check(actual===v);
 chain.an=chain.a=(t)=>check(t==='array'?Array.isArray(actual):t==='object'?actual!==null&&typeof actual==='object'&&!Array.isArray(actual):typeof actual===t);
 chain.include=(v)=>check(actual.includes(v));
 chain.match=(r)=>check(r.test(actual));
 chain.above=(n)=>check(actual>n);
 chain.below=(n)=>check(actual<n);
 chain.least=(n)=>check(actual>=n);
 return chain;
}
class Skip extends Error{}
function run(variant){
 const vars=new Map([['baseUrl','https://parabank.parasoft.com/parabank/services/bank'],['username','fake'],['password','fake'],['amount','1.00'],['stage','blocked'],['ownDemoAccountsOnly','YES']]);
 const local=new Map();
 const acct=(id,balance,customerId=111)=>({id,customerId,balance,type:id===501?'CHECKING':'SAVINGS'});
 const fixtures=[{id:111,firstName:'Fake',lastName:'User'},[acct(501,100),acct(502,10)],acct(501,100),acct(502,10),[{id:11,accountId:501,type:'Credit',date:'2026-12-01',description:'Fund',amount:100}],'Successfully transferred $1.00 from account #501 to account #502',[acct(501,99),acct(502,11)]];
 if(variant==='wrong-owner') fixtures[1][1].customerId=999;
 if(variant==='wrong-balance') fixtures[6][1].balance=10;
 if(variant==='not-approved') vars.set('ownDemoAccountsOnly','NO');
 if(variant==='missing-stage') vars.set('stage','done');
 if(variant==='non-demo-url') vars.set('baseUrl','https://example.com/');
 const failures=[],sent=[];
 let halted=false;
 for(let j=0;j<c.item.length;j++){
   if(halted) break;
   let item=c.item[j]; const response=fixtures[j];
   const pm={environment:{get:k=>vars.get(k),set:(k,v)=>vars.set(k,v),unset:k=>vars.delete(k)},variables:{set:(k,v)=>local.set(k,v)},response:{code:200,responseTime:100,json:()=>response,text:()=>String(response)},expect,test:(name,fn)=>{try{fn()}catch(e){failures.push([j,name,e.message])}},execution:{skipRequest(){throw new Skip()},setNextRequest(n){if(n===null)halted=true}}};
   if(variant==='missing-stage'&&j===2) vars.set('stage','blocked');
   try{new Function('pm','console',item.event[0].script.exec.join('\n'))(pm,{warn(){}})}catch(e){if(e instanceof Skip)continue;throw e;}
   sent.push(j);new Function('pm','console',item.event[1].script.exec.join('\n'))(pm,console);
 }
 return {sent,failures,stage:vars.get('stage')}
}
let out=run('happy');assert.equal(out.sent.length,7);assert.equal(out.failures.length,0);assert.equal(out.stage,'done');
out=run('wrong-owner');assert.ok(out.failures.length>0);assert.ok(!out.sent.includes(5));assert.equal(out.stage,'blocked');
out=run('wrong-balance');assert.ok(out.failures.length>0);assert.equal(out.stage,'blocked');
out=run('not-approved');assert.equal(out.sent.length,0);
out=run('missing-stage');assert.ok(!out.sent.includes(5));
out=run('non-demo-url');assert.equal(out.sent.length,0);
console.log('Synthetic sandbox-logic checks: 6/6 passed (happy chain, wrong owner blocked, final balance mismatch failed, no opt-in blocked, lost stage blocked, non-demo URL blocked).');
console.log('Used a small fake pm/Chai-compatible test harness with entirely fictional response objects. This is not the real Postman runtime, a live API result, or a Collection Runner screenshot.');
