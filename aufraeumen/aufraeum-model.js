// KICC-F-118 · Aufraeum-Kachel: reine Logik (ohne DOM, ohne Netz) – von der Kachel und den Tests benutzt.
// Ampel-Vertrag: gruen = gefahrlos, gelb = nur einzeln und mit Bestaetigung, grau/unbekannt = gesperrt (Regel 11: UNKNOWN ist nie OK).

export const GRUPPEN=[
  ['messwerte','Messwerte und Verläufe'],
  ['protokoll','Protokolle'],
  ['sicherheit','Sicherheit'],
  ['sicherung','Sicherungskopien']
];

export function groesse(bytes){
  const n=Number(bytes);
  if(!Number.isFinite(n)||n<0)return '—';
  if(n<1024*1024)return `${Math.round(n/1024).toLocaleString('de-DE')} KB`;
  return `${(n/1048576).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})} MB`;
}
export function zahl(n){const v=Number(n);return Number.isFinite(v)?v.toLocaleString('de-DE'):'—';}

export function allePosten(lage){return [...(lage?.posten||[]),...(lage?.sicherungen||[])];}

// Anhakbar ist nur, was gruen oder gelb ist UND wirklich etwas zu loeschen hat.
export function waehlbar(p){return (p?.ampel==='gruen'||p?.ampel==='gelb')&&Number(p?.loeschbar)>0;}

// „Alle“ hakt nur Gruen an – Gelb muss bewusst einzeln gewaehlt werden.
export function alleGruenen(lage){return allePosten(lage).filter(p=>waehlbar(p)&&p.ampel==='gruen').map(p=>p.id);}

export function auswahlSumme(lage,ids){
  const set=new Set(ids||[]);
  const gewaehlt=allePosten(lage).filter(p=>set.has(p.id)&&waehlbar(p));
  return {
    ids:gewaehlt.map(p=>p.id),
    posten:gewaehlt.length,
    eintraege:gewaehlt.reduce((s,p)=>s+Number(p.loeschbar||0),0),
    gelb:gewaehlt.filter(p=>p.ampel==='gelb').length
  };
}

export function ampelText(p){
  if(p?.ampel==='gruen')return 'Grün · gefahrlos';
  if(p?.ampel==='gelb')return 'Gelb · einzeln bestätigen';
  return 'Grau · gesperrt';
}

export function postenText(p){
  if(p?.ampel!=='gruen'&&p?.ampel!=='gelb')return p?.grund||'Nicht eingestuft – gesperrt.';
  const teile=[`${zahl(p.eintraege)} Einträge`,`${p.teil?'ca. ':''}${groesse(p.bytes)}`];
  if(p.entfernen)teile.push('wird ganz entfernt');
  else{
    teile.push(`behält die letzten ${p.behalten_tage} Tage`);
    teile.push(Number(p.loeschbar)>0?`${zahl(p.loeschbar)} löschbar`:'nichts zu löschen');
  }
  return teile.join(' · ');
}

// Auswertung nach dem Lauf: je Posten und gesamt. db_nachher fehlt, solange der Abschluss nicht gemessen ist → „unbekannt“, nie geschaetzt.
export function auswertung(bericht){
  const posten=(bericht?.posten||[]).map(p=>{
    let text;
    if(p.status==='ok'){
      text=`${zahl(p.geloescht)} Einträge gelöscht · vorher ${groesse(p.bytes_vorher)} · jetzt ${groesse(p.bytes_nachher)}`;
      if(p.weg==='geloescht'&&Number(p.bytes_nachher)>=Number(p.bytes_vorher))text+=' (Platz wird von der Datenbank wiederverwendet)';
      if(p.sicherung)text+=' · Sicherung 30 Tage';
    }else if(p.status==='nichts')text=p.grund||'Nichts zu löschen.';
    else text=p.grund||'Nicht ausgeführt.';
    return {id:p.id,titel:p.titel||p.id,ok:p.status==='ok',status:p.status,text};
  });
  const vor=Number(bericht?.db_vorher),nach=Number(bericht?.db_nachher);
  const gemessen=Number.isFinite(vor)&&Number.isFinite(nach)&&bericht?.db_nachher!=null;
  return {
    posten,
    geloescht:Number(bericht?.geloescht||0),
    gesamt:gemessen?`Gesamte Datenbank: vorher ${groesse(vor)} · jetzt ${groesse(nach)}`:`Gesamte Datenbank: vorher ${groesse(vor)} · jetzt noch nicht gemessen`,
    sicherung:Number(bericht?.sicherung_bytes)>0?`Davon belegen die Sicherungen der gelben Posten ${groesse(bericht.sicherung_bytes)} – sie verfallen nach 30 Tagen von selbst.`:''
  };
}
