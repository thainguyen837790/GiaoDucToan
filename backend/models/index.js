import {randomUUID} from 'node:crypto';
import {Prisma} from '@prisma/client';
import {prisma} from '../config/database.js';

// Compatibility layer for the document-shaped objects used by the teaching services.
function model(name,{arrays=[],json=[]}={}){
  const delegate=prisma[name];
  function where(filter={}){
    return Object.fromEntries(Object.entries(filter).map(([key,value])=>{
      if(value && typeof value==='object' && '$in' in value)return [key,{in:value.$in}];
      if(arrays.includes(key) && typeof value==='string')return [key,{has:value}];
      return [key,value];
    }));
  }
  function data(value){
    return Object.fromEntries(Object.entries(value).filter(([key,v])=>v!==undefined && key!=='_id')
      .map(([key,v])=>[key,json.includes(key) ? (v===null ? Prisma.DbNull : JSON.parse(JSON.stringify(v))) : v]));
  }
  function hydrate(row,isNew=false){
    if(!row)return null;
    Object.defineProperties(row,{
      toObject:{value(){return {...this}}},
      markModified:{value(){}},
      save:{value:async function(){
        const {id,...fields}=this;
        const saved=isNew ? await delegate.create({data:data({id,...fields})})
          : await delegate.update({where:{id},data:data(fields)});
        isNew=false;
        return hydrate(saved);
      }}
    });
    return row;
  }
  function query(filter,single){
    const run=async lean=>{
      const result=single ? await delegate.findFirst({where:where(filter)}) : await delegate.findMany({where:where(filter)});
      return lean ? result : single ? hydrate(result) : result.map(row=>hydrate(row));
    };
    return {lean:()=>run(true),then:(resolve,reject)=>run(false).then(resolve,reject)};
  }
  function changes(row,update){
    const out={...(update.$set||{})};
    for(const [key,value] of Object.entries(update.$addToSet||{}))out[key]=[...new Set([...(row[key]||[]),value])];
    for(const [key,value] of Object.entries(update.$pull||{}))out[key]=(row[key]||[]).filter(v=>v!==value);
    return out;
  }
  return class Document {
    constructor(fields){return hydrate({id:randomUUID(),...fields},true)}
    static find(filter={}){return query(filter,false)}
    static findOne(filter){return query(filter,true)}
    static async exists(filter){return !!await delegate.findFirst({where:where(filter),select:{id:true}})}
    static countDocuments(filter={}){return delegate.count({where:where(filter)})}
    static async create(fields){return hydrate(await delegate.create({data:data(fields)}))}
    static async insertMany(rows){return Promise.all(rows.map(row=>this.create(row)))}
    static async findOneAndUpdate(filter,update,options={}){
      const row=await delegate.findFirst({where:where(filter)});
      if(!row){
        if(!options.upsert)return null;
        return this.create({...filter,...(update.$setOnInsert||{}),...(update.$set||{})});
      }
      return hydrate(await delegate.update({where:{id:row.id},data:data(changes(row,update))}));
    }
    static async findOneAndDelete(filter){
      const row=await delegate.findFirst({where:where(filter)});
      return row ? hydrate(await delegate.delete({where:{id:row.id}})) : null;
    }
    static deleteOne(filter){return delegate.deleteMany({where:where(filter)})}
    static deleteMany(filter){return delegate.deleteMany({where:where(filter)})}
    static async updateMany(filter,update){
      const rows=await delegate.findMany({where:where(filter)});
      await Promise.all(rows.map(row=>delegate.update({where:{id:row.id},data:data(changes(row,update))})));
      return {count:rows.length};
    }
  };
}
export const User=model('user');
export const Student=model('student');
export const Class=model('class',{arrays:['students']});
export const Assignment=model('assignment',{arrays:['students','questions'],json:['reminders']});
export const Question=model('question',{arrays:['options'],json:['answer','drawing']});
export const Submission=model('submission',{json:['answers','manual']});
export const SubmissionArchive=model('submissionArchive',{json:['submission']});
export const LearningProgress=model('learningProgress',{arrays:['flags'],json:['answers','strokes']});
export const Practice=model('practice',{arrays:['questionIds']});
export const PracticeAttempt=model('practiceAttempt',{json:['answer']});
