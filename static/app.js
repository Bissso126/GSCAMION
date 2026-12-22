let LANG = localStorage.getItem("lang") || "ar";
let DATA = null, CURRENT = "dashboard", MONTH = new Date().toISOString().slice(0,7);
let editing = null;
const MODE = {missions:"list", camions:"list"}, SEARCH = {};

const T = {
fr:{appTitle:"Gestion Camions",appSub:"Suivi de parc & transport",dashboard:"Tableau de bord",navDashboard:"Accueil",navReleve:"Relevé",missions:"Missions",camions:"Camions",
chauffeurs:"Chauffeurs",clients:"Clients",depenses:"Dépenses",factures:"Factures",releveMois:"Relevé du mois",logout:"Se déconnecter",
alerts:"Alertes documents (30 jours)",noAlert:"Aucune alerte. Tous les documents sont valides.",recentMissions:"Missions récentes",seeAll:"Tout voir",
chooseMonth:"Choisir le mois",generate:"Générer le relevé",print:"Imprimer",cancel:"Annuler",save:"Enregistrer",search:"Rechercher…",
searchGlobal:"Recherche globale…",actions:"Actions",edit:"Modifier",delete:"Supprimer",addNew:"Nouveau",kCamions:"Camions",kDispo:"disponibles",kRoute:"en route",kPanne:"en panne",
kMissionsMonth:"Missions ce mois-ci",kCA:"Chiffre d'affaires facturé",kDepenses:"Dépenses du mois",kBenefice:"Bénéfice du mois",
kReste:"Reste à recevoir",invoice:"Facturer",confirmDelete:"Supprimer cet élément ?",saved:"Enregistré avec succès",deleted:"Supprimé",
invoiced:"Facture créée",noData:"Aucun élément pour le moment.",resume:"Résumé financier",byCamion:"Relevé par camion",byClient:"Relevé par client",
detailMissions:"Détail des missions",detailDepenses:"Détail des dépenses",reportTitle:"Relevé mensuel d'activité",generatedOn:"Généré le",
encaisse:"Montant encaissé",reste:"Reste à recevoir",litres:"Carburant (litres)",conso:"Conso. L/100km",km:"Kilométrage",monthOf:"Mois",
add:"Ajouter",results:"élément(s)",facturerBtn:"Facturer",grpMain:"Principal",grpPark:"Flotte",grpManage:"Gestion",grpReports:"Rapports",
parametres:"Paramètres",searchMenus:"Rechercher un menu…",paramHelp:"Ces informations sont imprimées automatiquement sur les factures.",depByType:"Dépenses par type",listView:"Liste",kanban:"Kanban",density:"Compact",welcomeBack:"Bon retour"},
ar:{appTitle:"تسيير الشاحنات",appSub:"متابعة الأسطول والنقل",dashboard:"لوحة القيادة",navDashboard:"الرئيسية",navReleve:"الكشف",missions:"المهام",camions:"الشاحنات",
chauffeurs:"السائقون",clients:"الزبائن",depenses:"المصاريف",factures:"الفواتير",releveMois:"كشف الشهر",logout:"تسجيل الخروج",
alerts:"تنبيهات الوثائق (30 يومًا)",noAlert:"لا توجد تنبيهات. جميع الوثائق سارية.",recentMissions:"أحدث المهام",seeAll:"عرض الكل",
chooseMonth:"اختر الشهر",generate:"إنشاء الكشف",print:"طباعة",cancel:"إلغاء",save:"حفظ",search:"بحث…",
searchGlobal:"بحث عام…",actions:"إجراءات",edit:"تعديل",delete:"حذف",addNew:"جديد",kCamions:"الشاحنات",kDispo:"متاحة",kRoute:"في الطريق",kPanne:"معطّلة",
kMissionsMonth:"مهام هذا الشهر",kCA:"رقم الأعمال المفوتر",kDepenses:"مصاريف الشهر",kBenefice:"ربح الشهر",
kReste:"المبلغ المتبقّي للتحصيل",invoice:"فوترة",confirmDelete:"هل تريد حذف هذا العنصر ؟",saved:"تم الحفظ بنجاح",deleted:"تم الحذف",
invoiced:"تم إنشاء الفاتورة",noData:"لا توجد عناصر حاليًا.",resume:"الملخص المالي",byCamion:"الكشف حسب الشاحنة",byClient:"الكشف حسب الزبون",
detailMissions:"تفاصيل المهام",detailDepenses:"تفاصيل المصاريف",reportTitle:"الكشف الشهري للنشاط",generatedOn:"أُنشئ في",
encaisse:"المبلغ المحصّل",reste:"المتبقّي للتحصيل",litres:"الوقود (لتر)",conso:"الاستهلاك ل/100كم",km:"المسافة المقطوعة",monthOf:"الشهر",
add:"إضافة",results:"عنصر",facturerBtn:"فوترة",grpMain:"الرئيسية",grpPark:"الأسطول",grpManage:"التسيير",grpReports:"التقارير",
parametres:"الإعدادات",searchMenus:"ابحث عن قائمة…",paramHelp:"تُطبع هذه المعلومات تلقائيًا على الفواتير.",depByType:"المصاريف حسب النوع",listView:"قائمة",kanban:"كانبان",density:"مضغوط",welcomeBack:"مرحبًا بعودتك"}
};
const t = k => (T[LANG] && T[LANG][k]) || T.fr[k] || k;
const ICONS = {"grid": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"9\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"5\" rx=\"1\"/><rect x=\"14\" y=\"12\" width=\"7\" height=\"9\" rx=\"1\"/><rect x=\"3\" y=\"16\" width=\"7\" height=\"5\" rx=\"1\"/>", "compass": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><polygon points=\"16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76\"/>", "truck": "<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"/><path d=\"M15 18H9\"/><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/>", "user": "<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\"/><circle cx=\"12\" cy=\"7\" r=\"4\"/>", "users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/>", "fuel": "<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\"/>", "file": "<path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z\"/><path d=\"M14 2v6h6\"/><path d=\"M16 13H8M16 17H8\"/>", "gear": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1\"/>", "calendar": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M16 2v4M8 2v4M3 10h18\"/>", "printer": "<path d=\"M6 9V2h12v7\"/><path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\"/><rect x=\"6\" y=\"14\" width=\"12\" height=\"8\"/>", "search": "<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>", "menu": "<path d=\"M4 6h16M4 12h16M4 18h16\"/>", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/>", "moon": "<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\"/>", "chart": "<path d=\"M3 3v18h18\"/><path d=\"M7 15v3M12 10v8M17 6v12\"/>", "alert": "<path d=\"M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z\"/><path d=\"M12 9v4M12 17h.01\"/>", "banknote": "<rect x=\"2\" y=\"6\" width=\"20\" height=\"12\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M6 12h.01M18 12h.01\"/>", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>", "check": "<path d=\"M20 6 9 17l-5-5\"/>"};
const icon = (n, sz) => `<svg class="ic" width="${sz||18}" height="${sz||18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${(sz||18)>=26?1.8:2}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]||""}</svg>`;


