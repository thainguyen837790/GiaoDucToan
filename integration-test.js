import assert from 'node:assert/strict';
const base=process.env.TEST_API_URL||'http://127.0.0.1:3001/api';
async function request(path,method='GET',body){
  const response=await fetch(base+path,{method,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  const data=await response.json();assert.ok(response.ok,JSON.stringify(data));return data;
}
const student=await request('/profiles','POST',{name:'Kiểm thử '+Date.now(),role:'student'});
const classroom=await request('/classes','POST',{name:'Lớp kiểm thử '+Date.now()});
assert.ok(classroom.code);
const joined=await request('/classes/join','POST',{code:classroom.code.toLowerCase(),student:student.id});
assert.ok(joined.students.includes(student.id));
const invalidJoin=await fetch(base+'/classes/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:'KHONGTONTAI',student:student.id})});
assert.equal(invalidJoin.ok,false);
await request('/members','POST',{classId:classroom.id,student:student.id});
const payload={title:'Bài kiểm thử',topic:'Hình học',grade:'4',level:'Nhận biết',deadline:'2030-01-01',students:[student.id],
  questions:[{text:'Tam giác có mấy cạnh?',options:['3','4'],answer:0}]};
const assignment=await request('/assignments','POST',payload);
await request('/assignments/'+assignment.id,'PUT',payload);
await request('/progress','POST',{assignment:assignment.id,student:student.id,answers:{0:0}});
const result=await request('/results','POST',{assignment:assignment.id,student:student.id,answers:[0]});
assert.equal(result.score,1);
const attempt=await request('/practice-attempts','POST',{student:student.id,question:'s0q3',answer:'12',attempt:1});
assert.equal(attempt.correct,true);
const mistake=await request('/practice-attempts','POST',{student:student.id,question:'s0q3',answer:'10',attempt:1});
assert.equal(mistake.correct,false);
await request('/practice','POST',{student:student.id,score:1,total:1,questionIds:['s0q3']});
const state=await request('/state');assert.ok(state.results.some(r=>r.assignment===assignment.id));
assert.ok(state.attempts.some(a=>a.id===mistake.id));
await request('/assignments/'+assignment.id,'DELETE');
console.log('PostgreSQL CRUD integration passed.');
