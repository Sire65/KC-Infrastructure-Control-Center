// KICC-F-118 · Aufraeum-Kachel im Tab „Admin“. Zeigt Listen, Protokolle und Sicherungen mit Ampel, leert die angehakten
// und zeigt danach immer die Auswertung. Ein Kern in der Datenbank (public.kc_aufraeumen), dieselbe Kachel gibt es in der Club App.
// Ohne KC-Core-Anmeldung wird nichts abgefragt (AUTH_REQUIRED). Kein automatisches Nachladen – nur auf Knopfdruck.
import { GRUPPEN, groesse, zahl, allePosten, waehlbar, alleGruenen, auswahlSumme, ampelText, postenText, auswertung } from './aufraeum-model.js';

const RPC='https://ptblnpiroqftcvlsrhac.supabase.co/rest/v1/rpc/kc_aufraeumen';
const WORT='LEEREN';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state={lage:null,auswahl:new Set(),laedt:false,fehler:'',bericht:null,frage:false};

function css(){if(document.getElementById('kicc-cleanup-style'))return;const s=document.createElement('style');s.id='kicc-cleanup-style';s.textContent=`.kicc-cleanup-panel{margin:0 0 14px;padding:12px;border:1px solid #263244;border-radius:12px;background:#0f172a}.kicc-cleanup-head{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;flex-wrap:wrap}.kicc-cleanup-head strong{font-size:13px}.kicc-cleanup-head span{font-size:10px;color:#94a3b8}.kicc-cleanup-actions{display:flex;gap:7px;margin-top:9px;flex-wrap:wrap}.kicc-cleanup-actions button{padding:7px 10px;border:1px solid #334155;border-radius:8px;background:#172033;color:#e5e7eb;cursor:pointer}.kicc-cleanup-actions button.primary{background:#b45309;border-color:#d97706}.kicc-cleanup-actions button:disabled{opacity:.45;cursor:default}.kicc-cleanup-group{margin-top:12px;font-size:11px;color:#dbeafe;font-weight:600}.kicc-cleanup-row{display:grid;grid-template-columns:22px 12px 1fr;gap:8px;align-items:start;padding:7px 0;border-bottom:1px solid #1e293b}.kicc-cleanup-row input{margin:2px 0 0;width:16px;height:16px}.kicc-cleanup-dot{width:10px;height:10px;border-radius:50%;margin-top:4px;background:#64748b}.kicc-cleanup-dot.gruen{background:#22c55e}.kicc-cleanup-dot.gelb{background:#eab308}.kicc-cleanup-row b{font-size:12px;font-weight:600;color:#e5e7eb}.kicc-cleanup-row small{display:block;font-size:10px;color:#94a3b8;margin-top:2px;overflow-wrap:anywhere}.kicc-cleanup-row button{margin-top:4px;padding:3px 8px;font-size:10px;border:1px solid #334155;border-radius:7px;background:#172033;color:#e5e7eb;cursor:pointer}.kicc-cleanup-note{margin-top:9px;font-size:10px;color:#94a3b8;overflow-wrap:anywhere}.kicc-cleanup-note.error{color:#fca5a5}.kicc-cleanup-report{margin-top:12px;padding:10px;border:1px solid #14532d;border-radius:10px;background:#052e16}.kicc-cleanup-report strong{font-size:12px;color:#bbf7d0}.kicc-cleanup-report li{font-size:11px;color:#dcfce7;margin:3px 0;overflow-wrap:anywhere}.kicc-cleanup-report li.nicht{color:#fde68a}.kicc-cleanup-report ul{margin:6px 0 0;padding-left:16px}.kicc-cleanup-confirm{margin-top:10px;padding:10px;border:1px solid #92400e;border-radius:10px;background:#1c1304;font-size:11px;color:#fde68a}.kicc-cleanup-confirm input{margin:6px 6px 0 0;padding:6px 8px;border-radius:7px;border:1px solid #92400e;background:#0b1220;color:#e5e7eb;width:110px}.kicc-cleanup-locked summary{cursor:pointer;font-size:11px;color:#dbeafe;margin-top:12px}`;document.head.appendChild(s);}
function host(){return document.getElementById('kiccCleanup');}

async function rpc(aktion,daten={}){
  const auth=await globalThis.KICC_AUTH?.getSupabaseBridgeAuth?.('db-supabase-core');
  if(!auth?.authorization)throw new Error('AUTH_REQUIRED · bitte zuerst oben bei KC Core anmelden.');
  const headers={accept:'application/json','content-type':'application/json',authorization:auth.authorization};if(auth.apikey)headers.apikey=auth.apikey;
  const r=await fetch(RPC,{method:'POST',cache:'no-store',credentials:'omit',headers,body:JSON.stringify({p_aktion:aktion,p_daten:daten})});
  const body=await r.json().catch(()=>null);
  if(!r.ok)throw new Error(r.status===403||body?.code==='42501'?'Nicht berechtigt – nur KC-System-Check-Operatoren (Admin).':(body?.message||`HTTP ${r.status}`));
  return body;
}

