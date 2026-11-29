import { normalizeKnowledgeCourse, type KnowledgeCourse } from "./knowledge.js";
import { knowledgeMastery, recordKnowledgeReview } from "./learningMastery.js";
export type LearningRecommendation={kind:"review"|"continue"|"start";courseId:string;courseTitle:string;lessonId:string;lessonTitle:string;subject:string;reason:string;minutes:number;priority:number};
export type DiagnosticQuestion={courseId:string;courseTitle:string;lessonId:string;lessonTitle:string;subject:string;prompt:string;options:string[];answerIndex:number;explanation:string;attempts:number;accuracy:number};
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
const validCourses=(values:unknown[])=>values.map(normalizeKnowledgeCourse).filter((c):c is KnowledgeCourse=>!!c);
export function learnerProfile(values:unknown[],now=new Date()){
 const courses=validCourses(values),mastery=knowledgeMastery(courses);
 const lessons=courses.filter(c=>c.unlocked).flatMap(c=>c.lessons.map(l=>({course:c,lesson:l})));
 const due=lessons.filter(x=>x.lesson.done&&x.lesson.reviewDueAt&&x.lesson.reviewDueAt.slice(0,10)<=now.toISOString().slice(0,10));
 const weak=lessons.filter(x=>x.lesson.assessmentAttempts>0&&x.lesson.assessmentCorrect/x.lesson.assessmentAttempts<.6);
 const subjects=[...new Set(weak.map(x=>x.course.subject))];
 const strong=[...new Set(lessons.filter(x=>x.lesson.reviewStreak>=3).map(x=>x.course.subject))];
 return {courses:courses.length,unlockedCourses:courses.filter(c=>c.unlocked).length,lessons:lessons.length,completedLessons:mastery.completedLessons,masteryPercent:mastery.masteryPercent,assessmentAccuracy:mastery.assessmentAccuracy,dueReviews:due.length,strongestSubjects:strong.slice(0,3),needsAttention:subjects.slice(0,3),recommendedMinutes:mastery.completedLessons===0?20:clamp(20+Math.round((100-mastery.masteryPercent)/10)*5,20,60),confidence:lessons.length<5?"building":lessons.length<20?"developing":"established"};
}
export function recommendLearning(values:unknown[],now=new Date(),limit=5):LearningRecommendation[]{
 const courses=validCourses(values).filter(c=>c.unlocked),out:LearningRecommendation[]=[];
 for(const c of courses)for(const l of c.lessons){
  const due=l.done&&!!l.reviewDueAt&&l.reviewDueAt.slice(0,10)<=now.toISOString().slice(0,10);
  const weak=l.assessmentAttempts>0&&l.assessmentCorrect/l.assessmentAttempts<.6;
  if(due||weak)out.push({kind:"review",courseId:c.id,courseTitle:c.title,lessonId:l.id,lessonTitle:l.title,subject:c.subject,reason:due?"Spaced revision is due. Retrieve the idea before rereading it.":"Assessment evidence suggests this concept needs another pass.",minutes:Math.min(20,Math.max(5,Math.round(l.estimatedMinutes/2))),priority:due?110:90});
 }
 for(const c of courses){const l=c.lessons.find(x=>!x.done);if(l&&!out.some(x=>x.lessonId===l.id))out.push({kind:c.lessons.some(x=>x.done)?"continue":"start",courseId:c.id,courseTitle:c.title,lessonId:l.id,lessonTitle:l.title,subject:c.subject,reason:c.lessons.some(x=>x.done)?"Continue the next unfinished lesson in this pathway.":"Begin an unlocked pathway to establish a baseline.",minutes:l.estimatedMinutes,priority:c.lessons.some(x=>x.done)?55:35});}
 return out.sort((a,b)=>b.priority-a.priority||a.minutes-b.minutes).slice(0,clamp(limit,1,12));
}
export function diagnosticQuestions(values:unknown[],limit=10):DiagnosticQuestion[]{
 const questions=validCourses(values).filter(c=>c.unlocked).flatMap(c=>c.lessons.filter(l=>!!l.question).map(l=>({
  courseId:c.id,courseTitle:c.title,lessonId:l.id,lessonTitle:l.title,subject:c.subject,prompt:l.question!.prompt,options:l.question!.options,answerIndex:l.question!.answerIndex,explanation:l.question!.explanation,attempts:l.assessmentAttempts,accuracy:l.assessmentAttempts?l.assessmentCorrect/l.assessmentAttempts:0
 })));
 return questions.sort((a,b)=>(a.attempts?1:0)-(b.attempts?1:0)||a.accuracy-b.accuracy||a.lessonTitle.localeCompare(b.lessonTitle)).slice(0,clamp(limit,1,30));
}
export function scoreDiagnostic(questions:DiagnosticQuestion[],answers:Record<string,number>){
 const answered=questions.filter(q=>Number.isInteger(answers[q.lessonId])&&answers[q.lessonId]>=0&&answers[q.lessonId]<q.options.length);
 const correct=answered.filter(q=>answers[q.lessonId]===q.answerIndex).length;
 return {total:questions.length,answered:answered.length,correct,incorrect:answered.length-correct,percent:answered.length?Math.round(correct/answered.length*100):0,unanswered:questions.length-answered.length};
}
export function applyDiagnosticResults(values:unknown[],questions:DiagnosticQuestion[],answers:Record<string,number>,now=new Date().toISOString()){
 let courses=validCourses(values),updated=0;
 for(const q of questions){const answer=answers[q.lessonId];if(!Number.isInteger(answer)||answer<0||answer>=q.options.length)continue;
  const result=recordKnowledgeReview(courses,q.courseId,q.lessonId,answer===q.answerIndex,now);
  if(result.changed){courses=result.courses;updated++;}
 }
 return {courses,updated,score:scoreDiagnostic(questions,answers)};
}
export function buildStudySession(values:unknown[],availableMinutes=30,now=new Date()){
 const budget=clamp(Math.floor(availableMinutes),5,240),items:LearningRecommendation[]=[];let remaining=budget;
 for(const item of recommendLearning(values,now,12)){if(item.minutes<=remaining){items.push(item);remaining-=item.minutes;}if(remaining<5)break;}
 return {budgetMinutes:budget,plannedMinutes:budget-remaining,remainingMinutes:remaining,items,focus:items.some(x=>x.kind==="review")?"Recall first, then repair gaps":"Learn one idea, explain it in your own words, then test yourself",empty:items.length===0};
}
export function localTutorReply(prompt:string,course?:KnowledgeCourse|null,lesson?:KnowledgeCourse["lessons"][number]){
 const context=lesson?" You are studying "+lesson.title+" in "+(course?.title||"your course")+". "+(lesson.summary||lesson.content.slice(0,350)):"";
 const q=prompt.trim().toLowerCase();
 if(!q)return "Tell me what you are working on, and I’ll help you reason through it.";
 if(/explain|what is|meaning|define|concept/.test(q))return "Let’s make the idea precise."+context+"\n\n1. State the core idea in one sentence.\n2. Connect it to a concrete example.\n3. Explain it back without looking.\n\nWhich part feels least clear?";
 if(/quiz|test|question|practice/.test(q))return "Let’s test understanding."+context+"\n\nWithout looking at your notes, explain the key idea in your own words. Give one example and one case where it would not apply.";
 if(/remember|memor|revise|revision/.test(q))return "Use active recall rather than rereading."+context+"\n\nClose the material, retrieve three key points, check what you missed, then revisit the weak point tomorrow.";
 return "I can help you work through that step by step."+context+"\n\nWhat do you already understand? Share your current reasoning or a small example, and we’ll identify the next useful step.";
}
