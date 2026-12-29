import mongoose from 'mongoose';
import {randomUUID} from 'node:crypto';
const {Schema}=mongoose;
const key={type:String,default:randomUUID};
const options={versionKey:false,id:false};
function model(name,fields,collection){
  return mongoose.model(name,new Schema({id:{...key,unique:true},...fields},options),collection);
}
export const User=model('User',{name:{type:String,required:true},role:{type:String,enum:['student','teacher','admin'],required:true}},'users');
export const Student=model('Student',{userId:{type:String,required:true,unique:true},notes:String},'students');
export const Class=model('Class',{name:{type:String,required:true},teacher:String,students:[String]},'classes');
export const Assignment=model('Assignment',{title:String,topic:String,grade:String,level:String,deadline:String,instructions:String,notebookEnabled:{type:Boolean,default:true},students:[String],questions:[String],teacher:String,reminders:Schema.Types.Mixed},'assignments');
export const Question=model('Question',{assignment:String,text:String,type:String,options:[String],answer:Schema.Types.Mixed,solution:String,shape:Number,drawing:Schema.Types.Mixed},'questions');
export const Submission=model('Submission',{assignment:String,student:String,answers:Schema.Types.Mixed,score:Number,total:Number,date:Date,duration:Number,manual:Schema.Types.Mixed,feedback:String,pending:Boolean},'submissions');
export const SubmissionArchive=model('SubmissionArchive',{submission:Schema.Types.Mixed,date:Date},'submissionArchives');
export const LearningProgress=model('LearningProgress',{assignment:String,student:String,answers:Schema.Types.Mixed,flags:[Number],strokes:Schema.Types.Mixed,started:Number},'learningProgress');
export const Practice=model('Practice',{student:String,score:Number,total:Number,date:Date,station:Number,questionIds:[String],clientId:String},'practice');
export const PracticeAttempt=model('PracticeAttempt',{student:String,question:String,answer:Schema.Types.Mixed,correct:Boolean,attempt:Number,date:Date,clientId:String},'practiceAttempts');
