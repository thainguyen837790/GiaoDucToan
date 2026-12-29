import {solids} from './solidGeometry.js';
import {numberText,parseMeasure} from './calculatorLesson.js';
export const solidModes=[['p','Chu vi đáy'],['s','Diện tích toàn phần'],['v','Thể tích']];
export function solidLesson(index,mode,raw){
  const v={};
  for(const [key,label] of solids[index].fields){
    const n=parseMeasure(raw[key]);if(n===null)throw Error(label+' phải là số lớn hơn 0.');v[key]=n;
  }
  const {a,b,h}=v,cube=index===0,f=numberText;
  let value,formula,sub,words,symbol,unit;
  if(mode==='p'){
    value=cube?4*a:2*(a+b);symbol='P đáy';unit='cm';
    formula=cube?'P đáy = 4 × a':'P đáy = 2 × (dài + rộng)';
    sub=cube?'4 × '+f(a):'2 × ('+f(a)+' + '+f(b)+')';
    words='Chu vi đáy là tổng độ dài bốn cạnh của mặt đáy.';
  }else if(mode==='s'){
    value=cube?6*a*a:2*(a*b+a*h+b*h);symbol='S toàn phần';unit='cm²';
    formula=cube?'S toàn phần = 6 × a × a':'S toàn phần = 2 × (dài × rộng + dài × cao + rộng × cao)';
    sub=cube?'6 × '+f(a)+' × '+f(a):'2 × ('+f(a)+' × '+f(b)+' + '+f(a)+' × '+f(h)+' + '+f(b)+' × '+f(h)+')';
    words=cube?'Hình lập phương có sáu mặt vuông bằng nhau.':'Cộng diện tích ba cặp mặt đối diện bằng nhau.';
  }else{
    value=cube?a**3:a*b*h;symbol='V';unit='cm³';
    formula=cube?'V = a × a × a':'V = dài × rộng × cao';
    sub=cube?f(a)+' × '+f(a)+' × '+f(a):f(a)+' × '+f(b)+' × '+f(h);
    words='Thể tích bằng diện tích đáy nhân chiều cao.';
  }
  if(!Number.isFinite(value))throw Error('Số đo quá lớn để tính kết quả.');
  return {v,value,formula,sub,words,symbol,unit};
}
export function solidLessonDefaults(index){
  return Object.fromEntries(solids[index].fields.map(([key,,n])=>[key,String(n)]));
}
