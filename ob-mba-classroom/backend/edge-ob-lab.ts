import {createClient} from "npm:@supabase/supabase-js@2.57.0";
const origin="https://hassnboudlaie.github.io";
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const headers={"content-type":"application/json; charset=utf-8","cache-control":"no-store","access-control-allow-origin":origin,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type","vary":"Origin"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{headers,status});
const fail=(error:string,status:number)=>reply({ok:false,error},status);
const cases=new Set([40,41,42,43,44,45,50,51,52,53,54,55]);
const valid=(value:unknown,max:number)=>typeof value==="number"&&Number.isInteger(value)&&value>=0&&value<=max;
Deno.serve(async req=>{
 if(req.headers.get("origin")&&req.headers.get("origin")!==origin)return fail("origin",403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return fail("method",405);
 try{
 const raw=await req.text();if(raw.length>2048)return fail("request_too_large",413);
 const p=JSON.parse(raw);
 if(!p||typeof p.token!=="string"||!/^[a-f0-9]{64}$/.test(p.token))return fail("session_required",401);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(p.token))),x=>x.toString(16).padStart(2,"0")).join("");
 const {data:s,error:sessionError}=await db.from("mba_ob_sessions").select("role,student_id,expires_at,revoked_at").eq("token_hash",hash).maybeSingle();
 if(sessionError)return fail("unavailable",503);
 if(!s||s.revoked_at||!(Date.parse(s.expires_at)>Date.now()))return fail("session_required",401);
 if(p.action==="teacherList"){
  if(s.role!=="teacher")return fail("teacher_only",403);
  const {data,error}=await db.from("mba_ob_lab_completions").select("case_id,completed_at,mba_ob_students!inner(full_name,disabled_at,merged_into,approval_status)").is("mba_ob_students.disabled_at",null).is("mba_ob_students.merged_into",null).eq("mba_ob_students.approval_status","approved").order("completed_at",{ascending:false}).limit(800);
  if(error)return fail("unavailable",503);
  type RecordRow={case_id:number;completed_at:string;mba_ob_students:{full_name:string}|{full_name:string}[]};
  const rows=(data as unknown as RecordRow[]).map(r=>({case_id:r.case_id,completed_at:r.completed_at,name:(Array.isArray(r.mba_ob_students)?r.mba_ob_students[0]:r.mba_ob_students)?.full_name||""}));
  return reply({ok:true,rows});
 }
 if(s.role!=="student"||!s.student_id)return fail("student_only",403);
 const {data:u,error:studentError}=await db.from("mba_ob_students").select("approval_status,disabled_at,merged_into").eq("id",s.student_id).maybeSingle();
 if(studentError)return fail("unavailable",503);
 if(!u||u.approval_status!=="approved"||u.disabled_at||u.merged_into)return fail("approval_required",403);
 if(p.action==="complete"){
  if(!cases.has(p.caseId)||!valid(p.lens,p.caseId>=50&&p.caseId<=52?2:1)||!valid(p.decision,1)||!valid(p.revision,1))return fail("invalid_case",400);
  const {error}=await db.from("mba_ob_lab_completions").upsert({student_id:s.student_id,case_id:p.caseId,lens:p.lens,decision:p.decision,revision:p.revision},{onConflict:"student_id,case_id",ignoreDuplicates:true});
  if(error)return fail("unavailable",503);
 }else if(p.action!=="mine"){return fail("action",400)}
 const {data,error}=await db.from("mba_ob_lab_completions").select("case_id").eq("student_id",s.student_id).order("case_id");
 if(error)return fail("unavailable",503);
 return reply({ok:true,cases:(data||[]).map(r=>r.case_id)});
 }catch{return fail("invalid_request",400)}
});
