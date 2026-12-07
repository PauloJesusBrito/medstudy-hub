import { gradeResidencyTraining } from '@/lib/residency-training-content';
const headers={'Cache-Control':'no-store'};
export async function POST(req:Request){
 const raw=await req.text().catch(()=>'');
 if(raw.length>5500)return Response.json({error:'Bloco inválido.'},{status:413,headers});
 let body:unknown;
 try{body=JSON.parse(raw);}catch{}
 if(!body||typeof body!=='object'||!('ids' in body)||!('choices' in body)||!Array.isArray(body.ids)||!Array.isArray(body.choices)||body.ids.length>50||
    body.ids.some(i=>typeof i!=='string'||!/^res-[a-z0-9-]{1,90}$/.test(i))||
    body.choices.some(c=>c!==null&&(!Number.isInteger(c)||c<0||c>3)))
   return Response.json({error:'Bloco inválido.'},{status:400,headers});
 const grades=gradeResidencyTraining(body.ids,body.choices);
 return grades ? Response.json({grades},{headers}) : Response.json({error:'Questão ou alternativa inválida.'},{status:400,headers});
}
