import React,{useId} from 'react';

const tones=['#E68164','#E9BC65','#85AFC0','#E48265','#DF805D','#DCA15D','#E9B958'];
export const objectNames=['Mái nhà','Cửa sổ','Cửa nhà','Cánh diều','Cầu trượt','Thân thuyền','Bánh xe'];
export function VillageObjectArt({index}){
  const id=useId().replace(/:/g,'')+'-stamp-shadow',tone=tones[index];
  const target=(d,fill=tone)=><path className="object-target" d={d} fill={fill} stroke="#86674D" strokeWidth="1.5" strokeLinejoin="round" filter={'url(#'+id+')'}/>;
  const backing=(d,fill)=><path d={d} fill={fill} stroke="#9F8A70" strokeOpacity=".65" strokeWidth="1.2" strokeLinejoin="round"/>;
  return <svg viewBox="0 0 112 85" className="village-card-art" aria-hidden="true">
    <defs><filter id={id} x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="1" dy="2" stdDeviation="1.2" floodColor="#65503A" floodOpacity=".22"/></filter></defs>
    {index===0&&<>{backing('M30 38h51v38H30Z','#F2D59C')}{backing('M49 52h14v24H49Z','#94B5BC')}{target('M19 39 55 9 93 39Z')}</>}
    {index===1&&<>{backing('M22 12h68v64H22Z','#F0D6A4')}{target('M35 20h42v42H35Z','#9BC3C7')}<path d="M56 20v42M35 41h42" stroke="#668B93" strokeWidth="1.8"/></>}
    {index===2&&<>{backing('M28 10h56v67H28Z','#F2D6A1')}{target('M43 19h27v58H43Z') }<circle cx="64" cy="51" r="2.5" fill="#F7E2A1"/></>}
    {index===3&&<><path d="M56 66q-15 6-5 13" fill="none" stroke="#967455" strokeWidth="1.6"/>{target('M56 5 79 35 56 65 33 35Z')}<path d="M56 5v60M33 35h46" stroke="#A65945" strokeWidth="1.2"/></>}
    {index===4&&<><path d="M22 30v46m13-38v38M21 45h14m-14 10h14m-14 10h14" stroke="#A88A64" strokeWidth="3" fill="none"/>{target('M29 20h16l48 39H77Z')}<path d="M80 59v17m10-17v17" stroke="#A88A64" strokeWidth="2.5"/></>}
    {index===5&&<><path d="M55 10v50" stroke="#8C765F" strokeWidth="2"/>{backing('M58 12 84 51H58Z','#F1C77C')}{target('M18 59 94 58 81 77 31 78Z')}</>}
    {index===6&&<><path d="M21 77h70" stroke="#A9987F" strokeWidth="1.5"/><circle className="object-target" cx="56" cy="41" r="32" fill={tone} stroke="#8F6E3D" strokeWidth="2" filter={'url(#'+id+')'}/>
      <circle cx="56" cy="41" r="23" fill="#F6DEA3" stroke="#A67D42" strokeWidth="1.5"/>
      <path d="M56 18v46M33 41h46M40 25l32 32m0-32L40 57" stroke="#A67D42" strokeWidth="1.6"/><circle cx="56" cy="41" r="4" fill="#A67D42"/></>}
  </svg>;
}
