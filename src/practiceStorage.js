import {client} from './shared';
import {isCorrect} from '../shared/practiceBank';
const storageKey='geomath.practice.v1';
let syncing=null;
function read(){
  try{return JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{return []}
}
function write(records){localStorage.setItem(storageKey,JSON.stringify(records))}
function identifier(){return globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)}
function record(kind,payload,extra={}){
  const clientId=identifier(),entry={kind,payload:{...payload,clientId},...extra,date:new Date().toISOString(),sent:false};
  write([...read(),entry]);return entry;
}
export function recordAttempt(student,question,answer,attempt){
  const correct=isCorrect(question,answer);
  record('practice-attempts',{student,question:question.id,answer,attempt},{correct});
  return correct;
}
export function recordSession(payload){record('practice',payload)}
export function flushPractice(){
  if(syncing)return syncing;
  syncing=(async()=>{
    let changed=false;
    const pending=read().filter(r=>!r.sent);
    if(!pending.length)return false;
    try{
      const capability=await client.get('/practice-capabilities');
      if(capability.data.version!==1)return false;
    }catch{return false}
    const blocked=new Set();
    for(const entry of pending){
      if(blocked.has(entry.kind))continue;
      try{
        const response=await client.post('/'+entry.kind,entry.payload);
        const records=read(),current=records.find(r=>r.payload.clientId===entry.payload.clientId);
        if(current){current.sent=true;current.serverId=response.data.id;write(records);changed=true}
      }catch{blocked.add(entry.kind)}
    }
    return changed;
  })().finally(()=>{syncing=null});
  return syncing;
}
export function pendingPracticeCount(student){
  return read().filter(r=>!r.sent&&r.payload.student===student).length;
}
export function withLocalPractice(data){
  const attempts=[...(data.attempts||[])],practice=[...(data.practice||[])];
  for(const r of read()){
    const list=r.kind==='practice'?practice:attempts;
    const i=list.findIndex(x=>x.clientId===r.payload.clientId||r.serverId&&x.id===r.serverId);
    const item={...r.payload,correct:r.correct,date:r.date,id:r.serverId||r.payload.clientId};
    if(i<0)list.push(item);else list[i]={...list[i],...item};
  }
  return {...data,attempts,practice};
}