function berichtHtml(bericht,titel){
  if(!bericht?.posten)return '';
  const a=auswertung(bericht);
  const wann=bericht.zeit?` · ${new Date(bericht.zeit).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}`:'';
  return `<div class="kicc-cleanup-report" data-cleanup="report"><strong>${esc(titel)}${esc(wann)} · ${esc(zahl(a.geloescht))} Einträge gelöscht</strong><ul>${a.posten.map(p=>`<li class="${p.ok?'':'nicht'}">${esc(p.titel)}: ${esc(p.text)}</li>`).join('')}</ul><div class="kicc-cleanup-note">${esc(a.gesamt)}${a.sicherung?`<br>${esc(a.sicherung)}`:''}</div></div>`;
}

function render(){
  const h=host();if(!h)return;const body=h.querySelector('[data-cleanup="body"]');
  const lage=state.lage,summe=auswahlSumme(lage,[...state.auswahl]);
  h.querySelector('[data-cleanup="state"]').textContent=state.laedt?'Lädt …':lage?`Datenbank gesamt ${groesse(lage.db_bytes)} · Stand ${new Date(lage.jetzt).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})}`:'Noch nicht geladen';
  for(const b of h.querySelectorAll('.kicc-cleanup-actions button'))b.disabled=state.laedt||(b.dataset.cleanup!=='laden'&&!lage);
  const los=h.querySelector('[data-cleanup="los"]');los.disabled=state.laedt||summe.posten===0;
  los.textContent=summe.posten?`Aufräumen · ${summe.posten} Posten · ${zahl(summe.eintraege)} Einträge`:'Aufräumen';
  let html='';
  if(state.fehler)html+=`<div class="kicc-cleanup-note error">${esc(state.fehler)}</div>`;
  if(state.frage)html+=`<div class="kicc-cleanup-confirm">${summe.posten} Posten mit ${esc(zahl(summe.eintraege))} Einträgen werden gelöscht.${summe.gelb?` Darunter ${summe.gelb} gelbe – sie werden vorher 30 Tage gesichert. Zum Bestätigen <b>${WORT}</b> eintippen:<br><input type="text" aria-label="Bestätigungswort" data-cleanup="wort" autocomplete="off">`:'<br>'}<button data-cleanup="ja">Ja, jetzt löschen</button> <button data-cleanup="nein">Abbrechen</button></div>`;
  if(state.bericht)html+=berichtHtml(state.bericht,'Auswertung');
  else if(lage?.letzter_lauf)html+=berichtHtml(lage.letzter_lauf,'Letzte Auswertung');
  if(lage){
    const alle=allePosten(lage);
    for(const [id,name] of GRUPPEN){
      const liste=alle.filter(p=>p.gruppe===id);if(!liste.length)continue;
      html+=`<div class="kicc-cleanup-group">${esc(name)}</div>`;
      for(const p of liste){
        const ok=waehlbar(p),cid=`kiccCleanup-${p.id.replace(/[^a-z0-9]/gi,'-')}`;
        html+=`<div class="kicc-cleanup-row"><input type="checkbox" id="${esc(cid)}" data-posten="${esc(p.id)}" aria-label="${esc(p.titel)} anhaken" ${ok?'':'disabled'} ${ok&&state.auswahl.has(p.id)?'checked':''}><span class="kicc-cleanup-dot ${esc(p.ampel)}" title="${esc(ampelText(p))}"></span><label for="${esc(cid)}"><b>${esc(p.titel)}</b><small>${esc(ampelText(p))} · ${esc(postenText(p))}</small>${p.hinweis?`<small>${esc(p.hinweis)}</small>`:''}${p.zurueckholbar?`<button type="button" data-zurueck="${esc(p.titel)}">Zurückholen</button>`:''}</label></div>`;
      }
    }
    const g=lage.gesperrt||{};
    html+=`<details class="kicc-cleanup-locked"><summary>Gesperrt: ${esc(zahl(g.anzahl))} Tabellen · ${esc(groesse(g.bytes))} – Mitglieder, Nachrichten, Finanzen, Archiv, Dienstpläne und alles nicht Eingestufte</summary>${(g.groesste||[]).map(t=>`<div class="kicc-cleanup-row"><span></span><span class="kicc-cleanup-dot"></span><div><b>${esc(t.name)}</b><small>Grau · gesperrt · ${esc(groesse(t.bytes))}</small></div></div>`).join('')}</details>`;
  }else if(!state.fehler)html+='<div class="kicc-cleanup-note">Mit „Lage laden“ werden Listen, Protokolle und Sicherungen angezeigt. Dafür ist die KC-Core-Anmeldung nötig.</div>';
  body.innerHTML=html;
}

