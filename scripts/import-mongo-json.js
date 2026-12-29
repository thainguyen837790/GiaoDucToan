import 'dotenv/config';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {prisma,disconnectDatabase} from '../backend/config/database.js';

const directory=process.argv[2];
if(!directory)throw Error('Cách dùng: npm run db:import -- <thư mục JSON>');
const collections={
  users:'user',students:'student',classes:'class',assignments:'assignment',
  questions:'question',submissions:'submission',submissionArchives:'submissionArchive',
  learningProgress:'learningProgress',practice:'practice',practiceAttempts:'practiceAttempt'
};
function unwrap(value){
  if(Array.isArray(value))return value.map(unwrap);
  if(value && typeof value==='object'){
    if('$date' in value)return new Date(unwrap(value.$date));
    if('$numberLong' in value)return Number(value.$numberLong);
    if('$numberInt' in value)return Number(value.$numberInt);
    if('$numberDouble' in value)return Number(value.$numberDouble);
    return Object.fromEntries(Object.entries(value).filter(([k])=>k!=='_id'&&k!=='__v').map(([k,v])=>[k,unwrap(v)]));
  }
  return value;
}
try{
  for(const [collection,delegate] of Object.entries(collections)){
    let rows;
    try{rows=unwrap(JSON.parse(await readFile(join(directory,collection+'.json'),'utf8')))}
    catch(error){if(error.code==='ENOENT')continue;throw error}
    if(!Array.isArray(rows))throw Error(collection+' phải là mảng JSON');
    for(const row of rows){
      if(typeof row.id!=='string')throw Error(collection+' có bản ghi thiếu id');
      if(typeof row.date==='string')row.date=new Date(row.date);
      // Leave nullable JSON fields unset when the exported value is null.
      for(const key of Object.keys(row))if(row[key]===null)delete row[key];
    }
    const result=await prisma[delegate].createMany({data:rows,skipDuplicates:true});
    console.log(collection+': thêm '+result.count+' / '+rows.length);
  }
}catch(error){
  console.error('Nhập dữ liệu thất bại:',error.message);
  process.exitCode=1;
}finally{await disconnectDatabase()}
