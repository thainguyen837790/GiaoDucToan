import React,{useId,useRef,useState} from 'react';
import {ArrowRight,Gamepad2,RotateCcw,CheckCircle2} from 'lucide-react';

const names=['hình tam giác','hình vuông','hình chữ nhật','hình thoi','hình bình hành','hình thang','hình tròn'];
const fills=['#E97B5C','#EBC16D','#F3D48B','#E98B70','#DF7957','#E5AD5E','#F4C76A'];
function Paper({d,fill,shadow,stroke='#866B52',className=''}){
  return <path d={d} fill={fill} stroke={stroke} strokeOpacity=".34" strokeWidth="1.15" strokeLinejoin="round" filter={'url(#'+shadow+')'} className={'village-paper '+className}/>;
}
function Scene({compact,active,setActive,onOpen,game,found,onPick,staticArt=false}){
  const uid=useId().replace(/:/g,''),shadow=uid+'-shadow',noise=uid+'-noise',touch=useRef(null),isTouch=useRef(false);
  function object(id,shape,label,transform,children,extra=''){
    if(staticArt)return <g key={id} transform={transform} className={extra}>{children}</g>;
    const item={id,shape,label};
    return <g key={id} className={'village-object '+(active?.id===id?'is-active ':'')+extra}
      transform={transform} role="button" tabIndex="0" aria-label={label+': '+names[shape]}
      onPointerEnter={e=>{if(e.pointerType!=='touch')setActive(item)}}
      onPointerLeave={e=>{if(e.pointerType!=='touch')setActive(null)}}
      onFocus={()=>setActive(item)} onBlur={e=>{if(!touch.current&&!e.relatedTarget?.closest?.('.village-tooltip'))setActive(null)}}
      onPointerDown={e=>{isTouch.current=e.pointerType==='touch';if(isTouch.current)setActive(item);else touch.current=null}}
      onClick={e=>{e.stopPropagation();if(game){onPick(item);return}
        if(isTouch.current){isTouch.current=false;if(touch.current?.id!==id||Date.now()-touch.current.time>2200){
          touch.current={id,time:Date.now()};setActive(item);return;
        }}
        touch.current=null;onOpen(shape)}}
      onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();game?onPick(item):onOpen(shape)}}}>
      {children}
    </g>;
  }
  const paper=(d,fill,cls='')=><Paper d={d} fill={fill} shadow={shadow} className={cls}/>;
  const sun=(x,y,s=1)=>object('sun',6,'Mặt trời','translate('+x+' '+y+') scale('+s+')',<>
    <circle cx="0" cy="0" r="27" fill="#F5C65C" stroke="#B98B36" strokeWidth="1.3" filter={'url(#'+shadow+')'} className="village-paper"/>
  </>);
  const kite=(x,y,s=1)=>object('kite',3,'Cánh diều','translate('+x+' '+y+') scale('+s+')',<>
    <g className={'kite-motion '+(found?'kite-found':'')}>
      <path d="M0 30q-18 15-4 27t-8 24" fill="none" stroke="#8D755D" strokeWidth="1.6"/>
      <path d="m-8 49 6 4-7 3m4 9 7 4-7 4" fill="none" stroke="#C56B51" strokeWidth="2"/>
      {paper('M0 -31 24 -1 0 30 -24 0Z','#E88062')}
      <path d="M0 -31V30M-24 0l48-1" stroke="#AD5D45" strokeWidth="1.2" opacity=".75"/>
    </g>
  </>,'kite-object');
  const house=(x,y,s=1)=> <g transform={'translate('+x+' '+y+') scale('+s+')'}>
    {object('wall',1,'Thân nhà',null,paper('M0 0 81 -1 82 80 1 81Z','#F1CC7E'))}
    {object('roof',0,'Mái nhà',null,paper('M-12 1 40 -49 94 0Z','#E67B5D'))}
    {object('door',2,'Cửa nhà',null,<>{paper('M31 36 52 36 53 80 31 81Z','#799DB1')}<circle cx="47" cy="58" r="2" fill="#F8D786"/></>)}
    {object('window',1,'Cửa sổ',null,<>{paper('M8 21 25 20 26 38 8 39Z','#A5C9CE')}<path d="M17 21v17m-8-9h16" stroke="#688D94" strokeWidth="1.2"/></>)}
  </g>;
  const boat=(x,y,s=1)=> <g transform={'translate('+x+' '+y+') scale('+s+')'}><g className="boat-motion">
    {object('hull',5,'Thân thuyền',null,paper('M-42 0 43 -1 29 21 -28 22Z','#D9994C'))}
    {object('sail',0,'Buồm thuyền',null,<>{paper('M-1 -49 29 -7 -1 -7Z','#F2B866')}<path d="M-2 -51v52" stroke="#806C55" strokeWidth="1.7"/></>)}
  </g></g>;
  const slide=(x,y,s=1)=> <g transform={'translate('+x+' '+y+') scale('+s+')'}>
    <path d="M-8 -5v52m13-43v49m-14-32H5m-14 11H5m-14 11H5" fill="none" stroke="#9A7651" strokeWidth="3"/>
    {object('slide',4,'Mặt cầu trượt',null,paper('M0 -12 22 -12 79 32 57 32Z','#E68965'))}
    <path d="M63 33v12m12-12v12" stroke="#9A7651" strokeWidth="2.5"/>
  </g>;
  const cloud=(x,y,s=1)=>object('cloud-'+x,6,'Mây giấy','translate('+x+' '+y+') scale('+s+')',<g className="cloud-motion" filter={'url(#'+shadow+')'} fill="#FAF5E9" stroke="#B3C4C4" strokeWidth=".8">
    <circle cx="0" cy="0" r="13"/><circle cx="18" cy="-7" r="18"/><circle cx="37" cy="0" r="13"/><path d="M-1 0h40v13H-1Z"/>
  </g>,'cloud-object');
  return <svg role="group" className={'village-art '+(compact?'compact-art':'wide-art')} viewBox={staticArt?'480 0 720 330':compact?'0 0 480 190':'0 0 1200 330'}
    aria-label="Tranh làng hình học tương tác">
    <defs>
      <filter id={shadow} x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="1.3" dy="2.5" stdDeviation="1.7" floodColor="#5D5548" floodOpacity=".22"/></filter>
      <filter id={noise} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <rect x={staticArt?480:0} width={staticArt?720:'100%'} height="100%" fill="#DCEEF5"/>
    {compact?<>
      <path d="M0 135Q76 91 154 122T300 113Q390 80 480 112V190H0Z" fill="#A8C8A1"/>
      <path d="M0 151Q75 121 169 145T339 135Q418 111 480 132V190H0Z" fill="#85B392"/>
      <path d="M0 172Q98 144 191 166T356 157Q425 139 480 150V190H0Z" fill="#8CC6DC"/>
      {sun(420,34,.85)}{house(165,90,.9)}{kite(310,46,.9)}
    </>:<>
      <path d="M0 236Q113 183 234 223T460 203Q570 163 687 203T918 188Q1051 144 1200 192V330H0Z" fill="#B4D0A9"/>
      <path d="M0 260Q132 218 274 249T539 228Q665 185 795 222T1032 208Q1120 184 1200 206V330H0Z" fill="#89B593"/>
      <path d="M0 295Q145 262 300 283T573 263Q693 233 820 261T1034 247Q1126 231 1200 248V330H0Z" fill="#78A883"/>
      <path d="M0 313Q133 282 297 300T563 282Q683 254 804 286T1027 272Q1124 256 1200 268V330H0Z" fill="#87BED3"/>
      <path d="M0 324Q145 299 283 316M524 308q106-30 207-9m114 11q95 19 192-4m45-13 91-9" fill="none" stroke="#C1DFE7" strokeWidth="2" opacity=".75"/>
      {cloud(565,56,.88)}{cloud(946,42,.72)}{sun(1128,61,1.15)}
      {house(661,151,1.12)}{kite(854,83,1)}
      {slide(949,204,.95)}{boat(847,298,.84)}
      <g transform="translate(1089 186)">
      {object('trunk',2,'Thân cây',null,paper('M-5 4h10v41H-5Z','#A47E55'))}
      {object('tree',6,'Tán cây',null,<>
        <circle cx="0" cy="-9" r="22" fill="#6E9E72" stroke="#537C59" strokeWidth="1.2" filter={'url(#'+shadow+')'} className="village-paper"/>
      </>)}</g>
    </>}
    <rect x={staticArt?480:0} width={staticArt?720:'100%'} height="100%" filter={'url(#'+noise+')'} opacity=".065" style={{mixBlendMode:'multiply'}} pointerEvents="none"/>
  </svg>;
}
export function EntryVillage(){
  return <div className="entry-village" aria-hidden="true"><Scene staticArt/></div>;
}
export function VillageBanner({name,onContinue,onShape}){
  const [active,setActive]=useState(null),[game,setGame]=useState(false),[found,setFound]=useState(false),[hint,setHint]=useState('');
  function pick(item){
    if(found)return;
    if(item.shape===3){setFound(true);setHint('Chính xác! Diều hình thoi đã bay lên.');setActive(null)}
    else{setHint('Chưa đúng. Em thử tìm cánh diều nhé.');setActive(null)}
  }
  function open(shape){setActive(null);onShape(shape)}
  function start(){setGame(true);setFound(false);setHint('Em hãy tìm hình thoi');setActive(null)}
  function close(){setGame(false);setFound(false);setHint('');setActive(null)}
  const sceneProps={active,setActive,onOpen:open,game,found,onPick:pick};
  return <section className="village-banner" aria-label="Ngôi làng hình học">
    <div className="village-scene">
      <div className="village-desktop"><Scene {...sceneProps}/></div>
      <div className="village-mobile"><Scene compact {...sceneProps}/></div>
      <div className="village-greeting">
        <div className="village-kicker">NGÔI LÀNG HÌNH HỌC</div>
        <h1>Xin chào, {name}!</h1>
        <p>Cùng khám phá hình học trong ngôi làng giấy nhé.</p>
        <button className="learn-button" onClick={onContinue}>Học tiếp <ArrowRight size={18}/></button>
      </div>
    </div>
    <div className="village-game">
      {active&&!game?<div className="village-tooltip"><span>{active.label}: {names[active.shape]}</span>
        <button onClick={()=>open(active.shape)}>Mở hình <ArrowRight size={15}/></button></div>:
        <div className="game-copy">{found?<CheckCircle2 size={21}/>:<Gamepad2 size={21}/>}
        <span aria-live="polite">{game?hint:'Trò nhỏ trong làng'}</span></div>}
      {game?<div className="game-actions"><button onClick={start}><RotateCcw size={16}/> Chơi lại</button><button onClick={close}>Kết thúc</button></div>:
        <button className="game-start" onClick={start}>Tìm hình thoi <ArrowRight size={16}/></button>}
    </div>
  </section>;
}
