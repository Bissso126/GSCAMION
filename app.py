import os
from datetime import date, timedelta
from functools import wraps
from flask import Flask, jsonify, redirect, render_template, request, session, url_for
from sqlalchemy import create_engine, Column, Integer, String, Float, Date, Text, ForeignKey, func
from sqlalchemy.orm import declarative_base, sessionmaker, relationship

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-change-me-on-render")
APP_PASSWORD = os.environ.get("APP_PASSWORD", "admin123")
SEED_DEMO = os.environ.get("SEED_DEMO", "false").lower() == "true"

DATABASE_URL = os.environ.get("DATABASE_URL", "")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg2://", 1)
elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)
if not DATABASE_URL:
    DATABASE_URL = "sqlite:///camions.db"

engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {})
Session = sessionmaker(bind=engine)
Base = declarative_base()

class Camion(Base):
    __tablename__ = "camions"
    id = Column(Integer, primary_key=True)
    matricule = Column(String(30), unique=True, nullable=False)
    marque = Column(String(60), default="")
    modele = Column(String(60), default="")
    type = Column(String(40), default="Rigide")
    remorque = Column(String(30), default="")
    annee = Column(Integer)
    km_actuel = Column(Float, default=0)
    statut = Column(String(20), default="Disponible")
    assurance_fin = Column(Date)
    visite_fin = Column(Date)
    carte_grise_fin = Column(Date)
    conso_ref = Column(Float)

class Chauffeur(Base):
    __tablename__ = "chauffeurs"
    id = Column(Integer, primary_key=True)
    nom = Column(String(120), nullable=False)
    telephone = Column(String(30), default="")
    permis_num = Column(String(40), default="")
    permis_fin = Column(Date)
    visite_medicale_fin = Column(Date)
    statut = Column(String(20), default="Disponible")
    adresse = Column(String(200), default="")

class Client(Base):
    __tablename__ = "clients"
    id = Column(Integer, primary_key=True)
    nom = Column(String(160), nullable=False)
    contact = Column(String(120), default="")
    telephone = Column(String(30), default="")
    email = Column(String(120), default="")
    adresse = Column(String(200), default="")
    ville = Column(String(80), default="")

class Mission(Base):
    __tablename__ = "missions"
    id = Column(Integer, primary_key=True)
    reference = Column(String(30), unique=True)
    type = Column(String(20), default="Longue distance")
    client_id = Column(Integer, ForeignKey("clients.id", ondelete="SET NULL"))
    chauffeur_id = Column(Integer, ForeignKey("chauffeurs.id", ondelete="SET NULL"))
    camion_id = Column(Integer, ForeignKey("camions.id", ondelete="SET NULL"))
    marchandise = Column(String(160), default="")
    tonnage = Column(Float)
    lieu_depart = Column(String(160), default="")
    date_depart = Column(Date)
    lieu_livraison = Column(String(160), default="")
    date_livraison = Column(Date)
    arrets = Column(Text, default="")
    distance_prevue = Column(Float, default=0)
    distance_reelle = Column(Float)
    prix = Column(Float, default=0)
    statut = Column(String(20), default="Planifiee")
    notes = Column(Text, default="")
    client = relationship("Client")
    chauffeur = relationship("Chauffeur")
    camion = relationship("Camion")

class Depense(Base):
    __tablename__ = "depenses"
    id = Column(Integer, primary_key=True)
    date = Column(Date)
    type = Column(String(30), default="Carburant")
    montant = Column(Float, default=0)
    litres = Column(Float)
    camion_id = Column(Integer, ForeignKey("camions.id", ondelete="SET NULL"))
    chauffeur_id = Column(Integer, ForeignKey("chauffeurs.id", ondelete="SET NULL"))
    mission_id = Column(Integer, ForeignKey("missions.id", ondelete="SET NULL"))
    description = Column(String(220), default="")
    camion = relationship("Camion")
    chauffeur = relationship("Chauffeur")
    mission = relationship("Mission")

