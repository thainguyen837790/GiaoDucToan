import React,{useEffect,useRef,useState} from 'react';
import {Pencil,PenLine,RotateCw,ZoomIn,ZoomOut,RotateCcw,Lightbulb,Check,Stamp,Eye,Move} from 'lucide-react';
import {shapes,measure,format,distance} from './geometry';
import {triangleKind,snapTriangle,shapeType,roundedAngles,sideFormat,layoutLabels} from './labLayout';
import {SolidLab,SolidArt} from './SolidLab';

const inks=['#2F5BD3','#B47828','#278467','#925EA5','#C65D47','#397D9A','#B37E24'];
const papers=['#E6ECFC','#F7E5BE','#DDEEE3','#ECE2F2','#F5DED5','#DDEBF0','#F7EACB'];
export function Art(){
  return <svg viewBox="0 0 400 240" className="art" aria-hidden="true">
    <g fill="none" stroke="#ffffff36"><circle cx="211" cy="119" r="100"/><circle cx="211" cy="119" r="76"/><path d="M55 202L350 38M72 40l275 160M211 9v220"/></g>
    <g transform="rotate(-12 150 115)"><path d="M81 169l70-127 68 127z" fill="#ffc761" stroke="#ffe1a0" strokeWidth="3"/><path d="M81 169l70-127v127z" fill="#ffa540"/></g>
    <rect x="229" y="109" width="78" height="78" rx="6" transform="rotate(15 268 148)" fill="#79d8eb" stroke="#b5f4ff" strokeWidth="3"/>
    <circle cx="281" cy="58" r="27" fill="#b2a2ff" stroke="#ded5ff" strokeWidth="3"/>
    <g fill="white"><circle cx="81" cy="169" r="4"/><circle cx="151" cy="42" r="4"/><circle cx="219" cy="169" r="4"/></g>
    <path d="M54 73v16m-8-8h16m280 17v14m-7-7h14" stroke="#d4e6ff" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}
export function Mini({index}){
  if(index===7||index===8)return <SolidArt index={index-7} thumbnail/>;
  if(index===6)return <svg viewBox="0 0 70 54"><circle cx="35" cy="27" r="21" fill="#f9e2aa" stroke="#cf9022" strokeWidth="2.5"/></svg>;
  const p=shapes[index].points,x=p.map(q=>q[0]),y=p.map(q=>q[1]);
  const minX=Math.min(...x),maxX=Math.max(...x),minY=Math.min(...y),maxY=Math.max(...y),k=Math.min(52/(maxX-minX),38/(maxY-minY));
  const points=p.map(([a,b])=>[35+(a-(minX+maxX)/2)*k,27+(b-(minY+maxY)/2)*k].join(',')).join(' ');
  const colors=['#3080ed','#ec9a32','#269d79','#9064de','#d76991','#18a2b3'];
  return <svg viewBox="0 0 70 54"><polygon points={points} fill={colors[index]+'30'} stroke={colors[index]} strokeWidth="2.5" strokeLinejoin="round"/></svg>;
}

