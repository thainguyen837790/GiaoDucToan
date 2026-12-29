import {createServer} from 'vite';
import React from 'react';
import {renderToString} from 'react-dom/server';
import assert from 'node:assert/strict';
const server=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try{
  const {Lab}=await server.ssrLoadModule('/src/Lab.jsx');
  const {Teacher}=await server.ssrLoadModule('/src/Teacher.jsx');
  const {StudentTasks}=await server.ssrLoadModule('/src/StudentTasks.jsx');
  const {Practice}=await server.ssrLoadModule('/src/Practice.jsx');
  const {PracticeNotebook}=await server.ssrLoadModule('/src/PracticeNotebook.jsx');
  const {PracticeReport}=await server.ssrLoadModule('/src/PracticeReport.jsx');
  const {Calculator}=await server.ssrLoadModule('/src/Calculator.jsx');
  const {StudentOverview}=await server.ssrLoadModule('/src/StudentOverview.jsx');
  const data={profiles:[],classes:[],assignments:[],results:[],progress:[],practice:[],attempts:[]};
  for(const Component of [Lab,Teacher,Calculator,Practice,PracticeNotebook,PracticeReport,StudentTasks,StudentOverview]){
    const html=renderToString(React.createElement(Component,{data,profile:{id:'test',name:'Học sinh'},refresh:async()=>{},navigate:()=>{}}));
    assert.ok(html.length>100);
  }
  const populated={
    profiles:[],classes:[],practice:[{student:'s1',score:2,total:3}],
    assignments:[{id:'a1',title:'Chu vi hình chữ nhật',topic:'Chu vi',deadline:'2030-01-01',students:['s1']}],
    results:[],progress:[{assignment:'a1',student:'s1'}]
  };
  const overview=renderToString(React.createElement(StudentOverview,{
    data:populated,profile:{id:'s1',name:'Minh Anh'},navigate:()=>{}
  }));
  for(const text of ['Minh Anh','Chu vi hình chữ nhật','Đang làm','Chu vi','Nhận xét của giáo viên']){
    assert.ok(overview.includes(text),text+' missing');
  }
  console.log('React component rendering passed.');
}finally{await server.close()}