class Facture(Base):
    __tablename__ = "factures"
    id = Column(Integer, primary_key=True)
    numero = Column(String(30), unique=True)
    mission_id = Column(Integer, ForeignKey("missions.id", ondelete="SET NULL"))
    client_id = Column(Integer, ForeignKey("clients.id", ondelete="SET NULL"))
    date_emission = Column(Date)
    date_echeance = Column(Date)
    montant = Column(Float, default=0)
    montant_paye = Column(Float, default=0)
    mission = relationship("Mission")
    client = relationship("Client")

class Parametres(Base):
    __tablename__ = "parametres"
    id = Column(Integer, primary_key=True)
    raison_sociale = Column(String(200), default="")
    adresse = Column(String(250), default="")
    telephone = Column(String(80), default="")
    email = Column(String(120), default="")
    rc = Column(String(60), default="")
    nif = Column(String(60), default="")
    nis = Column(String(60), default="")
    rib = Column(String(120), default="")
    taux_tva = Column(Float, default=19)
    pied_facture = Column(Text, default="")

MODELS = {"camions": Camion, "chauffeurs": Chauffeur, "clients": Client,
          "missions": Mission, "depenses": Depense, "factures": Facture}
DATE_FIELDS = {"assurance_fin","visite_fin","carte_grise_fin","permis_fin","visite_medicale_fin",
               "date_depart","date_livraison","date","date_emission","date_echeance"}
FLOAT_FIELDS = {"km_actuel","conso_ref","tonnage","distance_prevue","distance_reelle","prix","montant","litres","montant_paye"}
INT_FIELDS = {"annee","client_id","chauffeur_id","camion_id","mission_id"}
FK_FIELDS = {"client_id","chauffeur_id","camion_id","mission_id"}

def dstr(v):
    return v.isoformat() if v else None

def ser_camion(c):
    return {"id":c.id,"matricule":c.matricule,"marque":c.marque,"modele":c.modele,"type":c.type,
            "remorque":c.remorque,"annee":c.annee,"km_actuel":c.km_actuel or 0,"statut":c.statut,
            "assurance_fin":dstr(c.assurance_fin),"visite_fin":dstr(c.visite_fin),
            "carte_grise_fin":dstr(c.carte_grise_fin),"conso_ref":c.conso_ref}

def ser_chauffeur(c):
    return {"id":c.id,"nom":c.nom,"telephone":c.telephone,"permis_num":c.permis_num,
            "permis_fin":dstr(c.permis_fin),"visite_medicale_fin":dstr(c.visite_medicale_fin),
            "statut":c.statut,"adresse":c.adresse}

def ser_client(c):
    return {"id":c.id,"nom":c.nom,"contact":c.contact,"telephone":c.telephone,"email":c.email,
            "adresse":c.adresse,"ville":c.ville}

def ser_mission(m):
    return {"id":m.id,"reference":m.reference,"type":m.type,"client_id":m.client_id,
            "chauffeur_id":m.chauffeur_id,"camion_id":m.camion_id,
            "client_nom":m.client.nom if m.client else "", "chauffeur_nom":m.chauffeur.nom if m.chauffeur else "",
            "camion_matricule":m.camion.matricule if m.camion else "",
            "marchandise":m.marchandise,"tonnage":m.tonnage,"lieu_depart":m.lieu_depart,
            "date_depart":dstr(m.date_depart),"lieu_livraison":m.lieu_livraison,
            "date_livraison":dstr(m.date_livraison),"arrets":m.arrets,
            "distance_prevue":m.distance_prevue or 0,"distance_reelle":m.distance_reelle,
            "prix":m.prix or 0,"statut":m.statut,"notes":m.notes}

def ser_depense(d):
    return {"id":d.id,"date":dstr(d.date),"type":d.type,"montant":d.montant or 0,"litres":d.litres,
            "camion_id":d.camion_id,"chauffeur_id":d.chauffeur_id,"mission_id":d.mission_id,
            "camion_matricule":d.camion.matricule if d.camion else "",
            "chauffeur_nom":d.chauffeur.nom if d.chauffeur else "",
            "mission_ref":d.mission.reference if d.mission else "","description":d.description}

