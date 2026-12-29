import React from 'react';
import axios from 'axios';
export const client=axios.create({baseURL:'/api'});
export async function api(path,data){
  try{return (await (data===undefined?client.get(path):client.post(path,data))).data}
  catch(error){throw Error(error.response?.data?.error||'Không kết nối được máy chủ.')}
}
export function Head({title,desc}){return <div className="pagehead"><h1>{title}</h1><div className="muted">{desc}</div></div>}
