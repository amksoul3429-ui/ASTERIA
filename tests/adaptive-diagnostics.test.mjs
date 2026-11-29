import test from "node:test";
import assert from "node:assert/strict";
import {diagnosticQuestions,scoreDiagnostic,applyDiagnosticResults,recommendLearning,learnerProfile} from "../.test-build/adaptiveLearning.js";
const course={id:"biology",title:"Biology",subject:"Science",level:"Foundation",unlocked:true,lessons:[
{id:"cell",title:"Cell structure",done:true,estimatedMinutes:20,question:{prompt:"What is the cell's control centre?",options:["Nucleus","Membrane","Ribosome"],answerIndex:0,explanation:"The nucleus stores DNA and regulates cell activity."},reviewIntervalDays:0,reviewStreak:0,assessmentAttempts:0,assessmentCorrect:0},
{id:"energy",title:"Cell energy",done:true,estimatedMinutes:20,question:{prompt:"Which organelle releases usable energy?",options:["Nucleus","Mitochondrion","Vacuole"],answerIndex:1,explanation:"Mitochondria generate most ATP."},reviewIntervalDays:0,reviewStreak:0,assessmentAttempts:2,assessmentCorrect:0}
]};
test("diagnostic prioritises unseen and low-accuracy concepts",()=>{const q=diagnosticQuestions([course],5);assert.equal(q[0].lessonId,"cell");assert.equal(q[1].lessonId,"energy");});
test("diagnostic score counts answered and unanswered safely",()=>{const q=diagnosticQuestions([course]);const s=scoreDiagnostic(q,{cell:0});assert.equal(s.correct,1);assert.equal(s.answered,1);assert.equal(s.unanswered,1);assert.equal(s.percent,100);});
test("diagnostic results update assessment and spaced-revision records",()=>{const q=diagnosticQuestions([course]);const r=applyDiagnosticResults([course],q,{cell:0,energy:0},"2026-11-29T12:00:00.000Z");assert.equal(r.updated,2);const c=r.courses[0];assert.equal(c.lessons[0].assessmentCorrect,1);assert.equal(c.lessons[0].reviewDueAt,"2026-11-30T12:00:00.000Z");assert.equal(c.lessons[1].assessmentAttempts,3);assert.equal(c.lessons[1].reviewStreak,0);});
test("weak diagnostic evidence elevates the concept in recommendations",()=>{const r=recommendLearning([course]);assert.equal(r[0].lessonId,"energy");assert.equal(learnerProfile([course]).needsAttention[0],"Science");});