const FL = {
matricule:["Matricule","رقم التسجيل"],marque:["Marque","العلامة"],modele:["Modèle","الموديل"],type:["Type","النوع"],
remorque:["Remorque","المقطورة"],annee:["Année","السنة"],km_actuel:["Kilométrage actuel","العدّاد الحالي"],statut:["Statut","الحالة"],
assurance_fin:["Assurance expire le","انتهاء التأمين"],visite_fin:["Visite technique expire le","انتهاء المراقبة التقنية"],
carte_grise_fin:["Carte grise expire le","انتهاء البطاقة الرمادية"],conso_ref:["Conso. de référence L/100km","الاستهلاك المرجعي ل/100كم"],
nom:["Nom","الاسم"],telephone:["Téléphone","الهاتف"],permis_num:["N° de permis","رقم رخصة السياقة"],permis_fin:["Permis expire le","انتهاء الرخصة"],
visite_medicale_fin:["Visite médicale expire le","انتهاء الشهادة الطبية"],adresse:["Adresse","العنوان"],contact:["Personne de contact","الشخص المرجعي"],
email:["Email","البريد الإلكتروني"],ville:["Ville","المدينة"],reference:["Référence","المرجع"],client_id:["Client","الزبون"],
chauffeur_id:["Chauffeur","السائق"],camion_id:["Camion","الشاحنة"],marchandise:["Marchandise","البضاعة"],tonnage:["Tonnage (t)","الحمولة (طن)"],
lieu_depart:["Lieu de départ","مكان الانطلاق"],date_depart:["Date de départ","تاريخ الانطلاق"],lieu_livraison:["Lieu de livraison","مكان التسليم"],
date_livraison:["Date de livraison","تاريخ التسليم"],arrets:["Arrêts de livraison (locaux)","محطات التسليم (المحلي)"],distance_prevue:["Distance prévue (km)","المسافة المتوقعة (كم)"],
distance_reelle:["Distance réelle (km)","المسافة الفعلية (كم)"],prix:["Prix convenu (DA)","السعر المتفق عليه (دج)"],notes:["Notes","ملاحظات"],
date:["Date","التاريخ"],montant:["Montant (DA)","المبلغ (دج)"],litres:["Litres (carburant)","اللترات (وقود)"],mission_id:["Mission","المهمة"],
description:["Description","البيان"],numero:["N° facture","رقم الفاتورة"],date_emission:["Date d'émission","تاريخ الإصدار"],
date_echeance:["Date d'échéance","تاريخ الاستحقاق"],montant_paye:["Montant payé (DA)","المبلغ المدفوع (دج)"],
client_nom:["Client","الزبون"],chauffeur_nom:["Chauffeur","السائق"],camion_matricule:["Camion","الشاحنة"],mission_ref:["Mission","المهمة"],
reste:["Reste (DA)","المتبقّي (دج)"],ca:["CA (DA)","رقم الأعمال (دج)"],paye:["Payé (DA)","المدفوع (دج)"],missions:["Missions","مهام"],
depenses:["Dépenses (DA)","المصاريف (دج)"],conso:["Conso. L/100km","الاستهلاك ل/100كم"],
raison_sociale:["Raison sociale","الاسم التجاري"],rc:["RC — Registre de commerce","السجل التجاري"],
nif:["NIF — Identification fiscale","رقم التعريف الضريبي"],nis:["NIS — N° statistique","رقم الإحصاء"],
rib:["RIB — Compte bancaire","الحساب البنكي RIB"],taux_tva:["Taux TVA (%)","نسبة الضريبة (%)"],
pied_facture:["Texte bas de facture","نص أسفل الفاتورة"]
};
const fl = k => { const v = FL[k]; return v ? v[LANG==="ar"?1:0] : k; };

