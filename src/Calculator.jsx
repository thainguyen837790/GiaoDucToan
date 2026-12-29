import React,{useRef,useState} from 'react';
import {ArrowRight,ArrowLeft,BookOpen,PenLine,Check,Lightbulb} from 'lucide-react';
import {shapes} from './geometry';
import {defaults,lessonSpec,solveLesson,parseMeasure,numberText} from './calculatorLesson';
import {buildDiagram,polygonPath} from './calculatorDiagram';
import {CalculatorIllustration} from './CalculatorIllustration';
import {SolidCalculator} from './SolidCalculator';
const inks=['#2f5bd3','#ad7425','#2b8969','#925da2','#bf624a','#397c95','#ad7926'];
const papers=['#e5ecfb','#f5e7c7','#e0eee3','#eee3f0','#f5e1d9','#deedf0','#f5eacb'];
function Thumbnail({index}){
  const d=buildDiagram(index,'p',defaults(index,'p'));
  return <svg viewBox="95 65 410 270" aria-hidden="true">
    {d.circle?<circle cx={d.circle.center[0]} cy={d.circle.center[1]} r={d.circle.radius} fill={inks[index]} fillOpacity=".2" stroke={inks[index]} strokeWidth="8"/>:
      <path d={polygonPath(d.points)} fill={inks[index]} fillOpacity=".2" stroke={inks[index]} strokeWidth="8" strokeLinejoin="round"/>}
  </svg>;
}
function Figure({shape,mode,raw,onChange,diagram}){
  const fields=lessonSpec(shape,mode);
  return <div className="calc-paper"><div className="calc-figure">
    <svg className="calc-diagram" viewBox="0 0 600 400" aria-label={'Hình minh họa '+shapes[shape].name}>
      {diagram.circle?<circle cx={diagram.circle.center[0]} cy={diagram.circle.center[1]} r={diagram.circle.radius}
        fill={inks[shape]} fillOpacity=".13" stroke={inks[shape]} strokeWidth="3"/>:
        <path d={polygonPath(diagram.points)} fill={inks[shape]} fillOpacity=".13" stroke={inks[shape]} strokeWidth="3" strokeLinejoin="round"/>}
      {diagram.guides.map(([a,b],i)=><line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={inks[shape]} strokeWidth="2" strokeDasharray="6 5"/>)}
      {fields.map(f=>{const c=diagram.controls[f.key];return <g key={f.key}>
        <line className="calc-connector" x1={c.from[0]} y1={c.from[1]} x2={c.x} y2={c.y} stroke="#8b785f" strokeWidth="1.5"/>
        <circle cx={c.from[0]} cy={c.from[1]} r="3" fill={inks[shape]}/>
        <text className="calc-marker" x={c.x} y={c.y} fill="#26354e" fontSize="18" textAnchor="middle" fontWeight="700">{f.short}</text>
      </g>})}
    </svg>
    <div className="calc-input-layer">{fields.map(f=>{
      const c=diagram.controls[f.key];
      return <label className="calc-dimension" key={f.key} style={{left:c.x/6+'%',top:c.y/4+'%'}}>
        <span className="calc-input-short">{f.short}</span><span className="calc-input-full">{f.label}</span>
        <input inputMode="decimal" type="text" value={raw[f.key]??''} aria-label={f.label+' (cm)'} onChange={e=>onChange(f.key,e.target.value)}/>
        <small>cm</small>
      </label>})}</div>
  </div></div>;
}
function Solution({lesson,mode,step,setStep,fields}){
  const items=[
    ['Đề bài cho gì?',fields.map(f=>f.label.toLowerCase()+' '+numberText(lesson.v[f.key])+' cm').join(' · ')+'.'],
    ['Cần tìm gì?',mode==='p'?'Em cần tìm chu vi, đơn vị cm.':'Em cần tìm diện tích, đơn vị cm².'],
    ['Dùng quy tắc nào?',<>{lesson.words}<b className="calc-formula">{lesson.formula}</b></>],
    ['Thay số và ghi đáp số',<>Em thay số vào quy tắc.<b className="calc-formula">{lesson.symbol} = {lesson.sub} = {numberText(lesson.value)} {lesson.unit}</b>
      <span className="calc-answer">Đáp số: {numberText(lesson.value)} {lesson.unit}</span></>]
  ];
  return <>
    <p className="calc-step-progress">Bước {step} / 4</p>
    <ol className="calc-steps">{items.slice(0,step).map(([title,body],i)=><li key={title}><span className="step-number">{i+1}</span>
      <div><strong>{title}</strong><div className="step-body">{body}</div></div></li>)}</ol>
    <div className="calc-step-actions">
      {step>1&&<button className="calc-outline-button" onClick={()=>setStep(step-1)}><ArrowLeft size={16}/> Lùi lại</button>}
      {step<4&&<button className="calc-primary-button" onClick={()=>setStep(step+1)}>Bước tiếp <ArrowRight size={17}/></button>}
    </div>
  </>;
}
function FlatCalculator(){
  const [shape,setShape]=useState(0),[mode,setMode]=useState('p'),[raw,setRaw]=useState(()=>defaults(0,'p'));
  const [step,setStep]=useState(1),[self,setSelf]=useState(false),[answer,setAnswer]=useState('');
  const [status,setStatus]=useState(''),[hints,setHints]=useState(0),[solution,setSolution]=useState(false);
  const drafts=useRef({});
  let lesson=null,error='';
  try{lesson=solveLesson(shape,mode,raw)}catch(e){error=e.message}
  const diagram=buildDiagram(shape,mode,raw),fields=lessonSpec(shape,mode);
  function clearWork(){setStep(1);setAnswer('');setStatus('');setHints(0);setSolution(false)}
  function choose(i,m){
    if(i===shape&&m===mode)return;
    drafts.current[shape+'-'+mode]=raw;
    const next={...(drafts.current[i+'-'+m]||defaults(i,m))};
    if(i===shape&&!drafts.current[i+'-'+m]){
      for(const key of Object.keys(next))if(raw[key]!==undefined)next[key]=raw[key];
      if(i===6&&m==='s'&&parseMeasure(raw.d))next.r=String(parseMeasure(raw.d)/2).replace('.',',');
      if(i===6&&m==='p'&&parseMeasure(raw.r))next.d=String(parseMeasure(raw.r)*2).replace('.',',');
    }
    setShape(i);setMode(m);setRaw(next);clearWork();
  }
  function change(key,value){setRaw(v=>({...v,[key]:value}));clearWork()}
  function selfMode(){setSelf(!self);clearWork()}
  function check(e){
    e.preventDefault();if(!lesson)return;
    const n=parseMeasure(answer);
    if(n===null){setStatus('invalid');return}
    const tolerance=Math.max(Number.EPSILON*Math.abs(lesson.value)*8,Math.min(.000000005,Math.abs(lesson.value)*1e-8));
    if(Math.abs(n-lesson.value)<=tolerance){setStatus('correct');setHints(0)}
    else{setStatus('wrong');setHints(1)}
  }
  const showSolution=!self||solution||status==='correct';
  return <div className="calculator-workbench">
    <header className="calc-heading"><div><span>VỞ TÍNH HÌNH HỌC</span><h1>Chu vi – diện tích</h1></div>
      <p>Chọn hình, nhập số đo và khám phá từng bước.</p></header>
    <div className="calc-tiles" aria-label="Chọn hình">{shapes.map((s,i)=><button key={s.name}
      style={{'--calc-ink':inks[i],'--calc-paper':papers[i]}} className={'calc-tile '+(shape===i?'selected':'')}
      aria-pressed={shape===i} onClick={()=>choose(i,mode)}><Thumbnail index={i}/><span>{s.name}</span></button>)}</div>
    <div className="calc-mode" aria-label="Chọn phép tính">
      <button className={mode==='p'?'selected':''} aria-pressed={mode==='p'} onClick={()=>choose(shape,'p')}><span className="mode-line"/>Tính chu vi</button>
      <button className={mode==='s'?'selected':''} aria-pressed={mode==='s'} onClick={()=>choose(shape,'s')}><span className="mode-area"/>Tính diện tích</button>
    </div>
    <div className="calc-workspace">
      <div className="calc-left"><section className="calc-sheet"><div className="calc-sheet-title"><h2>Giấy vẽ</h2><span>Đơn vị: cm</span></div>
        <Figure shape={shape} mode={mode} raw={raw} onChange={change} diagram={diagram}/>
        {error&&<p className="calc-error" role="alert">{error}</p>}
        <p className="calc-sheet-help">Em nhập số vào các ô cạnh hình. Có thể dùng dấu phẩy cho số thập phân.</p>
      </section>
      {lesson&&showSolution&&<CalculatorIllustration key={shape+'-'+mode+'-'+JSON.stringify(raw)} shape={shape} mode={mode} diagram={diagram} lesson={lesson}/>}
      </div>
      <section className="calc-notebook"><div className="calc-notebook-heading"><BookOpen size={22}/><h2>Vở giải toán</h2></div>
        <button className={'calc-outline-button self-toggle '+(self?'selected':'')} onClick={selfMode} aria-pressed={self}><PenLine size={17}/> {self?'Về lời giải từng bước':'Em tự tính'}</button>
        {!lesson?<p className="calc-notebook-note">Em sửa số đo trên giấy để tiếp tục.</p>:
          showSolution?<Solution lesson={lesson} mode={mode} step={step} setStep={setStep} fields={fields}/>:
          <div className="calc-self">
            <p>Em thử tính {mode==='p'?'chu vi':'diện tích'} rồi nhập đáp số.</p>
            <form onSubmit={check}><label>Đáp số ({lesson.unit})<input inputMode="decimal" value={answer}
              onChange={e=>{setAnswer(e.target.value);setStatus('');setHints(0)}}/></label><button className="calc-primary-button"><Check size={17}/> Kiểm tra</button></form>
            {status==='invalid'&&<p className="calc-error" role="alert">Em nhập một số lớn hơn 0 nhé.</p>}
            {status==='wrong'&&<div className="calc-hint" role="status"><b>Em thử lại nhé.</b>
              {hints>=1&&<p>{lesson.words}</p>}{hints>=2&&<p>{lesson.formula}</p>}
              {hints>=3&&<p>Thay số: {lesson.sub}</p>}
              {hints<3&&<button className="calc-outline-button" onClick={()=>setHints(h=>h+1)}><Lightbulb size={16}/> Gợi ý tiếp</button>}</div>}
            <button className="calc-outline-button" onClick={()=>setSolution(true)}>Xem lời giải</button>
          </div>}
        {status==='correct'&&<p className="calc-success" role="status">Em tính đúng rồi!</p>}
        {self&&showSolution&&<button className="calc-outline-button" onClick={clearWork}>Tự tính lại</button>}
      </section>
    </div>
  </div>;
}

export function Calculator(){
  const [group,setGroup]=useState('flat');
  return <><div className="calc-group" aria-label="Nhóm hình">
    {[['flat','Hình phẳng · 2D'],['solid','Hình khối · 3D']].map(([id,label])=><button key={id}
      aria-pressed={group===id} onClick={()=>setGroup(id)}>{label}</button>)}
  </div>{group==='flat'?<FlatCalculator/>:<SolidCalculator/>}</>;
}