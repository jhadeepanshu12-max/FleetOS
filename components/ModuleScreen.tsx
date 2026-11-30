'use client';
import {useCallback,useEffect,useMemo,useState} from 'react';
import {modules,type Field} from '@/lib/modules';
import {Plus,Search,RefreshCw,Download,Printer,Pencil,Trash2,X,Check,AlertCircle,Database,Activity,ArrowUpRight,PackageOpen} from 'lucide-react';

function labelValue(v:unknown){
 if(v===null||v===undefined||v==='')return '—';
 if(typeof v==='boolean')return v?'Active':'Inactive';
 if(v instanceof Date)return v.toLocaleDateString('en-IN');
 if(typeof v==='object'&&v&&'toString'in v){const s=String(v);return s.includes('T')?new Date(s).toLocaleDateString('en-IN'):s;}
 const s=String(v);
 if(/^\d{4}-\d{2}-\d{2}T/.test(s))return new Date(s).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
 return s;
}
const dateKeys=new Set(['createdAt','bookingDate','licenceExpiry','receivedAt','billDate','dueDate','serviceDate','nextDueDate','startedAt','endedAt']);
const moneyKeys=new Set(['freightTotal','total','subtotal','gstAmount','tdsAmount','advances','hireAmount','advance','paidAfterPod','cost']);
function cellValue(key:string,value:unknown){
 if(value===null||value===undefined||value==='')return '—';
 if(dateKeys.has(key)){const d=new Date(String(value));return Number.isNaN(d.getTime())?'—':d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});}
 if(moneyKeys.has(key)){const n=Number(value);return Number.isFinite(n)?new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n):labelValue(value);}
 return labelValue(value);
}
const titleCase=(s:string)=>s.replace(/([A-Z])/g,' $1').replaceAll('_',' ').replace(/^./,c=>c.toUpperCase());
export default function ModuleScreen({module}:{module:string}){
 const def=modules[module];
 const [rows,setRows]=useState<Record<string,unknown>[]>([]);
 const [loading,setLoading]=useState(true);
 const [query,setQuery]=useState('');
 const [editing,setEditing]=useState<Record<string,unknown>|null>(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const load=useCallback(async()=>{
  setLoading(true);setError('');
  try{const r=await fetch(`/api/${module}`,{cache:'no-store'});const j=await r.json();if(!r.ok)throw new Error(j.error);setRows(j.rows||[]);}
  catch(e){setError(e instanceof Error?e.message:'Unable to load data');}
  finally{setLoading(false);}
 },[module]);
 useEffect(()=>{load();},[load]);
 const filtered=useMemo(()=>rows.filter(row=>Object.values(row).join(' ').toLowerCase().includes(query.toLowerCase())),[rows,query]);
 async function save(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError('');
  const fd=new FormData(e.currentTarget);const data:Record<string,unknown>={};
  def.fields.forEach(f=>{const v=fd.get(f.name);if(f.type==='boolean')data[f.name]=v==='on';else if(v!==null)data[f.name]=v.toString();});
  try{
   const isEdit=!!editing?.id&&!['pod','market-hire','settings'].includes(module);
   const r=await fetch(`/api/${module}`,{method:isEdit?'PATCH':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,...(isEdit?{id:editing?.id}:{})})});
   const j=await r.json();if(!r.ok)throw new Error(j.error);
   setEditing(null);await load();
  }catch(e){setError(e instanceof Error?e.message:'Save failed');}
  finally{setBusy(false);}
 }
 async function remove(row:Record<string,unknown>){
  if(!confirm(`Delete this ${def.singular.toLowerCase()}? This cannot be undone.`))return;
  setBusy(true);
  try{const r=await fetch(`/api/${module}?id=${encodeURIComponent(String(row.id))}`,{method:'DELETE'});const j=await r.json();if(!r.ok)throw new Error(j.error);await load();}
  catch(e){setError(e instanceof Error?e.message:'Delete failed');}
  finally{setBusy(false);}
 }
 function exportCsv(){
  const cols=def.columns;
  const safe=(v:unknown)=>{const s=String(v??'').replaceAll('"','""');return `"${/^[=+@\\-]/.test(s)?`'${s}`:s}"`;};
  const csv=[cols.map(safe).join(','),...filtered.map(r=>cols.map(c=>safe(r[c])).join(','))].join('\\n');
  const a=document.createElement('a');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.href=url;a.download=`fleetos-${module}.csv`;a.click();URL.revokeObjectURL(url);
 }
 if(!def)return <div className="page-wrap">Unknown module</div>;
 if(module==='reports')return <Reports/>;
 const fields=def.fields;
 return <div className={`page-wrap module-page module-${module}`}>
  <div className="page-head"><div><div className="eyebrow">FLEET OPERATIONS / WORKSPACE</div><h1>{def.title}</h1><p>{def.description}</p></div><div className="head-actions"><button className="btn btn-soft" onClick={()=>window.print()}><Printer size={16}/> Print</button><button className="btn btn-soft" onClick={exportCsv}><Download size={16}/> Export CSV</button>{fields.length>0&&<button className="btn btn-primary" onClick={()=>{setEditing({});setError('');}}><Plus size={17}/> Add {def.singular}</button>}</div></div>
  <div className="metric-strip">
   <div className="metric-card"><span>Total records</span><strong>{loading?'—':rows.length}</strong><small>Across this workspace</small></div>
   <div className="metric-card"><span>Showing</span><strong>{loading?'—':filtered.length}</strong><small>Matching your search</small></div>
   <div className="metric-card accent-card"><span>Data source</span><strong>PostgreSQL</strong><small><Database size={11} style={{display:'inline',verticalAlign:'-2px'}}/> Live database records</small></div>
  </div>
  {error&&<div className="alert"><AlertCircle size={17}/>{error}</div>}
  <section className="data-panel">
   <div className="table-toolbar"><div><div className="eyebrow" style={{marginBottom:4}}>RECORD DIRECTORY</div><strong style={{fontSize:13,color:'#252943'}}>{def.title} <span style={{color:'#9aa0b3',fontWeight:500}}>({filtered.length})</span></strong></div><div style={{display:'flex',alignItems:'center',gap:9,flex:1,justifyContent:'flex-end'}}><label className="searchbox"><Search size={17}/><input aria-label={`Search ${def.title}`} value={query} onChange={e=>setQuery(e.target.value)} placeholder={`Search ${def.title.toLowerCase()}...`}/></label><button className="icon-btn" onClick={load} title="Refresh records" aria-label="Refresh records"><RefreshCw size={17}/></button></div></div>
   {loading?<div className="empty-state"><Activity size={24}/><h3>Loading workspace records</h3><p>Syncing the latest data from PostgreSQL…</p></div>:filtered.length===0?<div className="empty-state"><div className="empty-icon"><PackageOpen size={25}/></div><h3>{rows.length?'No matching records':'No records yet'}</h3><p>{rows.length?'Try another search term.':'Add your first record to get this module moving.'}</p>{fields.length>0&&<button className="btn btn-primary" onClick={()=>setEditing({})}><Plus size={16}/> Add {def.singular}</button>}</div>:<div className="table-scroll"><table><thead><tr>{def.columns.map(c=><th key={c}>{titleCase(c)}</th>)}<th className="actions-col">Actions</th></tr></thead><tbody>{filtered.map((row,i)=><tr key={String(row.id||i)}>{def.columns.map(c=><td key={c}>{c==='status'||c==='active'?<span className={`status-badge status-${String(row[c]??'inactive').toLowerCase()}`}>{cellValue(c,row[c])}</span>:<span className={dateKeys.has(c)?'date-value':moneyKeys.has(c)?'money-value':''}>{cellValue(c,row[c])}</span>}</td>)}<td><div className="row-actions">{!['settings'].includes(module)&&<button className="icon-btn edit" title="Edit record" aria-label="Edit record" onClick={()=>{setEditing(row);setError('');}}><Pencil size={15}/></button>}{!['pod','market-hire','settings'].includes(module)&&<button className="icon-btn danger" title="Delete record" aria-label="Delete record" onClick={()=>remove(row)}><Trash2 size={15}/></button>}</div></td></tr>)}</tbody></table></div>}
  </section>
  {editing!==null&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setEditing(null);}}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="record-modal-title"><div className="modal-head"><div><span className="eyebrow">{editing.id?'UPDATE RECORD':'NEW RECORD'}</span><h2 id="record-modal-title">{editing.id?`Edit ${def.singular}`:`Add ${def.singular}`}</h2></div><button className="icon-btn" aria-label="Close form" onClick={()=>setEditing(null)}><X size={18}/></button></div><form onSubmit={save}><div className="form-grid">{fields.map((field:Field)=>{const value=editing?.[field.name];return <label className={`form-field ${field.type==='textarea'?'full-field':''}`} key={field.name}><span>{field.label}{field.required&&<b> *</b>}</span>{field.type==='select'?<select name={field.name} required={field.required} defaultValue={String(value??field.options?.[0]??'')}><option value="">Select…</option>{field.options?.map(o=><option key={o} value={o}>{o.replaceAll('_',' ')}</option>)}</select>:field.type==='textarea'?<textarea name={field.name} required={field.required} defaultValue={String(value??'')} rows={3}/>:field.type==='boolean'?<span className="check-field"><input name={field.name} type="checkbox" defaultChecked={value===undefined?true:Boolean(value)}/> Enabled</span>:<input name={field.name} type={field.type==='number'?'number':field.type==='date'?'date':'text'} step={field.step} required={field.required} placeholder={field.placeholder} defaultValue={value?String(value).slice(0,10):''}/>}</label>;})}</div><div className="form-note">Linked record fields (such as Vehicle ID, Driver ID or Party ID) require an existing database record ID.</div>{error&&<div className="alert">{error}</div>}<div className="modal-actions"><button type="button" className="btn btn-soft" onClick={()=>setEditing(null)}>Cancel</button><button disabled={busy} className="btn btn-primary" type="submit"><Check size={16}/>{busy?'Saving…':'Save record'}</button></div></form></section></div>}
 </div>;
}
function Reports(){
 const [data,setData]=useState<Record<string,number>>({});const [err,setErr]=useState('');
 useEffect(()=>{Promise.all(['vehicles','drivers','parties','bookings','trips','freight-bills','maintenance'].map(async m=>{const r=await fetch(`/api/${m}`);const j=await r.json();return [m,(j.rows||[]).length] as const;})).then(a=>setData(Object.fromEntries(a))).catch(()=>setErr('Unable to load report totals'));},[]);
 return <div className="page-wrap module-page"><div className="page-head"><div><div className="eyebrow">INSIGHTS / BUSINESS INTELLIGENCE</div><h1>Reports & Analytics</h1><p>Live record counts across FleetOS modules.</p></div><button className="btn btn-soft" onClick={()=>window.print()}><Printer size={16}/> Print report</button></div>{err&&<div className="alert">{err}</div>}<div className="report-grid">{Object.entries({Vehicles:'vehicles',Drivers:'drivers',Parties:'parties',Bookings:'bookings',Trips:'trips','Freight bills':'freight-bills',Maintenance:'maintenance'}).map(([label,key],i)=><div className={`report-card report-${i%5}`} key={key}><span>{label}</span><strong>{data[key]??'—'}</strong><small>Live records in database</small></div>)}</div></div>;
}
