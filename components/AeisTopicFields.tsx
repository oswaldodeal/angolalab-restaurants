'use client';
import {useState} from 'react';
import {researchTopics} from '@/lib/aeis-topics';
export default function AeisTopicFields({field}:{field:string}){const [stream,setStream]=useState('markets');return <><label className="block">Research stream<select name="stream" value={stream} onChange={e=>setStream(e.target.value)} required className={field}>{Object.keys(researchTopics).map(s=><option key={s} value={s}>{s}</option>)}</select></label><label className="block">Research topic<select key={stream} name="topic" required className={field} defaultValue=""><option value="" disabled>Select topic</option>{researchTopics[stream].map(([id,en,pt])=><option key={id} value={id}>{en} / {pt}</option>)}</select></label></>}
