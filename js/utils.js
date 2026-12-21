// Shared DOM and presentation helpers for the local preview.
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const today=()=>new Date().toISOString().slice(0,10);
const plusDays=n=>{let d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const listName=id=>data.lists.find(l=>l.id===id)?.name||'Deleted list';
const dueLabel=d=>{if(!d)return 'No due date';let x=new Date(d+'T00:00:00'),t=new Date(today()+'T00:00:00'),diff=Math.round((x-t)/86400000);return diff<0?`${Math.abs(diff)} day${diff===-1?'':'s'} overdue`:diff===0?'Due today':diff===1?'Due tomorrow':x.toLocaleDateString(undefined,{month:'short',day:'numeric'});};
const isOverdue=t=>!t.done&&t.due&&t.due<today();
function empty(icon,title,sub){return `<div class="empty"><div class="empty-icon">${icon}</div><strong style="color:var(--text)">${title}</strong><div style="margin-top:4px">${sub}</div></div>`}
function openModal(content){$('#modal').innerHTML=content;$('#modalBackdrop').classList.add('show')}
function closeModal(){$('#modalBackdrop').classList.remove('show')}
function toast(msg){let t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