def ser_facture(f):
    paye = f.montant_paye or 0; montant = f.montant or 0
    statut = "Payee" if paye >= montant and montant > 0 else ("Partielle" if paye > 0 else "Impayee")
    return {"id":f.id,"numero":f.numero,"mission_id":f.mission_id,"client_id":f.client_id,
            "client_nom":f.client.nom if f.client else "",
            "mission_ref":f.mission.reference if f.mission else "",
            "date_emission":dstr(f.date_emission),"date_echeance":dstr(f.date_echeance),
            "montant":montant,"montant_paye":paye,"reste":round(montant-paye,2),"statut":statut}

def ser_params(p):
    if not p: p = Parametres()
    return {"raison_sociale":p.raison_sociale or "","adresse":p.adresse or "","telephone":p.telephone or "",
            "email":p.email or "","rc":p.rc or "","nif":p.nif or "","nis":p.nis or "","rib":p.rib or "",
            "taux_tva":p.taux_tva if p.taux_tva is not None else 19,"pied_facture":p.pied_facture or ""}

def ensure_params(db):
    if not db.get(Parametres, 1):
        db.add(Parametres(id=1, raison_sociale="", adresse="", telephone="", email="",
            rc="", nif="", nis="", rib="", taux_tva=19, pied_facture=""))
        db.commit()

SERIALIZERS = {"camions":ser_camion,"chauffeurs":ser_chauffeur,"clients":ser_client,
               "missions":ser_mission,"depenses":ser_depense,"factures":ser_facture}

def parse_value(key, val):
    if val == "" or val is None:
        return None if key in DATE_FIELDS or key in INT_FIELDS or key in FLOAT_FIELDS else ""
    if key in DATE_FIELDS:
        try: return date.fromisoformat(str(val)[:10])
        except ValueError: return None
    if key in INT_FIELDS:
        try: return int(val)
        except (ValueError, TypeError): return None
    if key in FLOAT_FIELDS:
        try: return float(val)
        except (ValueError, TypeError): return None
    return val

def month_range(mois):
    y, m = map(int, mois.split("-"))
    start = date(y, m, 1)
    end = date(y+1, 1, 1) if m == 12 else date(y, m+1, 1)
    return start, end

def alerts(db):
    out = []; today = date.today(); limit = today + timedelta(days=30)
    def add(kind, label, ref, fin):
        if fin and fin <= limit:
            out.append({"niveau": "danger" if fin < today else "warn", "texte": f"{label} — {ref} : expire le {fin.strftime('%d/%m/%Y')}"})
    for c in db.query(Camion).all():
        add("camion","Assurance",c.matricule,c.assurance_fin)
        add("camion","Visite technique",c.matricule,c.visite_fin)
        add("camion","Carte grise",c.matricule,c.carte_grise_fin)
    for c in db.query(Chauffeur).all():
        add("chauffeur","Permis",c.nom,c.permis_fin)
        add("chauffeur","Visite médicale",c.nom,c.visite_medicale_fin)
    return out

