import { staffProducts } from '@/lib/industry-products';
import { reviewProductPhoto } from '@/app/staff/review/industry/photo-actions';
import { reviewProduct } from '@/app/staff/review/industry/product-actions';
import IndustryProductImage from '@/components/IndustryProductImage';
import IndustryProductDetails from '@/components/IndustryProductDetails';
import { productState } from '@/lib/industry-product-labels';
export default async function StaffProductionReview(){
 let rows;try{rows=await staffProducts();}catch{}
 const today=new Date().toISOString().slice(0,10);
 return <section id="products" className="mt-10 scroll-mt-24">
  <h2 className="text-2xl font-bold">Industry Connection · Product Review</h2>
  <p className="mt-2 text-sm text-[#555]">Review each product independently of producer identity. Check authority, consent, product details, quantity, dates and whether the claim is a forecast or reported supply. Approval does not certify quality or guarantee stock. Keep evidence notes private; do not record personal documents.</p>
  {!rows?<p role="alert" className="mt-4">Unable to load products.</p>:rows.length===0?<p className="mt-4 rounded-xl border bg-white p-6">No product submissions yet.</p>:<div className="mt-4 space-y-4">{rows.map(row=><article key={row.id} className="rounded-xl border border-[#ded8c5] bg-white p-6">
   <h3 className="text-xl font-semibold">{row.name} · {row.producer_name}</h3><p className="mt-1 text-sm">{row.sector} · {row.municipality}, {row.province}, Angola</p>
   <p className="mt-2 font-semibold text-[#76570f]">{productState(row.status,'en')}{row.producer_current!=='1'?' · Producer verification no longer current':row.expires_on&&row.expires_on<today?' · Expired':''}</p>
   <IndustryProductDetails row={row} language="en"/>
   {row.photo_id&&(row.photo_status==='pending'||row.photo_status==='approved')&&<section className="mt-4 space-y-3 border-t pt-4">
    <h4 className="font-semibold">{row.photo_illustration_id?'AngolaLab AI illustration':'Product photograph'} · {row.photo_status==='approved'?'Approved':'Pending review'}</h4>
    <div className="max-w-sm overflow-hidden rounded-lg"><IndustryProductImage src={'/staff/review/industry/photo/'+row.photo_id} name={row.name??''} language="en" illustration={Boolean(row.photo_illustration_id)}/></div>
    <form action={reviewProductPhoto} className="space-y-3">
     <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="photo_id" value={row.photo_id}/>
     <label className="block text-sm font-semibold">Private image review note<textarea name="note" required minLength={20} maxLength={2000} rows={2} className="mt-2 block w-full rounded-lg border p-3 font-normal"/></label>
     {row.photo_status==='pending'?<><label className="flex gap-2 text-sm"><input type="checkbox" name="confirm"/> Image is suitable for this product and publication permission checked. Not proof of stock.</label>
      {row.photo_illustration_id&&<label className="flex gap-2 text-sm"><input type="checkbox" name="illustrative_confirm"/> AngolaLab AI illustration is relevant and does not misrepresent the actual product, producer or stock.</label>}
      <div className="flex flex-wrap gap-3"><button name="decision" value="approve" disabled={row.status!=='approved'||row.producer_current!=='1'||!row.expires_on||row.expires_on<today} className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white disabled:opacity-40">Approve image</button><button name="decision" value="reject" className="rounded-lg border border-red-700 px-4 py-2 text-red-700">Reject image</button></div>
     </>:<button name="decision" value="revoke" className="rounded-lg border border-red-700 px-4 py-2 text-red-700">Remove image from public view</button>}
    </form>
   </section>}
   <p className="mt-3 text-sm">Consent recorded: {row.consent_at}</p>
   {row.review_note&&<p className="mt-2 text-sm">Previous private review: {row.review_note}</p>}
   {(row.status==='pending'||row.status==='approved')&&<form action={reviewProduct} className="mt-4 space-y-3 border-t pt-4">
    <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="expected" value={row.updated_at??''}/>
    <label className="block text-sm font-semibold">Private evidence / decision note<textarea name="note" required minLength={20} maxLength={2000} rows={3} className="mt-2 block w-full rounded-lg border p-3 font-normal"/></label>
    {row.status==='pending'?<><label className="flex gap-2 text-sm"><input type="checkbox" name="confirm"/> Product details, declared quantity, dates, consent and evidence reviewed separately from producer identity.</label><div className="flex flex-wrap gap-3"><button name="decision" value="approve" disabled={row.producer_current!=='1'||!row.expires_on||row.expires_on<today||(row.availability==='forecast'&&(!row.available_on||row.available_on<today))} className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white disabled:opacity-40">Approve product</button><button name="decision" value="reject" className="rounded-lg border border-red-700 px-4 py-2 text-red-700">Reject product</button></div></>:<button name="decision" value="revoke" className="rounded-lg border border-red-700 px-4 py-2 text-red-700">Revoke product verification</button>}
   </form>}
  </article>)}</div>}
 </section>;
}
