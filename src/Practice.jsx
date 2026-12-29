import React,{useEffect,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Check,Headphones,Lightbulb,RotateCcw,Map,Volume2} from 'lucide-react';
import {practiceBank,shapeNames,levels,isCorrect} from '../shared/practiceBank';
import {Mini} from './Lab';
import {PracticeNotebook} from './PracticeNotebook';
import {recordAttempt,recordSession,flushPractice,withLocalPractice,pendingPracticeCount} from './practiceStorage';
function shuffle(items){
  const a=[...items];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
function Road({done,total}){
  const x=22+556*(total?done/total:0),y=37+8*Math.sin((x-22)/556*Math.PI*4);
  return <div className="practice-road"><div><b>Đường luyện tập</b><span>{done} / {total} câu</span></div>
    <svg viewBox="0 0 600 76" role="img" aria-label={'Đã hoàn thành '+done+' trên '+total+' câu'}>
      <path d="M22 37 C68 13 115 61 161 37 S254 13 300 37 S393 61 439 37 S532 13 578 37" fill="none" stroke="#d7c7ad" strokeWidth="17" strokeLinecap="round"/>
      <path d="M22 37 C68 13 115 61 161 37 S254 13 300 37 S393 61 439 37 S532 13 578 37" fill="none" stroke="#927e61" strokeWidth="1.5" strokeDasharray="5 7"/>
      {Array.from({length:total+1},(_,i)=><circle key={i} cx={22+556*i/total} cy={37+8*Math.sin(i/total*Math.PI*4)} r="4" fill={i<=done?'#2e9e78':'#faf7f2'} stroke="#76634b"/>)}
      <g transform={'translate('+x+' '+(y-12)+')'} stroke="#59422e" fill="#59422e" strokeWidth="2" strokeLinecap="round">
        <path d="M-6 0l-5-6m5 8-5 5m10-7 2-6m-2 8 3 5m4-7 4-5m-4 8 5 4m0-10 5-4" fill="none"/>
        <ellipse cx="-8" rx="5" ry="4"/><circle r="3.5"/><circle cx="7" r="4"/>
      </g>
    </svg>
  </div>;
}
function Stamp({children}){return <span className="practice-stamp">{children}</span>}
export function Practice({profile,data,refresh}){
  const [screen,setScreen]=useState('start'),[grade,setGrade]=useState('Tất cả'),[topic,setTopic]=useState('Tất cả'),[level,setLevel]=useState('Tất cả'),[notebook,setNotebook]=useState(false);
  const [session,setSession]=useState([]),[index,setIndex]=useState(0),[answer,setAnswer]=useState(null),[picked,setPicked]=useState(null),[matches,setMatches]=useState({});
  const [tries,setTries]=useState(0),[outcome,setOutcome]=useState(''),[results,setResults]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[station,setStation]=useState(undefined);
  const localData=withLocalPractice(data);
  const q=session[index], attempts=localData.attempts.filter(a=>a.student===profile.id);
  const wrongIds=new Set(attempts.filter(a=>!a.correct).map(a=>a.question));
  const reviewed=practiceBank.filter(q=>wrongIds.has(q.id));
  const completed=new Set(localData.practice.filter(p=>p.student===profile.id&&Number.isInteger(p.station)).map(p=>p.station));
  const filtered=practiceBank.filter(q=>(grade==='Tất cả'||q.grade===grade)&&(topic==='Tất cả'||topic==='Toán thực tế'&&q.context||q.topic===topic)&&(level==='Tất cả'||q.level===level));
  function resetQuestion(){setAnswer(null);setPicked(null);setMatches({});setTries(0);setOutcome('');setError('')}
  function start(list,stationId){
    if(!list.length)return;
    setSession(shuffle(list).map(question=>({question,order:shuffle(question.options?.map((_,i)=>i)||[])})));
    setIndex(0);setResults([]);setStation(stationId);resetQuestion();setNotebook(false);setScreen('run');
  }
  function selectStation(i){
    setTopic(shapeNames[i]);setGrade('Tất cả');setLevel('Tất cả');
    start(practiceBank.filter(q=>q.station===i),i);
  }
  function startFiltered(){
    const list=shuffle(filtered);
    const selected=topic=== 'Tất cả'||topic==='Toán thực tế'||grade!=='Tất cả'||level!=='Tất cả'?list.slice(0,8):list;
    const i=shapeNames.indexOf(topic);
    start(selected,i>=0&&practiceBank.filter(q=>q.station===i).every(q=>selected.some(s=>s.id===q.id))?i:undefined);
  }
  function assign(target,source){
    if(source===null||source===undefined||!q.question.options.includes(Number(source))||outcome)return;
    setMatches(old=>{const next={...old};Object.keys(next).forEach(k=>{if(next[k]===Number(source))delete next[k]});next[target]=Number(source);return next});
    setPicked(null);
  }
  async function check(){
    if(busy||outcome)return;
    const value=q.question.type==='match'?matches:answer;
    setBusy(true);setError('');
    try{
      const correct=recordAttempt(profile.id,q.question,value,tries+1);
      void flushPractice().then(changed=>{if(changed)void refresh().catch(()=>{})});
      setTries(tries+1);
      if(correct||tries>=1){
        setOutcome(correct?'correct':'explain');
        setResults(old=>[...old,{id:q.question.id,topic:q.question.topic,first:correct&&tries===0}]);
      }else setOutcome('hint');
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function next(){
    if(index<session.length-1){setIndex(index+1);resetQuestion();return}
    setBusy(true);setError('');
    try{
      recordSession({student:profile.id,score:results.filter(r=>r.first).length,total:session.length,station,questionIds:session.map(s=>s.question.id)});
      setScreen('result');setNotebook(false);
      void flushPractice().then(changed=>{if(changed)void refresh().catch(()=>{})});
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  function speak(){
    if(!q||!('speechSynthesis' in window))return;
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(q.question.prompt);utterance.lang='vi-VN';utterance.rate=.85;
    const voice=window.speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('vi'));
    if(voice)utterance.voice=voice;
    window.speechSynthesis.speak(utterance);
  }
  useEffect(()=>()=>{if('speechSynthesis' in window)window.speechSynthesis.cancel()},[index,screen]);
  const ready=q&&(q.question.type==='match'?q.question.options.every(id=>matches[id]!==undefined):answer!==null&&String(answer).trim()!=='');
  const question=q?.question;
  const optionOrder=q?.order||[];
  function choices(label,values,selected,set,items){
    return <div className="practice-filter"><b>{label}</b><div className="practice-pills">{values.map(v=><button key={v} className={selected===v?'chosen':''} onClick={()=>set(v)}>{v}</button>)}</div></div>;
  }
  return <div className="practice-workbench">
    <div className="practice-title"><div><p>Góc học tập</p><h1>Luyện tập</h1></div>
      <button className="practice-outline" onClick={()=>setNotebook(!notebook)} aria-expanded={notebook}><BookOpen size={19}/> Sổ tay mẹo nhớ</button></div>
    {pendingPracticeCount(profile.id)>0&&<p role="status">Lượt làm đã lưu trên thiết bị, đang chờ đồng bộ với máy chủ.</p>}
    {notebook&&<PracticeNotebook/>}
    {screen==='start'&&<>
      <section className="practice-map"><div className="practice-section-head"><Map size={23}/><div><h2>Bản đồ hành trình</h2><p>Chọn một trạm để luyện và đóng dấu khi hoàn thành.</p></div></div>
        <div className="practice-stations">{shapeNames.map((n,i)=><button key={n} className={'practice-station station-'+i} onClick={()=>selectStation(i)}>
          <span className="station-number">Trạm {i+1}</span><Mini index={i}/><b>{n}</b>
          {completed.has(i)?<Stamp>Hoàn thành</Stamp>:<span className="station-start">Bắt đầu <ArrowRight size={16}/></span>}
        </button>)}</div>
      </section>
      <section className="practice-sheet"><h2>Chọn lượt luyện</h2>
        {choices('Lớp',['Tất cả','1','2','3','4','5'],grade,setGrade)}
        {choices('Chủ đề',['Tất cả',...shapeNames,'Toán thực tế'],topic,setTopic)}
        {choices('Mức độ',['Tất cả',...levels],level,setLevel)}
        <div className="practice-actions"><button className="practice-primary" disabled={!filtered.length} onClick={startFiltered}>Bắt đầu luyện <ArrowRight size={18}/></button>
          <button className="practice-outline" disabled={!reviewed.length} onClick={()=>start(reviewed)}> <RotateCcw size={18}/> Ôn câu sai ({reviewed.length})</button></div>
        {!filtered.length&&<p>Chưa có câu phù hợp. Em thử đổi lựa chọn nhé.</p>}
        {!reviewed.length&&<p>Những câu em làm sai sẽ xuất hiện trong phần ôn tập.</p>}
      </section>
    </>}
    {screen==='run'&&question&&<>
      <Road done={index+(outcome==='correct'||outcome==='explain'?1:0)} total={session.length}/>
      <section className="practice-sheet practice-question">
        <div className="practice-question-top"><span>Câu {index+1} / {session.length} · {question.topic}</span>
          <button className="practice-outline" onClick={speak} disabled={!('speechSynthesis' in window)}><Volume2 size={18}/> Nghe đề</button></div>
        <div className="practice-question-body"><div className="practice-visual">{question.type==='shape'?
          <svg viewBox="0 0 70 54" aria-hidden="true"><path d="M16 8h29l9 9v29H16z" fill="#fffdf8" stroke="#8b7659" strokeWidth="2"/><path d="M45 8v10h9M23 26h23M23 33h18" fill="none" stroke="#8b7659" strokeWidth="2"/></svg>:
          <Mini index={question.visual}/>}</div><h2>{question.prompt}</h2></div>
        {question.type==='number'?<label className="practice-number">Đáp số ({question.unit})<input inputMode="decimal" value={answer??''} disabled={!!outcome} onChange={e=>setAnswer(e.target.value)} placeholder="Nhập số"/></label>:
          question.type==='match'?<div className="practice-match">
            <p>Em kéo hình vào tên tương ứng, hoặc chạm hình rồi chạm tên.</p>
            <div className="practice-match-sources">{optionOrder.map((i,position)=>{const id=question.options[i];return <button key={id} draggable={!outcome} onDragStart={e=>e.dataTransfer.setData('text/plain',String(id))} className={picked===id?'chosen':''} disabled={!!outcome} onClick={()=>setPicked(id)}><Mini index={id}/><span>Hình {position+1}</span></button>})}</div>
            <div className="practice-match-targets">{question.options.map(id=><button key={id} disabled={!!outcome} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const v=e.dataTransfer.getData('text/plain');if(v!=='')assign(id,Number(v))}} onClick={()=>assign(id,picked)}>
              {shapeNames[id]} <span>{matches[id]!==undefined?'Hình '+(optionOrder.indexOf(question.options.indexOf(matches[id]))+1):'Chọn hình'}</span></button>)}</div>
          </div>:
          <div className={'practice-answers '+(question.type==='shape'?'picture-answers':'')}>{optionOrder.map(i=>{
            const value=question.type==='shape'?question.options[i]:i;
            return <button key={i} disabled={!!outcome} className={answer===value?'chosen':''} onClick={()=>setAnswer(value)}>
              {question.type==='shape'?<><Mini index={value}/><span>Hình {optionOrder.indexOf(i)+1}</span></>:<><span className="answer-letter">{String.fromCharCode(65+optionOrder.indexOf(i))}</span>{question.options[i]}</>}
            </button>;
          })}</div>}
        {outcome==='hint'&&<div className="practice-feedback hint"><Lightbulb size={20}/><div><b>Em thử lại nhé!</b><p>{question.hint}</p></div></div>}
        {outcome==='correct'&&<div className="practice-feedback success"><Stamp>Giỏi lắm!</Stamp><div><b>Em trả lời đúng.</b><p>{question.explanation}</p></div></div>}
        {outcome==='explain'&&<div className="practice-feedback hint"><Lightbulb size={20}/><div><b>Cùng xem lời giải nhé.</b><p>{question.explanation}</p></div></div>}
        {error&&<p role="alert">{error}</p>}
        <div className="practice-actions">
          {!outcome&&<button className="practice-primary" disabled={!ready||busy} onClick={check}><Check size={18}/> Kiểm tra</button>}
          {outcome==='hint'&&<button className="practice-primary" onClick={()=>{setAnswer(null);setMatches({});setPicked(null);setOutcome('')}}>Thử lại</button>}
          {(outcome==='correct'||outcome==='explain')&&<button className="practice-primary" disabled={busy} onClick={next}>{index===session.length-1?'Xem kết quả':'Câu tiếp'} <ArrowRight size={18}/></button>}
        </div>
      </section>
    </>}
    {screen==='result'&&<section className="practice-sheet"><Stamp>Hoàn thành</Stamp><h2>Kết quả lượt luyện</h2>
      <p className="practice-score">{results.filter(r=>r.first).length} / {session.length} câu đúng lần đầu</p>
      <h3>Phần em làm tốt</h3><p>{[...new Set(results.filter(r=>r.first).map(r=>r.topic))].join(' · ')||'Em đã kiên trì hoàn thành lượt luyện.'}</p>
      <h3>Phần cần ôn</h3><p>{[...new Set(results.filter(r=>!r.first).map(r=>r.topic))].join(' · ')||'Em đã đúng tất cả câu ngay lần đầu.'}</p>
      <div className="practice-actions"><button className="practice-primary" onClick={()=>setScreen('start')}><ArrowLeft size={18}/> Về bản đồ</button>
        <button className="practice-outline" onClick={()=>start(session.map(s=>s.question))}>Luyện lại</button></div>
    </section>}
    {screen==='run'&&<button className="practice-outline practice-exit" onClick={()=>{setScreen('start');setNotebook(false)}}>Về bản đồ</button>}
  </div>;
}
