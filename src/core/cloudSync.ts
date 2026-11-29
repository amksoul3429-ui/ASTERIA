import {validateAppData,type AppData} from "./storage.js";
const CONFIG_KEY="asteria-cloud-config-v1";
const SESSION_KEY="asteria-cloud-session-v1";
export type CloudConfig={url:string;anonKey:string};
export type CloudSession={access_token:string;refresh_token:string;expires_at:number;user:{id:string;email?:string}};
type AuthResponse={access_token?:string;refresh_token?:string;expires_in?:number;expires_at?:number;user?:{id?:string;email?:string};msg?:string;message?:string;error_description?:string;error?:string};
const browser=()=>typeof window!=="undefined";
export function readCloudConfig():CloudConfig{if(!browser())return {url:"",anonKey:""};try{return JSON.parse(localStorage.getItem(CONFIG_KEY)||'{"url":"","anonKey":""}')}catch{return {url:"",anonKey:""}}}
export function writeCloudConfig(config:CloudConfig){if(!browser())return;localStorage.setItem(CONFIG_KEY,JSON.stringify({url:config.url.trim().replace(/\/$/,""),anonKey:config.anonKey.trim()}));}
export function readCloudSession():CloudSession|null{if(!browser())return null;try{const s=JSON.parse(sessionStorage.getItem(SESSION_KEY)||"null");return s&&typeof s.access_token==="string"&&typeof s.refresh_token==="string"&&typeof s.user?.id==="string"?s:null}catch{return null}}
function saveSession(raw:AuthResponse):CloudSession{
 if(!raw.access_token||!raw.refresh_token||!raw.user?.id)throw new Error("Authentication response did not include a complete session. Check email confirmation settings.");
 const session:CloudSession={access_token:raw.access_token,refresh_token:raw.refresh_token,expires_at:raw.expires_at||Math.floor(Date.now()/1000)+(raw.expires_in||3600),user:{id:raw.user.id,email:raw.user.email}};
 sessionStorage.setItem(SESSION_KEY,JSON.stringify(session));return session;
}
function clearSession(){if(browser())sessionStorage.removeItem(SESSION_KEY)}
export function validateCloudConfig(config:CloudConfig){const url=config.url.trim().replace(/\/$/,"");if(!/^https:\/\//i.test(url)&&!/^http:\/\/localhost(?::\d+)?$/i.test(url))throw new Error("Use your HTTPS Supabase project URL.");if(!config.anonKey.trim())throw new Error("Enter the Supabase publishable/anon key.");const key=config.anonKey.trim();if(key.startsWith("sb_secret_"))throw new Error("A Supabase secret/service-role key must never be used in the browser. Use the public publishable/anon key.");if(key.startsWith("eyJ")){try{const payload=JSON.parse(atob(key.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));if(payload.role==="service_role")throw new Error("A Supabase service-role key must never be used in the browser.");}catch(error){if(error instanceof Error&&error.message.includes("service-role"))throw error;}}return {url,anonKey:key}}
async function requestJson(url:string,init:RequestInit){const response=await fetch(url,init);const raw=await response.text();let body:any={};try{body=raw?JSON.parse(raw):{}}catch{body={message:raw}}if(!response.ok)throw new Error(body.msg||body.message||body.error_description||body.error||"Cloud request failed ("+response.status+").");return body}
async function auth(config:CloudConfig,path:string,body:unknown){const c=validateCloudConfig(config);return requestJson(c.url+"/auth/v1/"+path,{method:"POST",headers:{"content-type":"application/json","apikey":c.anonKey},body:JSON.stringify(body)}) as Promise<AuthResponse>}
export async function createCloudAccount(config:CloudConfig,email:string,password:string):Promise<CloudSession|null>{const raw=await auth(config,"signup",{email:email.trim(),password});if(!raw.access_token){clearSession();return null;}return saveSession(raw)}
export async function signInCloudAccount(config:CloudConfig,email:string,password:string){return saveSession(await auth(config,"token?grant_type=password",{email:email.trim(),password}))}
export async function requestPasswordReset(config:CloudConfig,email:string,redirectTo:string){const c=validateCloudConfig(config);await requestJson(c.url+"/auth/v1/recover",{method:"POST",headers:{"content-type":"application/json","apikey":c.anonKey},body:JSON.stringify({email:email.trim(),redirect_to:redirectTo})});}
export async function signOutCloudAccount(config:CloudConfig){const session=readCloudSession();if(!session){clearSession();return;}const c=validateCloudConfig(config);try{await fetch(c.url+"/auth/v1/logout",{method:"POST",headers:{"apikey":c.anonKey,"Authorization":"Bearer "+session.access_token}})}finally{clearSession()}}
export async function currentCloudSession(config:CloudConfig):Promise<CloudSession|null>{
 let session=readCloudSession();if(!session)return null;
 if(session.expires_at>Date.now()/1000+60)return session;
 try{const raw=await auth(config,"token?grant_type=refresh_token",{refresh_token:session.refresh_token});session=saveSession(raw);return session}catch{clearSession();return null}
}
async function authorized(config:CloudConfig,path:string,init:RequestInit={}){
 const c=validateCloudConfig(config),session=await currentCloudSession(c);if(!session)throw new Error("Your cloud session expired. Sign in again.");
 return requestJson(c.url+path,{...init,headers:{apikey:c.anonKey,Authorization:"Bearer "+session.access_token,"content-type":"application/json",...(init.headers||{})}});
}
export async function uploadCloudSnapshot(config:CloudConfig,data:AppData){
 const session=await currentCloudSession(config);if(!session)throw new Error("Sign in before uploading.");
 const payload={user_id:session.user.id,data:validateAppData(data),updated_at:new Date().toISOString()};
 await authorized(config,"/rest/v1/asteria_profiles?on_conflict=user_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(payload)});
}
export async function downloadCloudSnapshot(config:CloudConfig):Promise<{data:AppData;updatedAt:string}|null>{
 const session=await currentCloudSession(config);if(!session)throw new Error("Sign in before downloading.");
 const query="/rest/v1/asteria_profiles?select=data,updated_at&user_id=eq."+encodeURIComponent(session.user.id)+"&limit=1";
 const rows=await authorized(config,query,{method:"GET"});if(!Array.isArray(rows)||!rows.length)return null;
 if(!rows[0].data||typeof rows[0].data!=="object")throw new Error("The cloud snapshot is not a valid ASTERIA data object.");
 return {data:validateAppData(rows[0].data),updatedAt:String(rows[0].updated_at||"")};
}
