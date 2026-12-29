import React,{useState} from 'react';
import {BookOpen,Scissors} from 'lucide-react';
import {shapeNames} from '../shared/practiceBank';
import {defaults,solveLesson,numberText} from './calculatorLesson';
import {buildDiagram} from './calculatorDiagram';
import {CalculatorIllustration} from './CalculatorIllustration';
import {Mini} from './Lab';
export function PracticeNotebook(){
  const [shape,setShape]=useState(0),[mode,setMode]=useState('s');
  const raw=defaults(shape,mode),lesson=solveLesson(shape,mode,raw),diagram=buildDiagram(shape,mode,raw);
  return <section className="practice-notebook">
    <h2><BookOpen size={22}/> Sổ tay mẹo nhớ</h2>
    <p><b>Chu vi</b> là đi một vòng quanh hình, tức cộng độ dài các cạnh. <b>Diện tích</b> là phủ kín bên trong, tính bằng số ô vuông.</p>
    <div className="practice-shape-grid">{shapeNames.map((n,i)=><button key={n} className={shape===i?'chosen':''} onClick={()=>setShape(i)}><Mini index={i}/><span>{n}</span></button>)}</div>
    <div className="practice-pills">{[['p','Chu vi'],['s','Diện tích']].map(([v,n])=><button key={v} className={mode===v?'chosen':''} onClick={()=>setMode(v)}>{n}</button>)}</div>
    <h3>{shapeNames[shape]} · {mode==='p'?'Chu vi':'Diện tích'}</h3>
    <p>{lesson.words}</p><p className="practice-formula">{lesson.formula}</p>
    <div className="practice-example"><Scissors size={18}/> Ví dụ cắt ghép</div>
    <CalculatorIllustration key={shape+'-'+mode} shape={shape} mode={mode} diagram={diagram} lesson={lesson}/>
    <p><b>Ví dụ</b> {lesson.symbol} = {lesson.sub} = {numberText(lesson.value)} {lesson.unit}</p>
  </section>;
}
