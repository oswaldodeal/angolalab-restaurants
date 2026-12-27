'use client';
import {useActionState,useState} from 'react';
import {investigateTravel,type InvestigationResult} from '@/app/staff/review/travel/experiences/investigation-actions';
function AccessForm({order}:{order:string}){
 const [state,action,pending]=useActionState(investigateTravel,{status:''} as InvestigationResult);
 return <div className="space-y-3"><form action={action} className="space-y-3"><input type="hidden" name="order" value={order}/><label className="block text-sm font-semibold">Investigation reason<textarea name="reason" required minLength={30} maxLength={1000} className="mt-1 block w-full rounded border p-2" /></label><label className="flex gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" required/>I confirm this access is necessary for this report and will be audited.</label><button disabled={pending} className="rounded border border-[#b18d32] px-3 py-2 font-semibold">{pending?'Recording access…':'Record reason and open conversation'}</button></form>{state.status==='opened'?<section className="space-y-2"><p className="text-sm">Access recorded: {state.auditId}. Latest 100 messages at most.</p>{state.messages?.length?state.messages.map((m,i)=><div key={i} className="rounded border p-3"><p className="text-xs font-semibold">{m.role} · {m.date} UTC</p><p className="whitespace-pre-wrap break-words">{m.body}</p></div>):<p>No messages recorded.</p>}</section>:state.status&&<p role="status" className="text-sm">{state.status==='identity-required'?'An individually authorised investigator account is required.':state.status==='invalid'?'Enter a reason of 30–1000 characters and confirm.':'Access denied or temporarily unavailable.'}</p>}</div>;
}
export default function TravelInvestigation({order}:{order:string}){
 const [open,setOpen]=useState(false);
 return <div className="mt-4 border-t pt-3"><button className="font-semibold text-[#76570f]" onClick={()=>setOpen(v=>!v)}>{open?'Close investigation view':'Investigate private communication'}</button>{open&&<div className="mt-3"><AccessForm order={order}/></div>}</div>;
}