const VAL = {
"Disponible":["Disponible","متاح"],"En route":["En route","في الطريق"],"En panne":["En panne","معطّلة"],"Maintenance":["Maintenance","صيانة"],
"Repos":["Repos","راحة"],"Conge":["Congé","عطلة"],"Planifiee":["Planifiée","مخططة"],"Livree":["Livrée","تم التسليم"],
"Facturee":["Facturée","مفوترة"],"Annulee":["Annulée","ملغاة"],"Payee":["Payée","مدفوعة"],"Partielle":["Partielle","جزئية"],
"Impayee":["Impayée","غير مدفوعة"],"Locale":["Locale","محلية"],"Longue distance":["Longue distance","مسافة طويلة"],
"Carburant":["Carburant","وقود"],"Peage":["Péage","رسوم الطريق"],"Reparation":["Réparation","تصليح"],"Entretien":["Entretien","صيانة"],
"Chauffeur":["Chauffeur","السائق"],"Assurance":["Assurance","تأمين"],"Autre":["Autre","أخرى"],
"Rigide":["Rigide","شاحنة عادية"],"Tracteur + semi":["Tracteur + semi","جرار + مقطورة"],"Tracteur + citerne":["Tracteur + citerne","جرار + صهريج"],
"Rigide benne":["Rigide benne","قلاب"],"Frigorifique":["Frigorifique","مبردة"],"Fourgon":["Fourgon","فورغون"]
};
const trVal = v => (VAL[v] ? VAL[v][LANG==="ar"?1:0] : v);

const ENT = {
camions:{kanban:true, cols:["matricule","marque","type","statut","km_actuel","assurance_fin","visite_fin","carte_grise_fin"],
 fields:[["matricule","text"],["marque","text"],["modele","text"],["type","select",["Rigide","Tracteur + semi","Tracteur + citerne","Rigide benne","Frigorifique","Fourgon"]],
 ["remorque","text"],["annee","number"],["km_actuel","number"],["statut","select",["Disponible","En route","En panne","Maintenance"]],
 ["assurance_fin","date"],["visite_fin","date"],["carte_grise_fin","date"],["conso_ref","number"]]},
chauffeurs:{cols:["nom","telephone","permis_num","permis_fin","visite_medicale_fin","statut"],
 fields:[["nom","text"],["telephone","text"],["permis_num","text"],["permis_fin","date"],["visite_medicale_fin","date"],
 ["statut","select",["Disponible","En route","Repos","Conge"]],["adresse","text",null,true]]},
clients:{cols:["nom","contact","telephone","ville","email"],
 fields:[["nom","text"],["contact","text"],["telephone","text"],["email","text"],["ville","text"],["adresse","text",null,true]]},
missions:{kanban:true, cols:["reference","type","client_nom","chauffeur_nom","camion_matricule","date_depart","lieu_livraison","prix","statut"],
 fields:[["type","select",["Locale","Longue distance"]],["client_id","ref:clients"],["chauffeur_id","ref:chauffeurs"],["camion_id","ref:camions"],
 ["marchandise","text"],["tonnage","number"],["lieu_depart","text"],["date_depart","date"],["lieu_livraison","text"],["date_livraison","date"],
 ["arrets","textarea",null,true],["distance_prevue","number"],["distance_reelle","number"],["prix","number"],
 ["statut","select",["Planifiee","En route","Livree","Facturee","Annulee"]],["notes","textarea",null,true]]},
depenses:{cols:["date","type","camion_matricule","chauffeur_nom","mission_ref","description","litres","montant"],
 fields:[["date","date"],["type","select",["Carburant","Peage","Reparation","Entretien","Chauffeur","Assurance","Autre"]],
 ["montant","number"],["litres","number"],["camion_id","ref:camions"],["chauffeur_id","ref:chauffeurs"],["mission_id","ref:missions"],
 ["description","text",null,true]]},
factures:{cols:["numero","client_nom","mission_ref","date_emission","date_echeance","montant","montant_paye","reste","statut"],
 fields:[["numero","text"],["client_id","ref:clients"],["mission_id","ref:missions"],["date_emission","date"],
 ["date_echeance","date"],["montant","number"],["montant_paye","number"]]}
};

const $ = s => document.querySelector(s);
const locale = () => LANG === "ar" ? "ar-DZ-u-nu-latn" : "fr-FR";
const fmtDate = v => v ? `<bdi>${new Date(v+"T00:00:00").toLocaleDateString(locale())}</bdi>` : "—";
const fmtMoney = v => `<bdi>${(Number(v)||0).toLocaleString(locale(),{maximumFractionDigits:2})} ${LANG==="ar" ? "دج" : "DA"}</bdi>`;
const fmtNum = v => v==null||v==="" ? "—" : `<bdi>${Number(v).toLocaleString(locale())}</bdi>`;
function badgeClass(s){
  if(["Disponible","Payee","Livree","Facturee"].includes(s)) return "ok";
  if(s==="En route") return "route";
  if(["En panne","Impayee","Annulee"].includes(s)) return "danger";
  if(["Planifiee","Partielle","Maintenance","Repos"].includes(s)) return "warn";
  return "";
}
const escCell = v => String(v ?? "—").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function cellVal(col, item){
  const v = item[col];
  if(col==="statut"||col==="type") return `<span class="badge ${badgeClass(v)}">${trVal(v)}</span>`;
  if(col.endsWith("_fin")||col.startsWith("date_")||col==="date") return `<span class="cell-date">${fmtDate(v)}</span>`;
  if(["montant","montant_paye","reste","prix"].includes(col)) return `<span class="cell-num">${fmtMoney(v)}</span>`;
  if(["km_actuel","litres","tonnage","distance_prevue","distance_reelle"].includes(col)) return `<span class="cell-num">${fmtNum(v)}</span>`;
  const txt = escCell(v);
  return `<span class="cell-txt" title="${txt}">${txt}</span>`;
}
function toast(msg){ const el=$("#toast"); el.textContent=msg; el.classList.remove("hidden"); setTimeout(()=>el.classList.add("hidden"),3000); }

