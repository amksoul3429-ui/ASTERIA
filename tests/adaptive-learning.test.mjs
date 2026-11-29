import test from "node:test";
import assert from "node:assert/strict";
import {learnerProfile,recommendLearning,buildStudySession} from "../.test-build/adaptiveLearning.js";
const course={id:"math",title:"Algebra",subject:"Mathematics",level:"Beginner",unlocked:true,lessons:[
{id:"review",title:"Linear equations",done:true,estimatedMinutes:20,reviewDueAt:"2026-11-28T00:00:00.000Z",reviewStreak:1,reviewIntervalDays:1,assessmentAttempts:2,assessmentCorrect:1},
{id:"next",title:"Quadratics",done:false,estimatedMinutes:25,reviewStreak:0,reviewIntervalDays:0,assessmentAttempts:0,assessmentCorrect:0}]};
test("learner profile is derived from unlocked learning records",()=>{const p=learnerProfile([course],new Date("2026-11-29T12:00:00.000Z"));assert.equal(p.lessons,2);assert.equal(p.completedLessons,1);assert.equal(p.dueReviews,1);assert.equal(p.assessmentAccuracy,50);assert.equal(p.confidence,"building");});
test("recommendations prioritise spaced reviews",()=>{const r=recommendLearning([course],new Date("2026-11-29T12:00:00.000Z"));assert.equal(r[0].lessonId,"review");assert.equal(r[0].kind,"review");assert.ok(r.some(x=>x.lessonId==="next"&&x.kind==="continue"));});
test("session builder never exceeds available time",()=>{const s=buildStudySession([course],15,new Date("2026-11-29T12:00:00.000Z"));assert.ok(s.plannedMinutes<=15);assert.equal(s.items[0].lessonId,"review");});
test("empty course list yields no recommendations",()=>{assert.equal(recommendLearning([]).length,0);});
