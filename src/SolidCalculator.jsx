import React,{useState} from 'react';
import {BookOpen,Check} from 'lucide-react';
import {SolidArt} from './SolidLab';
import {SolidIllustration} from './SolidIllustration';
import {solids} from './solidGeometry';
import {solidModes,solidLesson,solidLessonDefaults} from './solidLessons';
import {numberText,parseMeasure} from './calculatorLesson';
export function SolidCalculator(){
  const [index,setIndex]=useState(0),[mode,setMode]=useState('s'),[raw,setRaw]=useState(()=>solidLessonDefaults(0));
  const [self,setSelf]=useState(false),[answer,setAnswer]=useState(''),[result,setResult]=useState('');
  let lesson,error='';
  try{lesson=solidLesson(index,mode,raw)}catch(e){error=e.message}
  const dims=lesson?.v||Object.fromEntries(solids[index].fields.map(([k,,v])=>[k,v]));
  function clear(){setAnswer('');setResult('')}
  function choose(i){setIndex(i);setRaw(solidLessonDefaults(i));clear()}
  function check(e){e.preventDefault();if(!lesson)return;const n=parseMeasure(answer);
    setResult(n===null?'invalid':Math.abs(n-lesson.value)<=Math.max(1e-10,Math.abs(lesson.value)*1e-9)?'correct':'wrong')}
  return <div className="calculator-workbench">
    <header className="calc-heading"><div><span>VỞ TÍNH HÌNH HỌC</span><h1>Hình khối</h1></div><p>Tính chu vi đáy, diện tích toàn phần và thể tích.</p></header>
    <div className="calc-tiles">{solids.map((s,i)=><button key={s.name} className={'calc-tile '+(index===i?'selected':'')}
      aria-pressed={index===i} onClick={()=>choose(i)}><SolidArt index={i} thumbnail/><span>{s.name}</span></button>)}</div>
    <div className="calc-mode">{solidModes.map(([m,label])=><button key={m} className={mode===m?'selected':''}
      aria-pressed={mode===m} onClick={()=>{setMode(m);clear()}}>{label}</button>)}</div>
    <div className="calc-workspace">
      <div className="calc-left"><section className="calc-sheet"><div className="calc-sheet-title"><h2>Giấy vẽ</h2><span>Đơn vị: cm</span></div>
        <div className="solid-calc-art"><SolidArt index={index} dimensions={dims}/></div>
        <div className="solid-dimensions">{solids[index].fields.map(([key,label])=><label key={key}>{label} (cm)
          <input inputMode="decimal" value={raw[key]} onChange={e=>{setRaw({...raw,[key]:e.target.value});clear()}}/></label>)}</div>
        {error&&<p className="calc-error" role="alert">{error}</p>}
        <p className="calc-sheet-help">Nhập số đo để thay đổi kết quả.</p>
      </section>
      {lesson&&(!self||result==="correct")&&<SolidIllustration key={index+"-"+mode+"-"+JSON.stringify(raw)} index={index} mode={mode} lesson={lesson}/>}
      </div>
      <section className="calc-notebook"><div className="calc-notebook-heading"><BookOpen size={22}/><h2>Vở giải toán</h2></div>
        <button className="calc-outline-button" onClick={()=>{setSelf(!self);clear()}}>{self?'Xem lời giải':'Em tự tính'}</button>
        {lesson&&(self&&result!=='correct'?<form className="calc-self" onSubmit={check}><label>Đáp số ({lesson.unit})
          <input inputMode="decimal" value={answer} onChange={e=>{setAnswer(e.target.value);setResult('')}}/></label>
          <button className="calc-primary-button"><Check size={17}/> Kiểm tra</button>
          {result&&<p role="status">{result==='invalid'?'Em nhập một số lớn hơn 0.':'Em thử lại nhé. '+lesson.words}</p>}
        </form>:<><p>{lesson.words}</p><p className="calc-formula">{lesson.formula}</p>
          <p className="calc-formula">{lesson.symbol} = {lesson.sub} = {numberText(lesson.value)} {lesson.unit}</p></>)}
      </section>
    </div>
  </div>;
}