function Tile({index}){
  const p=shapes[index].points,x=p.map(q=>q[0]),y=p.map(q=>q[1]);
  if(index===6)return <svg viewBox="0 0 90 60" aria-hidden="true"><circle cx="45" cy="30" r="22" fill={inks[index]} fillOpacity=".23" stroke={inks[index]} strokeWidth="2.5"/></svg>;
  const x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y),k=Math.min(68/(x1-x0),44/(y1-y0));
  const pts=p.map(([a,b])=>[45+(a-(x0+x1)/2)*k,30+(b-(y0+y1)/2)*k].join(',')).join(' ');
  return <svg viewBox="0 0 90 60" aria-hidden="true"><polygon points={pts} fill={inks[index]} fillOpacity=".23" stroke={inks[index]} strokeWidth="2.5" strokeLinejoin="round"/></svg>;
}
const prompts=[
  {q:'Kéo một đỉnh của tam giác. Tổng ba góc có thay đổi không?',options:['Có','Không'],answer:1,hint:'Em thử cộng số đo ba góc trước và sau khi kéo.',end:'Tổng ba góc trong mọi tam giác bằng 180°.'},
  {q:'Khi hình vẫn là hình vuông, các cạnh có độ dài thế nào?',options:['Bốn cạnh bằng nhau','Chỉ hai cạnh bằng nhau'],answer:0,hint:'Em nhìn số đo của từng cạnh trên hình.',end:'Hình vuông có bốn cạnh bằng nhau và bốn góc vuông.'},
  {q:'Hai cạnh đối diện của hình chữ nhật có bằng nhau không?',options:['Không','Có'],answer:1,hint:'Em so sánh hai cạnh nằm đối diện nhau.',end:'Hai cặp cạnh đối diện của hình chữ nhật bằng nhau.'},
  {q:'Hình thoi có bao nhiêu cạnh bằng nhau?',options:['Hai cạnh','Bốn cạnh'],answer:1,hint:'Em đếm và so sánh các số đo cạnh.',end:'Hình thoi có bốn cạnh bằng nhau.'},
  {q:'Hình bình hành có mấy cặp cạnh đối diện song song?',options:['Một cặp','Hai cặp'],answer:1,hint:'Em quan sát hướng của từng cặp cạnh đối diện.',end:'Hình bình hành có hai cặp cạnh đối diện song song.'},
  {q:'Em hãy tìm hai cạnh đáy của hình thang. Chúng có quan hệ gì?',options:['Song song','Vuông góc'],answer:0,hint:'Em kéo dài hai cạnh đáy trong tưởng tượng.',end:'Hai cạnh đáy của hình thang song song với nhau.'},
  {q:'Nếu bán kính tăng gấp đôi, chu vi hình tròn thay đổi thế nào?',options:['Tăng gấp đôi','Tăng gấp bốn'],answer:0,hint:'Em thử kéo điểm trên đường tròn ra xa tâm và so sánh chu vi.',end:'Chu vi bằng 2 × π × bán kính nên tăng gấp đôi khi bán kính gấp đôi.'},
  {q:'Một hình tứ giác có bao nhiêu đỉnh?',options:['Ba đỉnh','Bốn đỉnh'],answer:1,hint:'Em đếm các đinh ghim trên hình.',end:'Tứ giác có bốn đỉnh.'}
];
function Discovery({type}){
  const p=prompts[type<0?7:type];
  const [choice,setChoice]=useState(null),[hint,setHint]=useState(false);
  return <div className="lab-discovery">
    <h3>Câu hỏi khám phá</h3><p>{p.q}</p>
    <div className="lab-answers">{p.options.map((o,i)=><button key={i} className={choice===i?'chosen':''} onClick={()=>setChoice(i)}>{o}</button>)}</div>
    {choice!==null&&<div className={'lab-conclusion '+(choice===p.answer?'correct':'retry')} role="status">
      <b>{choice===p.answer?'Chính xác!':'Em thử quan sát lại nhé.'}</b><p>{p.end}</p></div>}
    <button className="lab-hint-button" onClick={()=>setHint(!hint)}><Lightbulb size={17}/>{hint?'Ẩn gợi ý':'Gợi ý'}</button>
    {hint&&<p className="lab-hint-text">{p.hint}</p>}
  </div>;
}
function crosses(p){
  const c=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
  const [a,b,d,e]=p;
  return (c(a,b,d)*c(a,b,e)<0&&c(d,e,a)*c(d,e,b)<0)||(c(b,d,e)*c(b,d,a)<0&&c(e,a,b)*c(e,a,d)<0);
}
export function Lab({initialShape=0}){
  const [solidMode,setSolidMode]=useState(false);
  const [shape,setShape]=useState(initialShape),[points,setPoints]=useState(shapes[initialShape].points.map(p=>[...p]));
  const [custom,setCustom]=useState(false),[drawing,setDrawing]=useState(false),[lineMode,setLineMode]=useState(false);
  const [marks,setMarks]=useState([]),[segments,setSegments]=useState([]);
  const [zoom,setZoom]=useState(1),[rotation,setRotation]=useState(0),[screenScale,setScreenScale]=useState(1),[narrow,setNarrow]=useState(false);
  const [sides,setSides]=useState(true),[angles,setAngles]=useState(true),[names,setNames]=useState(true);
  const [stamp,setStamp]=useState(''),[questionVersion,setQuestionVersion]=useState(0);
  const svg=useRef(null),group=useRef(null),drag=useRef(null),lastKind=useRef(''),timer=useRef(null);
  const circle=shape===6&&!custom,hasShape=points.length>=3||circle,type=shapeType(points,circle),m=measure(points,circle);
  const scale=screenScale*zoom;
  const bounds=narrow?[70,0,530,340]:[0,0,600,340];
  const layout=circle||!hasShape?{labels:[],arcs:[],leaders:[]}:layoutLabels(points,{scale,sides,angles,names,bounds});
  const title=!hasShape?'Tờ giấy trống':type>=0?shapes[type].name:'Tứ giác';
  useEffect(()=>{
    const update=()=>{if(!svg.current)return;const {width,height}=svg.current.getBoundingClientRect();
      const compact=width<480;setNarrow(compact);setScreenScale(Math.min(width/(compact?460:600),height/340)||1)};
    update();const observer=new ResizeObserver(update);if(svg.current)observer.observe(svg.current);
    return()=>observer.disconnect();
  },[]);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  function reset(i=shape){
    setShape(i);setPoints(shapes[i].points.map(p=>[...p]));setCustom(false);setDrawing(false);setLineMode(false);
    setSegments([]);setMarks([]);setZoom(1);setRotation(0);setStamp('');setQuestionVersion(v=>v+1);
    drag.current=null;lastKind.current='';clearTimeout(timer.current);
  }
  function position(e){
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(group.current.getScreenCTM().inverse());
    return [Math.max(bounds[0]+12,Math.min(bounds[2]-12,p.x)),Math.max(12,Math.min(328,p.y))];
  }
  function commit(next,index){
    if(next.length===3&&index!==undefined)next=snapTriangle(next,index,7/scale);
    if(next.length===4&&crosses(next))return;
    setPoints(next);
    const kind=!circle?triangleKind(next,.000001):'';
    if(kind&&kind!==lastKind.current){
      setStamp(kind);clearTimeout(timer.current);timer.current=setTimeout(()=>setStamp(''),2400);
    }
    lastKind.current=kind;
  }
  function down(e){
    if(lineMode){
      const next=[...marks,position(e)];
      if(next.length===2){setSegments(old=>[...old,next]);setMarks([]);setLineMode(false)}else setMarks(next);
      return;
    }
    if(drawing){
      if(marks.length>=4)return;
      const next=[...marks,position(e)];
      if(next.length>=3){
        const [a,b,c]=next;
        if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<8)return;
        const ordered=[...next];
        if(next.length===4){
          const x=next.reduce((s,p)=>s+p[0],0)/4,y=next.reduce((s,p)=>s+p[1],0)/4;
          ordered.sort((a,b)=>Math.atan2(a[1]-y,a[0]-x)-Math.atan2(b[1]-y,b[0]-x));
        }
        setPoints(ordered);setCustom(true);setQuestionVersion(v=>v+1);
      }
      setMarks(next);return;
    }
    const id=e.target.getAttribute('data-point');
    if(id!==null&&!(circle&&id==='0'))drag.current={index:Number(id)};
    else if(id!==null||e.target.closest('[data-body]'))drag.current={origin:position(e),points:points.map(p=>[...p])};
    else return;
    e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault();
  }
  function move(e){
    if(!drag.current)return;
    const current=position(e);
    if(drag.current.origin){
      const {origin,points:initial}=drag.current;
      let dx=current[0]-origin[0],dy=current[1]-origin[1];
      dx=Math.max(bounds[0]+12-Math.min(...initial.map(p=>p[0])),Math.min(bounds[2]-12-Math.max(...initial.map(p=>p[0])),dx));
      dy=Math.max(12-Math.min(...initial.map(p=>p[1])),Math.min(328-Math.max(...initial.map(p=>p[1])),dy));
      setPoints(initial.map(([x,y])=>[x+dx,y+dy]));return;
    }
    const next=points.map(p=>[...p]);next[drag.current.index]=current;commit(next,drag.current.index);
  }
  function keyMove(e,i){
    const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(!dirs[e.key])return;e.preventDefault();
    const [dx,dy]=dirs[e.key],step=e.shiftKey?10:3,next=points.map(p=>[...p]);
    if(circle&&i===0){for(const p of next){p[0]=Math.max(bounds[0]+12,Math.min(bounds[2]-12,p[0]+dx*step));p[1]=Math.max(12,Math.min(328,p[1]+dy*step))}}
    else next[i]=[Math.max(bounds[0]+12,Math.min(bounds[2]-12,next[i][0]+dx*step)),Math.max(12,Math.min(328,next[i][1]+dy*step))];
    commit(next,i);
  }
  const tools=[
    [drawing?'Xong vẽ':'Vẽ hình',drawing?Check:Pencil,()=>{
      if(!drawing){
        setPoints([]);setCustom(true);setSegments([]);setStamp('');setRotation(0);setZoom(1);
        drag.current=null;lastKind.current='';clearTimeout(timer.current);
      }
      setDrawing(!drawing);setLineMode(false);setMarks([]);
    },drawing],
    ['Đoạn thẳng',PenLine,()=>{setLineMode(!lineMode);setDrawing(false);setMarks([])},lineMode],
    ['Xoay',RotateCw,()=>setRotation(r=>(r+15)%360)],
    ['Phóng to',ZoomIn,()=>setZoom(z=>Math.min(1.4,z+.1))],
    ['Thu nhỏ',ZoomOut,()=>setZoom(z=>Math.max(.6,z-.1))],
    ['Đặt lại',RotateCcw,()=>reset()]
  ];
  const color=inks[circle?6:type>=0?type:shape]||inks[0];
  const rounded=circle?[]:roundedAngles(m.angles);
  return <div className="geometry-workbench">
    <header className="lab-heading"><div><span className="lab-kicker">BÀN THỦ CÔNG HÌNH HỌC</span><h1>Khám phá hình học</h1></div>
      <p>{solidMode?'Chọn một hình khối, kéo để xoay và khám phá số đo.':'Chọn một miếng bìa, kéo các đỉnh và khám phá trên giấy.'}</p></header>
    <div className="lab-categories" aria-label="Nhóm hình">
      <button aria-pressed={!solidMode} onClick={()=>setSolidMode(false)}>Hình phẳng · 2D</button>
      <button aria-pressed={solidMode} onClick={()=>setSolidMode(true)}>Hình khối · 3D</button>
    </div>
    {solidMode?<SolidLab/>:<>
    <div className="lab-tiles">{shapes.map((s,i)=><button key={s.name} className={'lab-tile '+(shape===i&&!custom?'selected':'')}
      style={{'--tile-paper':papers[i],'--tile-ink':inks[i]}} aria-pressed={shape===i&&!custom} onClick={()=>reset(i)}>
      <Tile index={i}/><span>{s.name}</span></button>)}</div>
    <div className="lab-workspace">
      <aside className="lab-tools"><h2>Dụng cụ</h2><div>{tools.map(([label,Icon,action,on])=><button key={label}
        className={on?'selected':''} onClick={action} aria-pressed={on===undefined?undefined:on}><Icon size={19}/><span>{label}</span></button>)}</div></aside>
      <section className="lab-paper-wrap">
        <div className="lab-paper-heading"><div><span className="lab-kicker">TỜ GIẤY</span><h2>{title}</h2></div><Move size={19} aria-hidden="true"/></div>
        <div className="lab-paper">
          <span className="paper-tape tape-left" aria-hidden="true"/><span className="paper-tape tape-right" aria-hidden="true"/>
          <svg ref={svg} viewBox={narrow?'70 0 460 340':'0 0 600 340'} className="lab-board" onPointerDown={down} onPointerMove={move}
            onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} aria-label="Tờ giấy hình học tương tác">
            <g ref={group} transform={'translate(300 170) rotate('+rotation+') scale('+zoom+') translate(-300 -170)'}>
              {hasShape&&<g key={shape} className="lab-shape-enter">
                {circle?<><circle data-body="true" cx={points[0][0]} cy={points[0][1]} r={distance(...points)}
                  fill={color} fillOpacity=".13" stroke={color} strokeWidth={2.5/scale}/>
                  <line x1={points[0][0]} y1={points[0][1]} x2={points[1][0]} y2={points[1][1]} stroke={color} strokeDasharray="5 4" strokeWidth={1.5/scale} pointerEvents="none"/>
                  {sides&&<text className="lab-label" x={(points[0][0]+points[1][0])/2} y={(points[0][1]+points[1][1])/2-15/scale}
                    fontSize={13/scale} textAnchor="middle" fill={color}>r = {sideFormat(m.r)} cm</text>}
                  {names&&<><text className="lab-label" x={points[0][0]-15/scale} y={points[0][1]+15/scale} fontSize={13/scale}>O</text>
                    <text className="lab-label" x={points[1][0]+12/scale} y={points[1][1]+14/scale} fontSize={13/scale}>R</text></>}</>:
                  <><polygon data-body="true" points={points.map(p=>p.join(',')).join(' ')} fill={color} fillOpacity=".13"
                    stroke={color} strokeWidth={2.5/scale} strokeLinejoin="round"/>
                    {layout.arcs.map((a,i)=><path key={i} d={a.d} fill="none" stroke={color} strokeWidth={1.5/scale} pointerEvents="none"/>)}
                    {layout.leaders.map((l,i)=><line key={i} x1={l.from[0]} y1={l.from[1]} x2={l.to[0]} y2={l.to[1]}
                      stroke={color} strokeWidth={1/scale} strokeDasharray={3/scale+' '+3/scale} pointerEvents="none"/>)}
                    {layout.labels.map((l,i)=><text key={i} className="lab-label" x={l.x} y={l.y}
                      transform={'rotate('+(-rotation)+' '+l.x+' '+l.y+')'} fontSize={13/scale} textAnchor="middle" dominantBaseline="central" fill="#24334b">{l.text}</text>)}</>}
                {points.map((p,i)=><g key={i}>
                  <circle cx={p[0]} cy={p[1]+5/scale} r={7/scale} fill="#6d604b" opacity=".18" pointerEvents="none"/>
                  <line x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1]+9/scale} stroke="#78634c" strokeWidth={2/scale} pointerEvents="none"/>
                  <circle cx={p[0]} cy={p[1]} r={7/scale} fill={color} stroke="#fffaf0" strokeWidth={2/scale} pointerEvents="none"/>
                  <circle cx={p[0]} cy={p[1]} r={22/scale} fill="transparent" data-point={i} className="lab-pin-hit"
                    tabIndex="0" role="button" aria-label={'Đỉnh '+(circle?(i?'bán kính':'tâm'):'ABCD'[i])+', dùng phím mũi tên để di chuyển'} onKeyDown={e=>keyMove(e,i)}/>
                </g>)}
              </g>}
              {segments.map(([a,b],i)=><g key={i} pointerEvents="none"><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#a7652d" strokeWidth={2/scale}/>
                <circle cx={a[0]} cy={a[1]} r={3/scale} fill="#a7652d"/><circle cx={b[0]} cy={b[1]} r={3/scale} fill="#a7652d"/>
                {sides&&<text className="lab-label" x={(a[0]+b[0])/2} y={(a[1]+b[1])/2-12/scale} textAnchor="middle" fontSize={13/scale}>{sideFormat(distance(a,b)/20)} cm</text>}</g>)}
              {(drawing||lineMode)&&marks.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r={4/scale} fill="#a7652d" pointerEvents="none"/>)}
            </g>
          </svg>
          {stamp&&<div className="lab-found-stamp" role="status"><Stamp size={18}/> Em tìm ra rồi!</div>}
        </div>
        <div className="lab-paper-caption" aria-live="polite">{drawing?'Chạm 3 hoặc 4 điểm rồi chọn Xong vẽ.':lineMode?'Chạm hai điểm để vẽ đoạn thẳng.':
          !hasShape?'Chọn một hình mẫu hoặc bấm Vẽ hình để bắt đầu.':'Kéo đinh ghim để đổi hình. Kéo phần thân để di chuyển.'}{type===0&&!drawing&&!lineMode&&' Đỉnh gần vị trí cân hoặc đều sẽ tự khớp.'}</div>
      </section>
      <aside className="lab-notebook"><div className="notebook-title"><Eye size={20}/><h2>Sổ tay khám phá</h2></div>
        {hasShape&&<div className="notebook-measures"><h3>Số đo</h3><div><span>Chu vi</span><b>{sideFormat(m.perimeter)} cm</b></div>
          <div><span>Diện tích</span><b>{format(m.area)} cm²</b></div>
          {!circle&&<details><summary>Số đo từng cạnh và góc</summary>
            {m.sides.map((v,i)=><p key={i}>{'ABCD'[i]}{'ABCD'[(i+1)%points.length]} · {sideFormat(v)} cm · góc {rounded[i]}°</p>)}</details>}
        </div>}
        <div className="notebook-toggles"><h3>Hiển thị trên giấy</h3>
          {[[sides,setSides,'Độ dài cạnh'],[angles,setAngles,'Số đo góc'],[names,setNames,'Tên đỉnh']].map(([v,set,label])=>
            <label key={label}><input type="checkbox" checked={v} onChange={e=>set(e.target.checked)}/>{label}</label>)}
        </div>
        {hasShape&&<Discovery key={type+'-'+questionVersion} type={type}/>}
      </aside>
    </div></>}
  </div>;
}
