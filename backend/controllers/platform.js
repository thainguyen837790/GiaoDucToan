import * as service from '../services/platform.js';
const handle=(fn,status=200)=>async(req,res,next)=>{
  try{res.status(status).json(await fn(req))}catch(error){next(error)}
};
export const state=handle(()=>service.snapshot());
export const register=handle(req=>service.register(req.body),201);
export const login=handle(req=>service.findProfile(req.body));
export const updateProfile=handle(req=>service.updateProfile(req.params.id,req.body));
export const classes=handle(req=>service.createClass(req.body),201);
export const members=handle(req=>service.addMember(req.body));
export const joinClass=handle(req=>service.joinClass(req.body));
export const assignments=handle(req=>service.saveAssignment(req.body),201);
export const editAssignment=handle(req=>service.saveAssignment(req.body,req.params.id));
export const removeAssignment=handle(req=>service.deleteAssignment(req.params.id));
export const progress=handle(req=>service.updateProgress(req.body));
export const results=handle(req=>service.submit(req.body),201);
export const practice=handle(req=>service.savePractice(req.body),201);
export const practiceAttempt=handle(req=>service.savePracticeAttempt(req.body),201);
export const gradeSubmission=handle(req=>service.gradeSubmission(req.params.id,req.body));
export const updateClass=handle(req=>service.updateClass(req.params.id,req.body));
export const deleteClass=handle(req=>service.deleteClass(req.params.id));
export const removeMember=handle(req=>service.removeMember(req.body));
export const saveStudent=handle(req=>service.saveStudent(req.body));
export const deleteStudent=handle(req=>service.deleteStudent(req.params.id));
export const assignmentAction=handle(req=>service.assignmentAction(req.params.id,req.body));