async function laden(){
  if(state.laedt)return;state.laedt=true;state.fehler='';render();
  try{state.lage=await rpc('lage');const gueltig=new Set(allePosten(state.lage).filter(waehlbar).map(p=>p.id));for(const id of [...state.auswahl])if(!gueltig.has(id))state.auswahl.delete(id);}
  catch(e){state.fehler=e instanceof Error?e.message:String(e);}
  finally{state.laedt=false;render();}
}
async function ausfuehren(wort){
  const summe=auswahlSumme(state.lage,[...state.auswahl]);
  if(!summe.posten||state.laedt)return;
  if(summe.gelb&&String(wort||'').trim().toUpperCase()!==WORT){state.fehler=`Für gelbe Posten bitte ${WORT} eintippen – es wurde nichts gelöscht.`;render();return;}
  state.frage=false;state.laedt=true;state.fehler='';render();
  try{
    let bericht=await rpc('ausfuehren',{ids:summe.ids,gelb_ok:summe.gelb>0});
    // Die Gesamtgroesse ist erst nach dem Ende des Laufs messbar – eigener Aufruf; klappt er nicht, bleibt „noch nicht gemessen“ stehen.
    try{bericht=await rpc('abschluss',{lauf:bericht.lauf});}catch{/* Bericht ohne db_nachher anzeigen */}
    state.bericht=bericht;state.auswahl.clear();
    state.lage=await rpc('lage');
  }catch(e){state.fehler=`Aufräumen hat nicht geklappt: ${e instanceof Error?e.message:String(e)}`;}
  finally{state.laedt=false;render();}
}
async function zurueckholen(tabelle){
  if(state.laedt)return;state.laedt=true;state.fehler='';render();
  try{const r=await rpc('zurueckholen',{tabelle});state.bericht=null;state.lage=await rpc('lage');state.fehler=`Zurückgeholt: ${zahl(r.eintraege)} Einträge in ${r.ziel}.`;}
  catch(e){state.fehler=`Zurückholen hat nicht geklappt: ${e instanceof Error?e.message:String(e)}`;}
  finally{state.laedt=false;render();}
}

function mount(){
  css();const admin=document.querySelector('[data-kicc-panel="admin"]');if(!admin||host())return;
  const p=document.createElement('section');p.id='kiccCleanup';p.className='kicc-cleanup-panel';
  p.innerHTML=`<div class="kicc-cleanup-head"><div><strong>Aufräumen · Ballast und Altlasten</strong><br><span>Grün = gefahrlos · Gelb = einzeln bestätigen, mit Sicherung · Grau = gesperrt</span></div><span data-cleanup="state">Noch nicht geladen</span></div><div class="kicc-cleanup-actions"><button data-cleanup="laden">Lage laden</button><button data-cleanup="alle" disabled>Alle Grünen</button><button data-cleanup="keine" disabled>Keine</button><button class="primary" data-cleanup="los" disabled>Aufräumen</button></div><div data-cleanup="body"></div>`;
  admin.insertBefore(p,admin.querySelector('.panel'));
  p.addEventListener('click',e=>{
    const z=e.target.closest('button[data-zurueck]');if(z){e.preventDefault();zurueckholen(z.dataset.zurueck);return;}
    const b=e.target.closest('button[data-cleanup]');if(!b)return;const a=b.dataset.cleanup;
    if(a==='laden')laden();
    else if(a==='alle'){state.auswahl=new Set(alleGruenen(state.lage));state.frage=false;render();}
    else if(a==='keine'){state.auswahl.clear();state.frage=false;render();}
    else if(a==='los'){state.frage=true;state.fehler='';render();}
    else if(a==='nein'){state.frage=false;render();}
    else if(a==='ja')ausfuehren(p.querySelector('[data-cleanup="wort"]')?.value);
  });
  p.addEventListener('change',e=>{const c=e.target.closest('input[data-posten]');if(!c)return;if(c.checked)state.auswahl.add(c.dataset.posten);else state.auswahl.delete(c.dataset.posten);state.frage=false;render();});
  render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
globalThis.KICC_CLEANUP={mount,laden,snapshot:()=>({geladen:Boolean(state.lage),auswahl:[...state.auswahl],laedt:state.laedt})};