def compute_releve(db, mois):
    start, end = month_range(mois)
    missions = db.query(Mission).filter(Mission.date_depart >= start, Mission.date_depart < end).all()
    factures = db.query(Facture).filter(Facture.date_emission >= start, Facture.date_emission < end).all()
    depenses = db.query(Depense).filter(Depense.date >= start, Depense.date < end).all()
    ca = round(sum(f.montant or 0 for f in factures), 2)
    encaisse = round(sum(f.montant_paye or 0 for f in factures), 2)
    total_dep = round(sum(d.montant or 0 for d in depenses), 2)
    par_type = {}
    for d in depenses:
        par_type[d.type] = round(par_type.get(d.type, 0) + (d.montant or 0), 2)
    litres_total = round(sum(d.litres or 0 for d in depenses if d.type == "Carburant"), 2)
    par_camion = []
    for c in db.query(Camion).all():
        ms = [m for m in missions if m.camion_id == c.id]
        ds = [d for d in depenses if d.camion_id == c.id]
        litres = sum(d.litres or 0 for d in ds if d.type == "Carburant")
        km = sum((m.distance_reelle if m.distance_reelle is not None else m.distance_prevue) or 0 for m in ms)
        ca_c = sum(f.montant or 0 for f in factures if f.mission and f.mission.camion_id == c.id)
        par_camion.append({"matricule":c.matricule,"statut":c.statut,"missions":len(ms),"km":round(km,1),
            "litres":round(litres,2),"conso":round(litres/km*100,1) if km else 0,
            "depenses":round(sum(d.montant or 0 for d in ds),2),"ca":round(ca_c,2)})
    par_client = []
    for cl in db.query(Client).all():
        ms = [m for m in missions if m.client_id == cl.id]
        fs = [f for f in factures if f.client_id == cl.id]
        par_client.append({"client":cl.nom,"missions":len(ms),
            "ca":round(sum(f.montant or 0 for f in fs),2),
            "paye":round(sum(f.montant_paye or 0 for f in fs),2),
            "reste":round(sum((f.montant or 0)-(f.montant_paye or 0) for f in fs),2)})
    return {"mois":mois,"nb_missions":len(missions),"ca_facture":ca,"encaisse":encaisse,
            "reste_a_recevoir":round(ca-encaisse,2),"total_depenses":total_dep,
            "benefice":round(ca-total_dep,2),"litres_carburant":litres_total,
            "depenses_par_type":par_type,"par_camion":par_camion,"par_client":par_client,
            "missions":missions,"depenses":depenses,"factures":factures}

def sync_statuts(db, m):
    if m.camion_id:
        c = db.get(Camion, m.camion_id)
        if c and c.statut != "En panne":
            c.statut = "En route" if m.statut == "En route" else ("Disponible" if m.statut in ("Livree","Facturee","Annulee") else c.statut)
    if m.chauffeur_id:
        ch = db.get(Chauffeur, m.chauffeur_id)
        if ch:
            ch.statut = "En route" if m.statut == "En route" else ("Disponible" if m.statut in ("Livree","Facturee","Annulee") else ch.statut)

def check_conflit(db, data, exclude_id=None):
    if not data.get("date_depart"): return None
    debut = parse_value("date_depart", data.get("date_depart"))
    fin = parse_value("date_livraison", data.get("date_livraison")) or debut
    for m in db.query(Mission).filter(Mission.statut.in_(["Planifiee","En route"])).all():
        if exclude_id and m.id == exclude_id: continue
        m_fin = m.date_livraison or m.date_depart
        if not m.date_depart: continue
        if m.date_depart <= fin and debut <= m_fin:
            if data.get("camion_id") and str(m.camion_id) == str(data.get("camion_id")):
                return f"Camion déjà affecté à la mission {m.reference} sur cette période."
            if data.get("chauffeur_id") and str(m.chauffeur_id) == str(data.get("chauffeur_id")):
                return f"Chauffeur déjà affecté à la mission {m.reference} sur cette période."
    return None

@app.before_request
def require_login():
    if request.path in ("/health", "/login", "/favicon.ico") or request.path.startswith("/static/"):
        return None
    if session.get("logged"):
        return None
    if request.path.startswith("/api/"):
        return jsonify({"error":"Non connecté"}), 401
    return redirect(url_for("login"))

@app.get("/health")
def health():
    return jsonify({"ok": True})

@app.route("/login", methods=["GET","POST"])
def login():
    erreur = ""
    if request.method == "POST":
        if request.form.get("password") == APP_PASSWORD:
            session["logged"] = True
            return redirect(url_for("index"))
        erreur = "Mot de passe incorrect."
    return render_template("login.html", erreur=erreur)

