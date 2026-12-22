# 🚛 Gestion Camions — تسيير الشاحنات

Logiciel de gestion d'une entreprise de transport (livraison locale + longue distance),
parc moyen (6 à 20 camions), usage au bureau.

**Interface bilingue : العربية (par défaut) ⇄ Français** — sélecteur de langue en barre supérieure,
bascule automatique RTL/LTR. Design **entreprise premium** façon SaaS américaine :
barre claire, rail latéral bleu nuit, icônes SVG fines, accueil sombre en grille d'apps,
recherche globale, mode sombre/clair, vues Liste/Kanban, densité compacte.

## Fonctionnalités
- **Tableau de bord** : camions disponibles/en route/en panne, CA du mois, dépenses, bénéfice, reste à recevoir
- **Bouton « Relevé du mois » / « كشف الشهر »** : rapport mensuel imprimable (CA, encaissé, dépenses par type,
  relevé par camion avec consommation L/100km, relevé par client, détail missions et dépenses)
- **Camions & remorques** : assurance, visite technique, carte grise — alertes 30 jours avant expiration
- **Chauffeurs** : permis et visite médicale avec alertes
- **Clients**
- **Missions** : locales (plusieurs arrêts) et longue distance ; blocage si un camion/chauffeur est déjà affecté
- **Dépenses** : carburant (litres), péages, réparations, entretien, chauffeur…
- **Factures** : créées depuis une mission, suivi payé/reste à payer, **imprimables au format A4**
- **Paramètres entreprise** : raison sociale, adresse, téléphone, RC, NIF, NIS, RIB, taux de TVA
  et texte de pied de facture — repris automatiquement sur chaque facture imprimée (bouton 🖨)
- Aucune donnée de démonstration : l'application démarre vide. Ajoutez d'abord vos informations dans le menu **Paramètres**, puis vos camions, chauffeurs et clients.

## Lancer en local
```bash
pip install -r requirements.txt
python app.py
```
Ouvrir http://127.0.0.1:5000 — mot de passe par défaut : `admin123`
(options : `APP_PASSWORD`, `SECRET_KEY`)

## Héberger sur Render (gratuit)
1. Poussez ce dossier sur un dépôt **GitHub**.
2. Sur render.com : **New → Blueprint**, choisissez le dépôt — Render lit `render.yaml`
   (service web Python + base PostgreSQL, démarrage Gunicorn).
3. Quand il demande `APP_PASSWORD`, mettez un mot de passe fort (remplace `admin123`).
4. L'application démarre **vide** (`SEED_DEMO=false`) : renseignez d'abord le menu **Paramètres** (raison sociale, RC, NIF, RIB…), puis ajoutez camions, chauffeurs et clients.
5. L'application est en ligne sur `https://gestion-camions.onrender.com` (URL affichée par Render).

⚠️ **Attention offre gratuite Render** : le service s'endort après inactivité (redémarrage lent)
et la base PostgreSQL gratuite expire après 30 jours. Pour un usage client durable :
passer le service et la base en plan payant, et sauvegarder régulièrement
(le bouton « Relevé du mois » permet d'exporter l'activité en impression/PDF).

## En production
- Variable `DATABASE_URL` (PostgreSQL Render) utilisée automatiquement ; en local, base SQLite `camions.db`.