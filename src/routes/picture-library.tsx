import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useIsOwner } from '@/lib/owner';
import { slotCatalogue } from '@/components/GuidePictureSlots';
import { matchPictureSlots, validPicture } from '@/lib/pictureSlots';
export const Route=createFileRoute('/picture-library')({
  validateSearch:(s:Record<string,unknown>): {slot?:string} => (typeof s['slot']==='string'?{slot:s['slot']}:{}),
  head:()=>({meta:[{title:'Picture uploads and named slots – GP Atlas'},{name:'description',content:'Owner and editor teaching-picture uploads with chapter and heading matching.'},{property:'og:title',content:'Picture uploads – GP Atlas'},{property:'og:description',content:'Match licensed teaching pictures to named chapter slots.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}), component:PictureLibrary,
});
function PictureLibrary(){
 const editor=useIsOwner(); const {slot:initial}=Route.useSearch(); const qc=useQueryClient();
 const slots=useQuery({queryKey:['picture-slot-catalogue'],queryFn:slotCatalogue});
 const [file,setFile]=useState<File|null>(null); const [selected,setSelected]=useState(initial ?? ''); const [query,setQuery]=useState(''); const [caption,setCaption]=useState(''); const [credit,setCredit]=useState(''); const [consent,setConsent]=useState(false);
 const [preview,setPreview]=useState(''); const [saved,setSaved]=useState('');
 const matches=file?matchPictureSlots(file.name,slots.data ?? []):[];
 const choices=(slots.data ?? []).filter(s=>s.id===selected || (query ? `${s.title} ${s.heading} ${s.chapter} ${s.id}`.toLowerCase().includes(query.toLowerCase()) : matches.some(m=>m.id===s.id))).slice(0,100);
 const pick=async(f:File|undefined)=>{setSaved(''); if(!f)return; setFile(f); const match=matchPictureSlots(f.name,slots.data ?? []); if(match.length===1)setSelected(match[0]!.id); const reader=new FileReader(); reader.onload=()=>setPreview(typeof reader.result==='string'?reader.result:''); reader.readAsDataURL(f);};
 const save=useMutation({mutationFn:async()=>{
  if(!editor || !file || !validPicture(file) || !consent)throw new Error('Choose a valid, de-identified teaching picture.');
  const slot=slots.data?.find(s=>s.id===selected); if(!slot)throw new Error('Choose a named picture slot.');
  const {data:user,error:authError}=await supabase.auth.getUser(); if(authError || !user.user)throw new Error('Sign in as owner or editor.');
  const path=`teaching/${crypto.randomUUID()}.${file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg'}`;
  const {error:uploadError}=await supabase.storage.from('guide-pictures').upload(path,file,{contentType:file.type});if(uploadError)throw uploadError;
  const {error}=await supabase.from('guide_pictures').upsert({slot_id:slot.id,guide_slug:slot.guide,heading:slot.heading,object_path:path,caption:caption.trim(),attribution:credit.trim(),uploaded_by:user.user.id,updated_at:new Date().toISOString()});
  if(error){await supabase.storage.from('guide-pictures').remove([path]);throw error;} return slot;
 },onSuccess:(slot)=>{setSaved(slot.guide);qc.invalidateQueries({queryKey:['guide-pictures',slot.guide]});}});
 if(!editor)return <main className="mx-auto max-w-3xl p-6"><h1 className="text-2xl font-bold text-primary">Picture library</h1><p>Picture uploads are available to the owner and editors.</p><Link to="/owner" className="underline">Owner &amp; editor sign-in</Link></main>;
 return <main className="mx-auto max-w-4xl space-y-4 p-6"><Link to="/owner" className="underline">← Owner dashboard</Link><h1 className="font-display text-3xl font-bold text-primary">Add pictures to chapters</h1><p>Match by filename, chapter title or named slot. The app suggests destinations, not clinical diagnoses. Check the picture and destination before attaching.</p><p className="text-sm text-muted-foreground">PNG, JPEG or WebP, up to 10 MB. Educational images only: remove patient identifiers and confirm permission and licence. Your clinical captions remain essential.</p>
 <label className="block font-semibold">Picture file<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>void pick(e.target.files?.[0])} className="mt-1 block w-full rounded border p-2"/></label>
 {file && !validPicture(file) && <p role="alert">Use PNG, JPEG or WebP, no larger than 10 MB.</p>}
 {preview && <img src={preview} alt="Upload preview" width={800} height={600} className="max-h-96 w-full object-contain"/>}
 {file && <p>{matches.length===1?'One matching slot found. Check it below.':matches.length?'Several possible slots found. Choose the correct destination.':'No filename match. Search for the chapter or heading below.'}</p>}
 <label className="block font-semibold">Find chapter or picture slot<input value={query} onChange={e=>setQuery(e.target.value)} className="block w-full rounded border p-2" placeholder="e.g. pedigree, clinical assessment, genetics"/></label>
 <label className="block font-semibold">Destination slot<select value={selected} onChange={e=>setSelected(e.target.value)} className="block w-full rounded border bg-card p-2"><option value="">Choose a destination</option>{choices.map(s=><option key={s.id} value={s.id}>{s.chapter} · {s.title} · {s.heading}</option>)}</select></label>
 {selected && slots.data?.find(s=>s.id===selected) && <p className="break-words text-sm">Slot ID: {selected}</p>}
 <label className="block font-semibold">Clinical caption<textarea value={caption} onChange={e=>setCaption(e.target.value)} className="block w-full rounded border p-2" maxLength={1000}/></label>
 <label className="block font-semibold">Source, licence and permission<input value={credit} onChange={e=>setCredit(e.target.value)} className="block w-full rounded border p-2" maxLength={1000}/></label>
 <label className="flex items-start gap-2"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>I confirm this is de-identified, licensed educational material and have checked its clinical accuracy and destination.</span></label>
 <button onClick={()=>save.mutate()} disabled={!file || !validPicture(file) || !selected || caption.trim().length<3 || credit.trim().length<3 || !consent || save.isPending} className="rounded bg-primary px-4 py-2 font-bold text-primary-foreground disabled:opacity-50">{save.isPending?'Uploading…':'Attach picture to slot'}</button>
 {save.isError && <p role="alert">Could not attach this picture. Check your editor sign-in, file size, caption and permission details.</p>}
 {saved && <p role="status">Picture attached. <Link to="/guide/$slug" params={{slug:saved}} className="underline">Open chapter picture</Link></p>}
 </main>;
}
