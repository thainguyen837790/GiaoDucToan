import {assignmentCorrect,assignmentAnswerText} from '../shared/assignmentAnswer';
export const labelScore=r=>r&&!r.pending?(r.score/r.total*10).toLocaleString('vi-VN',{maximumFractionDigits:1}):'Chờ chấm';
export const labelDate=d=>d?new Date(d.length===10?d+'T12:00:00':d).toLocaleDateString('vi-VN'):'Chưa đặt hạn';
export const resultFor=(data,a,s)=>data.results.find(r=>r.assignment===a&&r.student===s);
export const progressFor=(data,a,s)=>data.progress.some(p=>p.assignment===a&&p.student===s);
export function classAssignments(data,id){
  const c=data.classes.find(c=>c.id===id);
  return c?data.assignments.filter(a=>a.students.some(s=>c.students.includes(s))):data.assignments;
}
export function mistakes(data,assignments){
  const counts=new Map();
  for(const a of assignments)for(const r of data.results.filter(r=>r.assignment===a.id&&!r.pending)){
    a.questions.forEach((q,i)=>{
      const wrong=q.type==='written'?r.manual?.[i]===false:!assignmentCorrect(q,r.answers[i]);
      if(wrong){const key=q.text;const item=counts.get(key)||{text:q.text,topic:a.topic,count:0};item.count++;counts.set(key,item)}
    });
  }
  return [...counts.values()].sort((a,b)=>b.count-a.count);
}
export function dueSoon(d){
  if(!d)return false;
  const end=new Date(d.slice(0,10)+'T23:59:59').getTime(),now=Date.now();
  return end>=now&&end-now<=3*86400000;
}