async function loadData(){
  document.querySelector(".main")?.classList.add("is-loading");
  const r = await fetch("/api/data?mois="+MONTH);
  if(r.status===401){ location.href="/login"; return; }
  DATA = await r.json();
  document.querySelector(".main")?.classList.remove("is-loading");
  renderAll();
}
function renderAll(){
  document.querySelectorAll("[data-i18n]").forEach(el=>{ el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-fl]").forEach(el=>{ el.textContent = fl(el.dataset.fl); });
  const as = $("#appsSearch"); if(as) as.placeholder = t("searchMenus");
  document.querySelectorAll("#langToggle").forEach(b=>{ b.textContent = LANG==="ar" ? "Français" : "العربية"; });
  document.querySelectorAll(".nav-btn").forEach(b=>{ const k=b.dataset.view==="releve"?"releveMois":b.dataset.view; const lbl=t(k); b.title=lbl; b.setAttribute("aria-label",lbl); });
  const gs = $("#globalSearch"); if(gs) gs.placeholder = t("searchGlobal");
  $("#viewTitle").textContent = t(CURRENT==="releve"?"releveMois":CURRENT);
  renderDashboard();
  renderApps();
  for(const e of Object.keys(ENT)) renderEntity(e);
  renderReleve();
  fillParams();
}
function renderApps(){
  const apps=[["dashboard","grid","g1"],["missions","compass","g2"],["camions","truck","g3"],["chauffeurs","user","g4"],["clients","users","g5"],["depenses","fuel","g6"],["factures","file","g7"],["releve","calendar","g8"],["parametres","gear","g9"]];
  const grid=$("#appsGrid"); if(!grid) return;
  grid.innerHTML=apps.map(a=>'<button class="app-tile" data-app="'+a[0]+'"><span class="app-icon '+a[2]+'">'+icon(a[1],34)+'</span><span class="app-label">'+t(a[0]==="releve"?"releveMois":a[0])+'</span></button>').join("");
  grid.querySelectorAll("[data-app]").forEach(b=>b.onclick=()=>showView(b.dataset.app));
  const q0 = $("#appsSearch"); if(q0 && q0.value) filterApps(q0.value);
}
function renderDashboard(){
  const rel = DATA.releve, cs = DATA.camions;
  const n = s => cs.filter(c=>c.statut===s).length;
  $("#greetingText").textContent = t("welcomeBack");
  $("#greetingDate").textContent = new Date().toLocaleDateString(locale(),{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  const monthName = new Date(MONTH+"-02T00:00:00").toLocaleDateString(locale(),{month:"long",year:"numeric"});
  const kpis = [
    [`${icon("truck")} ${t("kCamions")}`, cs.length, `${n("Disponible")} ${t("kDispo")} • ${n("En route")} ${t("kRoute")} • ${n("En panne")} ${t("kPanne")}`,""],
    [`${icon("compass")} ${t("kMissionsMonth")}`, rel.nb_missions, monthName,""],
    [`${icon("banknote")} ${t("kCA")}`, fmtMoney(rel.ca_facture), `${t("encaisse")} : ${fmtMoney(rel.encaisse)}`,""],
    [`${icon("fuel")} ${t("kDepenses")}`, fmtMoney(rel.total_depenses), `${t("litres")} : ${fmtNum(rel.litres_carburant)}`,"red"],
    [`${icon("chart")} ${t("kBenefice")}`, fmtMoney(rel.benefice), monthName, rel.benefice>=0?"green":"red"],
    [`${icon("clock")} ${t("kReste")}`, fmtMoney(rel.reste_a_recevoir), `${t("factures")} • ${monthName}`,""]
  ];
  $("#kpis").innerHTML = kpis.map(k=>`<div class="kpi ${k[3]}"><div class="k-label">${k[0]}</div><div class="k-value">${k[1]}</div><div class="k-sub">${k[2]}</div></div>`).join("");
  $("#alertsList").innerHTML = DATA.alertes.length
    ? DATA.alertes.map(a=>`<div class="alert-item ${a.niveau}">${icon("alert",16)} ${a.texte}</div>`).join("")
    : `<p class="muted">${t("noAlert")}</p>`;
  const entries = Object.entries(rel.depenses_par_type);
  const max = Math.max(1, ...entries.map(e=>e[1]));
  $("#depChart").innerHTML = entries.length ? entries.map(([k,v])=>
    `<div class="bar-row"><span>${trVal(k)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.round(v/max*100)}%"></div></div><strong>${fmtMoney(v)}</strong></div>`).join("")
    : `<p class="muted">${t("noData")}</p>`;
  const cols = ENT.missions.cols;
  $("#recentHead").innerHTML = "<tr>"+cols.map(c=>`<th scope="col" class="col-${c}">${fl(c)}</th>`).join("")+"</tr>";
  const rows = DATA.missions.slice(0,6);
  $("#recentBody").innerHTML = rows.length ? rows.map(m=>"<tr>"+cols.map(c=>`<td class="col-${c}">${cellVal(c,m)}</td>`).join("")+"</tr>").join("")
    : `<tr><td colspan="${cols.length}" class="muted">${t("noData")}</td></tr>`;
}
function actionBtns(entity,item){
  let acts = `<button class="btn btn-edit btn-sm" data-edit="${item.id}">${t("edit")}</button>
    <button class="btn btn-danger btn-sm" data-del="${item.id}">${t("delete")}</button>`;
  if(entity==="factures")
    acts = `<a class="btn btn-lav btn-sm" href="/facture/${item.id}/print?lang=${LANG}" target="_blank">${icon("printer",15)} ${t("print")}</a>`+acts;
  if(entity==="missions" && !["Facturee","Annulee"].includes(item.statut))
    acts = `<button class="btn btn-lav btn-sm" data-facturer="${item.id}">${t("facturerBtn")}</button>`+acts;
  return acts;
}
function attachActions(container, entity){
  container.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openModal(entity, DATA[entity].find(x=>x.id==b.dataset.edit)));
  container.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>delItem(entity,b.dataset.del));
  container.querySelectorAll("[data-facturer]").forEach(b=>b.onclick=()=>facturer(b.dataset.facturer));
}
function renderEntity(entity){
  const sec = $("#view-"+entity), cfg = ENT[entity], items = DATA[entity];
  const modeBtns = cfg.kanban ? `
    <button class="btn btn-ghost btn-sm mode-btn ${MODE[entity]==="list"?"active":""}" data-mode="list">☰ ${t("listView")}</button>
    <button class="btn btn-ghost btn-sm mode-btn ${MODE[entity]==="kanban"?"active":""}" data-mode="kanban">▦ ${t("kanban")}</button>` : "";
  sec.innerHTML = `<div class="card">
    <div class="card-head"><h2>${t(entity)} <span class="badge">${items.length} ${t("results")}</span></h2>
    <div class="ctrl">
      <input class="search-input" data-search="${entity}" value="${SEARCH[entity]||""}" placeholder="${t("search")}">
      ${modeBtns}
      <button class="btn btn-ghost btn-sm" data-density="1">${icon("menu",14)} ${t("density")}</button>
      <button class="btn btn-primary" data-add="${entity}">＋ ${t("addNew")}</button>
    </div></div>
    <div class="table-wrap" id="wrap-${entity}"><table>
      <thead><tr>${cfg.cols.map(c=>`<th scope="col" class="col-${c}">${fl(c)}</th>`).join("")}<th scope="col" class="col-actions">${t("actions")}</th></tr></thead>
      <tbody id="body-${entity}"></tbody>
    </table></div>
    <div id="kanban-${entity}" class="hidden"></div></div>`;
  sec.querySelector("[data-add]").onclick = ()=>openModal(entity,null);
  sec.querySelector("[data-density]").onclick = ()=>{
    document.body.classList.toggle("compact");
    localStorage.setItem("density", document.body.classList.contains("compact") ? "compact":"normal");
  };
  sec.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{ MODE[entity]=b.dataset.mode; renderEntity(entity); });
  const inp = sec.querySelector("[data-search]");
  inp.addEventListener("input", e=>{ SEARCH[entity]=e.target.value; renderRows(entity, e.target.value); });
  renderRows(entity, SEARCH[entity]||"");
}
function filtered(entity,q){
  let items = DATA[entity];
  if(q) items = items.filter(i=>Object.values(i).join(" ").toLowerCase().includes(q.toLowerCase()));
  return items;
}
function renderRows(entity, q){
  const cfg = ENT[entity], items = filtered(entity,q);
  const wrap = $("#wrap-"+entity), kb = $("#kanban-"+entity);
  if(cfg.kanban && MODE[entity]==="kanban"){
    wrap.classList.add("hidden"); kb.classList.remove("hidden");
    renderKanban(entity, items, kb); return;
  }
  wrap.classList.remove("hidden"); kb.classList.add("hidden");
  const tb = $("#body-"+entity); if(!tb) return;
  tb.innerHTML = items.length ? items.map(item=>"<tr>"+cfg.cols.map(c=>`<td class="col-${c}">${cellVal(c,item)}</td>`).join("")+`<td class="col-actions"><div class="row-actions">${actionBtns(entity,item)}</div></td></tr>`).join("")
    : `<tr><td colspan="${cfg.cols.length+1}" class="muted">${t("noData")}</td></tr>`;
  attachActions(tb, entity);
}
function soonWarn(d){ if(!d) return false; const lim=new Date(); lim.setDate(lim.getDate()+30); return new Date(d)<=lim; }
function renderKanban(entity, items, kb){
  if(entity==="missions"){
    const order = ["Planifiee","En route","Livree","Facturee","Annulee"];
    kb.innerHTML = `<div class="kanban-scroll"><div class="kanban-board">` + order.map(st=>{
      const col = items.filter(i=>i.statut===st);
      return `<div class="kb-col"><h3><span class="badge ${badgeClass(st)}">${trVal(st)}</span><span>${col.length}</span></h3><div class="kb-list">`+
        (col.length ? col.map(m=>`<div class="kb-card">
          <div class="kb-title"><span class="kb-txt">${m.reference}</span> <span class="badge">${trVal(m.type)}</span></div>
          <div class="kb-line">${icon("users",14)}<span class="kb-txt">${m.client_nom||"—"}</span></div>
          <div class="kb-line">${icon("compass",14)}<span class="kb-txt"><bdi>${m.lieu_depart||"—"}</bdi> ${LANG==="ar"?"←":"→"} <bdi>${m.lieu_livraison||"—"}</bdi></span></div>
          <div class="kb-line">${icon("calendar",14)}<span class="kb-txt">${fmtDate(m.date_depart)}</span></div>
          <div class="kb-line">${icon("truck",14)}<span class="kb-txt">${m.camion_matricule||"—"}</span><span class="kb-inline">${icon("user",14)}<span>${m.chauffeur_nom||"—"}</span></span></div>
          <div class="kb-price">${fmtMoney(m.prix)}</div>
          <div class="row-actions">${actionBtns(entity,m)}</div></div>`).join("")
        : `<div class="kb-empty">${t("noData")}</div>`)+`</div></div>`;
    }).join("") + `</div></div>`;
  } else if(entity==="camions"){
    kb.innerHTML = `<div class="kb-grid">` + (items.length ? items.map(c=>{
      return `<div class="kb-card" style="border-top:4px solid var(--${c.statut==="En panne"?"danger":c.statut==="En route"?"route":c.statut==="Maintenance"?"warn":"ok"})">
        <div class="kb-title">${icon("truck",20)}<span class="kb-txt">${c.matricule}</span> <span class="badge ${badgeClass(c.statut)}">${trVal(c.statut)}</span></div>
        <div class="kb-line"><span class="kb-txt">${c.marque} ${c.modele} • ${trVal(c.type)}${c.remorque?" • "+fl("remorque")+" "+c.remorque:""}</span></div>
        <div class="kb-line">${icon("chart",14)}<span class="kb-txt">${t("km")} : <strong>${fmtNum(c.km_actuel)}</strong> km</span></div>
        <div class="kb-line">${icon("calendar",14)}<span class="kb-txt">${fl("assurance_fin")} : ${fmtDate(c.assurance_fin)} ${soonWarn(c.assurance_fin)?icon("alert",14):""}</span></div>
        <div class="kb-line">${icon("calendar",14)}<span class="kb-txt">${fl("visite_fin")} : ${fmtDate(c.visite_fin)} ${soonWarn(c.visite_fin)?icon("alert",14):""}</span></div>
        <div class="row-actions">${actionBtns(entity,c)}</div></div>`;
    }).join("") : `<p class="kb-empty" style="grid-column:1/-1">${t("noData")}</p>`) + `</div>`;
  }
  attachActions(kb, entity);
}
async function delItem(entity,id){
  if(!confirm(t("confirmDelete"))) return;
  await fetch(`/api/${entity}/${id}`,{method:"DELETE"});
  toast(t("deleted")); loadData();
}
async function facturer(id){
  const r = await fetch(`/api/missions/${id}/facturer`,{method:"POST"});
  const j = await r.json();
  toast(r.ok ? t("invoiced")+" "+j.numero : j.error); loadData();
}
function refLabel(src,item){
  if(src==="clients") return item.nom;
  if(src==="chauffeurs") return item.nom;
  if(src==="camions") return item.matricule;
  if(src==="missions") return item.reference+" — "+(item.client_nom||"");
  return item.id;
}
function openModal(entity,item){
  editing = {entity, id:item?item.id:null};
  $("#modalTitle").textContent = (item?t("edit"):t("addNew"))+" — "+t(entity);
  const wrap = $("#formFields"); wrap.innerHTML="";
  for(const [key,type,extra,full] of ENT[entity].fields){
    const lab = document.createElement("label"); if(full) lab.className="full";
    lab.appendChild(document.createTextNode(fl(key)));
    let inp;
    if(type==="select"){
      inp = document.createElement("select");
      extra.forEach(o=>{ const op=document.createElement("option"); op.value=o; op.textContent=trVal(o); inp.appendChild(op); });
    } else if(type && type.startsWith("ref:")){
      const src = type.slice(4); inp = document.createElement("select");
      const empty = document.createElement("option"); empty.value=""; empty.textContent="—"; inp.appendChild(empty);
      (DATA[src]||[]).forEach(o=>{ const op=document.createElement("option"); op.value=o.id; op.textContent=refLabel(src,o); inp.appendChild(op); });
    } else if(type==="textarea"){ inp = document.createElement("textarea"); inp.rows=2; }
    else { inp = document.createElement("input"); inp.type=type||"text"; if(type==="number") inp.step="any"; }
    inp.name = key;
    if(type==="number"||["matricule","telephone","permis_num","email","rc","nif","nis","rib"].includes(key)) inp.dir="ltr";
    if(item && item[key]!=null) inp.value = item[key];
    lab.appendChild(inp); wrap.appendChild(lab);
  }
  $("#modal").scrollTop = 0;
  $("#modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  const first = $("#formFields input,#formFields select,#formFields textarea");
  if(first) first.focus({preventScroll:true});
}
function closeModal(){ $("#modal").classList.add("hidden"); document.body.style.overflow = ""; }
$("#modalForm").addEventListener("submit", async e=>{
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target).entries());
  const url = editing.id ? `/api/${editing.entity}/${editing.id}` : `/api/${editing.entity}`;
  const r = await fetch(url,{method: editing.id?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const j = await r.json().catch(()=>({}));
  if(!r.ok){ alert(j.error||"Erreur"); return; }
  closeModal(); toast(t("saved")); loadData();
});
$("#modalClose").onclick = $("#cancelBtn").onclick = closeModal;
$("#modal").addEventListener("click", e=>{ if(e.target.id==="modal") closeModal(); });
document.addEventListener("keydown", e=>{ if(e.key==="Escape" && !$("#modal").classList.contains("hidden")) closeModal(); });

function renderReleve(){
  const rel = DATA.releve;
  const monthName = new Date(MONTH+"-02T00:00:00").toLocaleDateString(locale(),{month:"long",year:"numeric"});
  const depRows = Object.entries(rel.depenses_par_type).map(([k,v])=>`<tr><td>${trVal(k)}</td><td class="num">${fmtMoney(v)}</td></tr>`).join("") || `<tr><td colspan="2" class="muted">${t("noData")}</td></tr>`;
  const camRows = rel.par_camion.map(c=>`<tr><td><strong>${c.matricule}</strong></td><td><span class="badge ${badgeClass(c.statut)}">${trVal(c.statut)}</span></td><td class="num">${c.missions}</td><td class="num">${fmtNum(c.km)}</td><td class="num">${fmtNum(c.litres)}</td><td>${c.conso?fmtNum(c.conso):"—"}</td><td class="num">${fmtMoney(c.depenses)}</td><td class="num">${fmtMoney(c.ca)}</td></tr>`).join("") || `<tr><td colspan="8" class="muted">${t("noData")}</td></tr>`;
  const cliRows = rel.par_client.map(c=>`<tr><td>${c.client}</td><td class="num">${c.missions}</td><td class="num">${fmtMoney(c.ca)}</td><td class="num">${fmtMoney(c.paye)}</td><td class="num">${fmtMoney(c.reste)}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">${t("noData")}</td></tr>`;
  const misRows = rel.detail_missions.map(m=>`<tr><td>${m.reference}</td><td>${fmtDate(m.date_depart)}</td><td>${m.client_nom}</td><td><bdi>${m.lieu_depart}</bdi> ${LANG==="ar"?"←":"→"} <bdi>${m.lieu_livraison}</bdi></td><td>${m.camion_matricule}</td><td>${m.chauffeur_nom}</td><td class="num">${fmtMoney(m.prix)}</td><td><span class="badge ${badgeClass(m.statut)}">${trVal(m.statut)}</span></td></tr>`).join("") || `<tr><td colspan="8" class="muted">${t("noData")}</td></tr>`;
  const depDetail = rel.detail_depenses.map(d=>`<tr><td>${fmtDate(d.date)}</td><td>${trVal(d.type)}</td><td>${d.camion_matricule||"—"}</td><td>${d.mission_ref||"—"}</td><td>${d.description||"—"}</td><td class="num">${d.litres?fmtNum(d.litres):"—"}</td><td class="num">${fmtMoney(d.montant)}</td></tr>`).join("") || `<tr><td colspan="7" class="muted">${t("noData")}</td></tr>`;
  $("#releveReport").innerHTML = `
  <div class="card">
    <div class="report-head"><div class="brand-icon">${icon("truck",26)}</div>
      <h2>${t("reportTitle")}</h2><p><strong>${monthName}</strong> — ${t("generatedOn")} ${new Date().toLocaleDateString(locale())}</p></div>
    <div class="kpi-grid">
      <div class="kpi"><div class="k-label">${icon("compass")} ${t("kMissionsMonth")}</div><div class="k-value">${rel.nb_missions}</div></div>
      <div class="kpi"><div class="k-label">${icon("banknote")} ${t("kCA")}</div><div class="k-value">${fmtMoney(rel.ca_facture)}</div></div>
      <div class="kpi"><div class="k-label">${icon("check")} ${t("encaisse")}</div><div class="k-value">${fmtMoney(rel.encaisse)}</div></div>
      <div class="kpi"><div class="k-label">${icon("clock")} ${t("reste")}</div><div class="k-value">${fmtMoney(rel.reste_a_recevoir)}</div></div>
      <div class="kpi red"><div class="k-label">${icon("fuel")} ${t("kDepenses")}</div><div class="k-value">${fmtMoney(rel.total_depenses)}</div><div class="k-sub">${t("litres")} : ${fmtNum(rel.litres_carburant)}</div></div>
      <div class="kpi ${rel.benefice>=0?"green":"red"}"><div class="k-label">${icon("chart")} ${t("kBenefice")}</div><div class="k-value">${fmtMoney(rel.benefice)}</div></div>
    </div>
    <h3>${t("resume")}</h3>
    <div class="table-wrap"><table><thead><tr><th>${fl("type")}</th><th class="num">${fl("montant")}</th></tr></thead><tbody>${depRows}</tbody></table></div>
  </div>
  <div class="card"><div class="card-head"><h2>${icon("truck",20)} ${t("byCamion")}</h2></div>
    <div class="table-wrap"><table class="rel-camion"><thead><tr><th>${fl("matricule")}</th><th>${fl("statut")}</th><th>${fl("missions")}</th><th class="num">${t("km")}</th><th class="num">${t("litres")}</th><th class="num">${t("conso")}</th><th class="num">${fl("depenses")}</th><th class="num">${fl("ca")}</th></tr></thead><tbody>${camRows}</tbody></table></div></div>
  <div class="card"><div class="card-head"><h2>${icon("users",20)} ${t("byClient")}</h2></div>
    <div class="table-wrap"><table class="rel-client"><thead><tr><th>${fl("client_nom")}</th><th>${fl("missions")}</th><th class="num">${fl("ca")}</th><th class="num">${fl("paye")}</th><th class="num">${fl("reste")}</th></tr></thead><tbody>${cliRows}</tbody></table></div></div>
  <div class="card"><div class="card-head"><h2>${icon("compass")} ${t("detailMissions")}</h2></div>
    <div class="table-wrap"><table class="rel-missions"><thead><tr><th>${fl("reference")}</th><th>${fl("date_depart")}</th><th>${fl("client_nom")}</th><th>${fl("lieu_livraison")}</th><th>${fl("camion_matricule")}</th><th>${fl("chauffeur_nom")}</th><th class="num">${fl("prix")}</th><th>${fl("statut")}</th></tr></thead><tbody>${misRows}</tbody></table></div></div>
  <div class="card"><div class="card-head"><h2>${icon("fuel")} ${t("detailDepenses")}</h2></div>
    <div class="table-wrap"><table class="rel-depenses"><thead><tr><th>${fl("date")}</th><th>${fl("type")}</th><th>${fl("camion_matricule")}</th><th>${fl("mission_ref")}</th><th>${fl("description")}</th><th class="num">${fl("litres")}</th><th class="num">${fl("montant")}</th></tr></thead><tbody>${depDetail}</tbody></table></div></div>`;
}
function showView(v){
  if(!DATA){ toast(LANG==="ar" ? "جارٍ التحميل…" : "Chargement…"); return; }
  CURRENT = v;
  document.querySelectorAll(".view").forEach(s=>s.classList.add("hidden"));
  $("#view-"+v).classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach(b=>{const on=b.dataset.view===v;b.classList.toggle("active",on);if(on)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
  $("#viewTitle").textContent = t(v==="releve"?"releveMois":v);
  window.scrollTo(0,0);
}
document.querySelectorAll(".nav-btn").forEach(b=>b.onclick=()=>showView(b.dataset.view));
document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>showView(b.dataset.goto));
$("#releveBtn").onclick = ()=>{ MONTH = new Date().toISOString().slice(0,7); $("#releveMonth").value = MONTH; showView("releve"); loadData(); };
$("#releveGenerate").onclick = ()=>{ MONTH = $("#releveMonth").value || MONTH; loadData(); };
$("#relevePrint").onclick = ()=>window.print();
function setLang(l){
  LANG = l; localStorage.setItem("lang", l);
  document.documentElement.lang = l; document.documentElement.dir = l==="ar" ? "rtl" : "ltr";
  if(DATA) renderAll();
}
document.querySelectorAll("#langToggle").forEach(b=>b.onclick=()=>setLang(LANG==="ar"?"fr":"ar"));
$("#collapseBtn").onclick = ()=>{
  document.body.classList.toggle("mini");
  localStorage.setItem("sidebar", document.body.classList.contains("mini")?"mini":"full");
};
function applyTheme(mode){
  document.documentElement.dataset.theme = mode;
  localStorage.setItem("theme", mode);
  $("#themeToggle").innerHTML = icon(mode==="dark" ? "sun" : "moon", 20);
  $("#themeToggle").setAttribute("aria-pressed", mode==="dark" ? "true" : "false");
}
$("#themeToggle").onclick = ()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark");
// ----- Recherche globale (style Spiffy) -----
function globalSearch(q){
  q = q.trim().toLowerCase(); const box = $("#globalResults");
  if(!q || !DATA){ box.classList.add("hidden"); return; }
  const sources = [
    ["missions", i=>i.reference+" "+i.client_nom+" "+i.lieu_livraison, i=>i.reference+" — "+i.client_nom],
    ["camions", i=>i.matricule+" "+i.marque+" "+i.modele, i=>i.matricule+" — "+i.marque],
    ["chauffeurs", i=>i.nom+" "+i.telephone, i=>i.nom],
    ["clients", i=>i.nom+" "+i.ville, i=>i.nom],
    ["factures", i=>i.numero+" "+i.client_nom, i=>i.numero+" — "+i.client_nom],
    ["depenses", i=>(i.description||"")+" "+i.type, i=>fmtDate(i.date)+" — "+trVal(i.type)+" "+fmtMoney(i.montant)]
  ];
  let html = "";
  for(const [ent, hay, label] of sources){
    DATA[ent].filter(i=>hay(i).toLowerCase().includes(q)).slice(0,3).forEach(i=>{
      html += `<button class="gs-item" data-go="${ent}" data-q="${label(i).replace(/<[^>]+>/g,"").replace(/"/g,"&quot;")}"><span>${icon("search",15)}</span><span class="gs-label">${label(i)}</span><span class="gs-kind">${t(ent)}</span></button>`;
    });
  }
  box.innerHTML = html || `<div class="gs-item">${t("noData")}</div>`;
  box.classList.remove("hidden");
  box.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{
    box.classList.add("hidden"); showView(b.dataset.go);
    SEARCH[b.dataset.go] = b.dataset.q;
    const inp = document.querySelector(`[data-search="${b.dataset.go}"]`); if(inp) inp.value = b.dataset.q;
    renderRows(b.dataset.go, b.dataset.q);
  });
}
const gsInput = $("#globalSearch");
gsInput.addEventListener("input", e=>globalSearch(e.target.value));
gsInput.addEventListener("keydown", e=>{ if(e.key==="Escape") $("#globalResults").classList.add("hidden"); });
document.addEventListener("click", e=>{ if(!e.target.closest(".global-search")) $("#globalResults").classList.add("hidden"); });

// ----- Parametres entreprise -----
function fillParams(){
  const p = DATA && DATA.parametres; if(!p) return;
  document.querySelectorAll("#paramForm [id^='param-']").forEach(inp=>{ const k=inp.id.slice(6); if(p[k]!=null) inp.value=p[k]; });
}
$("#paramForm").addEventListener("submit", async e=>{
  e.preventDefault();
  const body={}; document.querySelectorAll("#paramForm [id^='param-']").forEach(inp=>body[inp.id.slice(6)]=inp.value);
  const r = await fetch("/api/parametres",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(r.ok){ toast(t("saved")); loadData(); } else alert("Erreur");
});
const normApps = s => (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function filterApps(q){
  const nq = normApps(q); let visible = 0;
  document.querySelectorAll(".app-tile").forEach(tile=>{ const show = normApps(tile.textContent).includes(nq); tile.style.display = show ? "" : "none"; if(show) visible++; });
  const empty = $("#appsEmpty");
  if(empty){ empty.textContent = t("noData"); empty.classList.toggle("hidden", visible>0); }
}
$("#appsSearch").addEventListener("input", e=>filterApps(e.target.value));

// ----- Init -----
applyTheme(localStorage.getItem("theme")||document.documentElement.dataset.theme||"light");
if(localStorage.getItem("sidebar")==="mini") document.body.classList.add("mini");
if(localStorage.getItem("density")==="compact") document.body.classList.add("compact");
$("#releveMonth").value = MONTH;
document.documentElement.lang = LANG; document.documentElement.dir = LANG==="ar" ? "rtl" : "ltr";
loadData();