@app.post("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))

@app.get("/")
def index():
    return render_template("index.html")

@app.get("/api/data")
def api_data():
    db = Session()
    try:
        mois = request.args.get("mois") or date.today().strftime("%Y-%m")
        rel = compute_releve(db, mois)
        releve = {k:v for k,v in rel.items() if k not in ("missions","depenses","factures")}
        releve["detail_missions"] = [ser_mission(m) for m in rel["missions"]]
        releve["detail_depenses"] = [ser_depense(d) for d in rel["depenses"]]
        return jsonify({
            "camions":[ser_camion(x) for x in db.query(Camion).order_by(Camion.matricule).all()],
            "chauffeurs":[ser_chauffeur(x) for x in db.query(Chauffeur).order_by(Chauffeur.nom).all()],
            "clients":[ser_client(x) for x in db.query(Client).order_by(Client.nom).all()],
            "missions":[ser_mission(x) for x in db.query(Mission).order_by(Mission.date_depart.desc()).all()],
            "depenses":[ser_depense(x) for x in db.query(Depense).order_by(Depense.date.desc()).all()],
            "factures":[ser_facture(x) for x in db.query(Facture).order_by(Facture.date_emission.desc()).all()],
            "parametres":ser_params(db.get(Parametres,1)), "alertes":alerts(db), "releve":releve})
    finally:
        db.close()

@app.post("/api/<resource>")
def create(resource):
    if resource not in MODELS: return jsonify({"error":"Ressource inconnue"}), 404
    data = request.get_json(force=True)
    db = Session()
    try:
        if resource == "missions":
            err = check_conflit(db, data)
            if err: return jsonify({"error":err}), 409
        obj = MODELS[resource]()
        for k, v in data.items():
            if hasattr(obj, k) and k != "id":
                setattr(obj, k, parse_value(k, v))
        if resource == "missions" and not obj.reference:
            obj.reference = f"M-{date.today().year}-{db.query(func.count(Mission.id)).scalar()+1:04d}"
        if resource == "factures" and not obj.numero:
            obj.numero = f"F-{date.today().year}-{db.query(func.count(Facture.id)).scalar()+1:04d}"
        db.add(obj); db.commit()
        if resource == "missions": sync_statuts(db, obj); db.commit()
        db.refresh(obj)
        return jsonify(SERIALIZERS[resource](obj)), 201
    finally:
        db.close()

@app.put("/api/<resource>/<int:item_id>")
def update(resource, item_id):
    if resource not in MODELS: return jsonify({"error":"Ressource inconnue"}), 404
    data = request.get_json(force=True)
    db = Session()
    try:
        obj = db.get(MODELS[resource], item_id)
        if not obj: return jsonify({"error":"Introuvable"}), 404
        if resource == "missions":
            merged = {**SERIALIZERS["missions"](obj), **data}
            err = check_conflit(db, merged, exclude_id=item_id)
            if err: return jsonify({"error":err}), 409
        for k, v in data.items():
            if hasattr(obj, k) and k != "id":
                setattr(obj, k, parse_value(k, v))
        db.commit()
        if resource == "missions": sync_statuts(db, obj); db.commit()
        db.refresh(obj)
        return jsonify(SERIALIZERS[resource](obj))
    finally:
        db.close()

@app.delete("/api/<resource>/<int:item_id>")
def delete(resource, item_id):
    if resource not in MODELS: return jsonify({"error":"Ressource inconnue"}), 404
    db = Session()
    try:
        obj = db.get(MODELS[resource], item_id)
        if not obj: return jsonify({"error":"Introuvable"}), 404
        db.delete(obj); db.commit()
        return jsonify({"ok": True})
    finally:
        db.close()

@app.post("/api/missions/<int:mission_id>/facturer")
def facturer(mission_id):
    db = Session()
    try:
        m = db.get(Mission, mission_id)
        if not m: return jsonify({"error":"Mission introuvable"}), 404
        if db.query(Facture).filter(Facture.mission_id == m.id).first():
            return jsonify({"error":"Une facture existe déjà pour cette mission."}), 409
        f = Facture(numero=f"F-{date.today().year}-{db.query(func.count(Facture.id)).scalar()+1:04d}",
                    mission_id=m.id, client_id=m.client_id, date_emission=date.today(),
                    date_echeance=date.today()+timedelta(days=30), montant=m.prix or 0, montant_paye=0)
        db.add(f); m.statut = "Facturee"; db.commit()
        return jsonify(ser_facture(f)), 201
    finally:
        db.close()

@app.route("/api/parametres", methods=["GET","PUT","POST"])
def api_parametres():
    db = Session()
    try:
        ensure_params(db)
        p = db.get(Parametres, 1)
        if request.method in ("PUT","POST"):
            data = request.get_json(force=True)
            for k in ("raison_sociale","adresse","telephone","email","rc","nif","nis","rib","pied_facture"):
                if k in data: setattr(p, k, data.get(k) or "")
            if "taux_tva" in data:
                try: p.taux_tva = float(data.get("taux_tva") or 0)
                except ValueError: pass
            db.commit()
        return jsonify(ser_params(p))
    finally:
        db.close()

@app.get("/facture/<int:facture_id>/print")
def facture_print(facture_id):
    lang = request.args.get("lang", "fr")
    ar = lang == "ar"
    L = {
      "facture": "فاتورة" if ar else "FACTURE", "numero": "رقم" if ar else "N°",
      "date_emission": "التاريخ" if ar else "Date d'émission", "echeance": "الاستحقاق" if ar else "Échéance",
      "client": "الزبون" if ar else "Client", "mission": "المهمة" if ar else "Mission",
      "transport": "النقل" if ar else "Transport", "marchandise": "البضاعة" if ar else "Marchandise",
      "tonnage": "الحمولة" if ar else "Tonnage", "trajet": "المسار" if ar else "Trajet",
      "depart": "الانطلاق" if ar else "Départ", "livraison": "التسليم" if ar else "Livraison",
      "camion": "الشاحنة" if ar else "Camion", "chauffeur": "السائق" if ar else "Chauffeur",
      "type": "النوع" if ar else "Type", "designation": "البيان" if ar else "Désignation",
      "transport_de": "خدمة نقل" if ar else "Prestation de transport", "ht": "المبلغ بدون ضريبة" if ar else "Total HT",
      "tva": "الضريبة" if ar else "TVA", "ttc": "المبلغ الإجمالي" if ar else "Total TTC",
      "paye": "المدفوع" if ar else "Montant payé", "reste": "المتبقّي" if ar else "Reste à payer",
      "paiement": "معلومات الدفع" if ar else "Informations de paiement", "signature": "الإمضاء والختم" if ar else "Signature & cachet",
      "print": "طباعة" if ar else "Imprimer", "rc": "السجل التجاري" if ar else "RC", "nif": "الرقم الضريبي" if ar else "NIF",
      "nis": "رقم الإحصاء" if ar else "NIS", "rib": "الحساب البنكي" if ar else "RIB",
      "tel": "الهاتف" if ar else "Tél", "email": "البريد" if ar else "Email"}
    db = Session()
    try:
        f = db.get(Facture, facture_id)
        if not f: return "Facture introuvable", 404
        p = ser_params(db.get(Parametres, 1))
        fv = ser_facture(f); m = ser_mission(f.mission) if f.mission else None
        taux = p["taux_tva"] or 0
        ttc = fv["montant"] or 0
        ht = round(ttc / (1 + taux/100), 2) if taux else ttc
        def money(v): return f"{v:,.2f}".replace(",", " ").replace(".", ",") + (" دج" if ar else " DA")
        def dfr(v): return v.strftime("%d/%m/%Y") if v else "—"
        return render_template("facture.html", lang=lang, dir="rtl" if ar else "ltr", L=L, p=p, f=fv, m=m,
                               ht=ht, tva_montant=round(ttc-ht,2), ttc=ttc, taux_txt=(str(int(taux)) if float(taux).is_integer() else str(taux)), money=money, dfr=dfr,
                               client_nom=fv["client_nom"] or (m["client_nom"] if m else ""))
    finally:
        db.close()

def seed(db):
    if not SEED_DEMO or db.query(Client).count() > 0: return
    t = date.today()
    c1 = Client(nom="Société Atlantic Négoce", contact="Karim B.", telephone="0550 12 34 56", ville="Alger")
    c2 = Client(nom="Bâtiment & Travaux du Sud", contact="Mme Lopez", telephone="0770 98 76 54", ville="Sétif")
    cam1 = Camion(matricule="16-102-45", marque="Volvo", modele="FH", type="Tracteur + semi", remorque="R-45",
                  annee=2021, km_actuel=184500, statut="Disponible", assurance_fin=t+timedelta(days=120),
                  visite_fin=t+timedelta(days=12), carte_grise_fin=t+timedelta(days=300), conso_ref=32)
    cam2 = Camion(matricule="25-204-19", marque="MAN", modele="TGM", type="Rigide benne", annee=2020,
                  km_actuel=142300, statut="En route", assurance_fin=t+timedelta(days=8),
                  visite_fin=t+timedelta(days=200), carte_grise_fin=t+timedelta(days=500), conso_ref=26)
    cam3 = Camion(matricule="31-077-08", marque="Scania", modele="R450", type="Tracteur + citerne", remorque="C-08",
                  annee=2022, km_actuel=98000, statut="En panne", assurance_fin=t+timedelta(days=260),
                  visite_fin=t+timedelta(days=90), carte_grise_fin=t+timedelta(days=640), conso_ref=35)
    ch1 = Chauffeur(nom="Yacine Merabet", telephone="0661 22 33 44", permis_num="P-884512",
                    permis_fin=t+timedelta(days=400), visite_medicale_fin=t+timedelta(days=20), statut="Disponible")
    ch2 = Chauffeur(nom="Sofiane Khelifi", telephone="0775 44 55 66", permis_num="P-771209",
                    permis_fin=t+timedelta(days=900), visite_medicale_fin=t+timedelta(days=180), statut="En route")
    db.add_all([c1,c2,cam1,cam2,cam3,ch1,ch2]); db.commit()
    m1 = Mission(reference="M-2026-0001", type="Longue distance", client_id=c1.id, chauffeur_id=ch2.id, camion_id=cam2.id,
                 marchandise="Matériaux de construction", tonnage=18, lieu_depart="Alger", date_depart=t-timedelta(days=2),
                 lieu_livraison="Constantine", date_livraison=t+timedelta(days=1), distance_prevue=420,
                 prix=85000, statut="En route")
    m2 = Mission(reference="M-2026-0002", type="Locale", client_id=c2.id, chauffeur_id=ch1.id, camion_id=cam1.id,
                 marchandise="Livraison chantier — palettes", tonnage=6, lieu_depart="Dépôt Oran", date_depart=t,
                 lieu_livraison="Chantier ZI Rouiba", date_livraison=t, arrets="1. Port — 2. Client final",
                 distance_prevue=85, prix=18000, statut="Planifiee")
    db.add_all([m1,m2]); db.commit()
    db.add_all([
        Depense(date=t-timedelta(days=1), type="Carburant", montant=24500, litres=180, camion_id=cam2.id,
                chauffeur_id=ch2.id, mission_id=m1.id, description="Plein gasoil départ"),
        Depense(date=t-timedelta(days=1), type="Péage", montant=2400, camion_id=cam2.id, mission_id=m1.id, description="Autoroute A1"),
        Facture(numero="F-2026-0001", mission_id=m1.id, client_id=c1.id, date_emission=t-timedelta(days=3),
                date_echeance=t+timedelta(days=27), montant=85000, montant_paye=40000),
    ])
    db.commit()

Base.metadata.create_all(engine)
_db = Session()
try: ensure_params(_db); seed(_db)
finally: _db.close()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "5000")), debug=True)