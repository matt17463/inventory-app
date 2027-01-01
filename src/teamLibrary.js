import {supabase} from './supabaseClient'
const el=id=>document.getElementById(id)
const select=el('onlineItems'), note=el('onlineNote')
let page=0,busy=false
function reset(){select.replaceChildren();page=0;el('older').disabled=true;el('newer').disabled=true}
function table(){return supabase.from('team_studio_saves')}
async function checked(query){
 const {data,error}=await query
 if(error)throw Error('Account operation failed. Check sign-in and staff access. Refresh the list before retrying.')
 return data
}
async function list(n=0){
 const rows=await checked(table().select('id,label').order('created_at',{ascending:false}).order('id').range(n*40,n*40+40))
 select.replaceChildren(...rows.slice(0,40).map(row=>new Option(row.label,row.id)))
 page=n;el('older').disabled=rows.length<=40;el('newer').disabled=n===0
 return rows.length?'Account saves • page '+(n+1):'No saves on this page.'
}
function action(id,fn){
 el(id).onclick=async()=>{
  if(busy)return
  busy=true;note.textContent='Checking account…'
  try{
   const {data,error}=await supabase.auth.getUser()
   if(error||!data.user){reset();throw Error('Sign in to the inventory app on this browser, then refresh here.')}
   note.textContent=await fn()
  }catch(e){note.textContent=e.message}
  finally{busy=false}
 }
}
action('reloadAccount',()=>list())
action('older',()=>list(page+1))
action('newer',()=>list(Math.max(0,page-1)))
async function save(entry){
 const label=entry.label
 await checked(table().insert({label,entry}))
 try{await list()}catch{return 'Saved. Refresh the list to see this version.'}
 return 'Saved to your account. Earlier versions are unchanged.'
}
action('pushStyle',()=>save(window.studioLibrary.entry(false)))
action('pushRoster',()=>save(window.studioLibrary.entry(true)))
action('copyLocal',()=>save(window.studioLibrary.local()))
action('pullAccount',async()=>{
 if(!select.value)throw Error('Select a saved version.')
 const row=await checked(table().select('entry').eq('id',select.value).single())
 if(!confirm('Load these settings? A saved reorder also replaces the current roster.'))return 'Load canceled.'
 window.studioLibrary.load(row.entry)
 return 'Loaded. Check the font and rebuild your preview.'
})
action('deleteAccount',async()=>{
 if(!select.value)throw Error('Select a saved version.')
 if(!confirm('Permanently delete this account version? '+select.selectedOptions[0].textContent))return 'Deletion canceled.'
 await checked(table().delete().eq('id',select.value).select('id').single())
 reset();return 'Version removed. Refresh for the remaining saves.'
})
supabase.auth.onAuthStateChange((event)=>{if(['SIGNED_OUT','SIGNED_IN'].includes(event)){reset();note.textContent='Refresh to list account saves.'}})
note.textContent='Refresh to list account saves.'
