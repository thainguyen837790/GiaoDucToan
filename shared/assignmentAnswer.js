export function assignmentCorrect(q,value){
  if(value===null||value===undefined||value==='')return false;
  if(q.type==='written')return false;
  if(q.type==='number'){
    const n=String(value).trim().replace(',','.');
    return /^-?\d+(?:\.\d+)?$/.test(n)&&Math.abs(Number(n)-Number(q.answer))<1e-8;
  }
  if(q.type==='match')return Array.isArray(value)&&Array.isArray(q.answer)&&q.answer.every((v,i)=>value[i]===v);
  return value===q.answer;
}
export function assignmentAnswerText(q,value){
  if(value===null||value===undefined||value==='')return 'Chưa làm';
  if(q.type==='match')return Array.isArray(value)?value.join(' · '):'Chưa làm';
  if(q.type==='number'||q.type==='written')return String(value);
  return q.options?.[value]??'Chưa làm';
}
