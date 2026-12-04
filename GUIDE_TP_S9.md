# Guide pas à pas – TP Séance 9 (pour lundi)

Le code est **déjà fait**. Il te reste à : lancer le projet, mettre ta clé Gemini, et déployer.
Suis les parties dans l'ordre. Chaque partie se termine par un ✅ « ça marche si… ».

---

## PARTIE 0 – Ouvrir le projet (5 min)

1. Décompresse `MERN_S9_Mayssa.zip` (par exemple sur le Bureau).
2. Ouvre le dossier `mon-blog-final-starter` dans **VS Code**.
3. Ouvre un terminal dans VS Code (menu *Terminal → New Terminal*) et tape :
   ```bash
   npm install
   ```

✅ Ça marche si un dossier `node_modules` apparaît, sans erreur rouge.

---

## PARTIE 1 – Clé Gemini gratuite + fichier .env (5 min)

1. Va sur https://aistudio.google.com/apikey avec ton compte Gmail.
2. Clique **Create API key** → **Create API key in new project** → copie la clé (`AIzaSy...`).
3. Dans VS Code, copie le fichier `.env.example` et renomme la copie en `.env`.
4. Dans `.env`, remplace la ligne de la clé :
   ```env
   GEMINI_API_KEY=AIzaSy...ta_cle...
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
5. Vérifie que `.env` apparaît **en gris** dans VS Code (il est bien ignoré par Git).

✅ Ça marche si `.env` est gris. ⚠️ Ne mets jamais la clé dans un fichier React ni sur GitHub.

---

## PARTIE 2 – Lancer le projet en local (5 min)

Il faut **2 terminaux** (clique sur le `+` du terminal pour en ouvrir un 2e).

- Terminal 1 (le serveur Express) :
  ```bash
  npm run server
  ```
  Tu dois voir : `Serveur Express S9 actif sur le port 5000`
- Terminal 2 (React) :
  ```bash
  npm run dev
  ```
  Le navigateur s'ouvre sur http://localhost:5173

✅ Ça marche si http://localhost:5000/api/health affiche `{"status":"OK", ...}`.

---

## PARTIE 3 – Tester l'IA (5 min)

1. Clique **Connexion** → le compte est déjà rempli (`etudiant@polytecsousse.tn` / `mern2026`) → **Se connecter**.
2. Clique **+ Publier**, écris un titre (ex. *Sécuriser une API Express avec JWT*).
3. Choisis un **ton**, puis clique le bouton violet **Générer brouillon (Gemini)**.
4. Le texte apparaît : 3 paragraphes, sans `**` ni `#`. Clique **Publier l'article**.
5. Ouvre un article → clique **Résumer en 3 points clés** → le panneau vert s'affiche.

✅ Ça marche si le texte ne commence **pas** par `[Mode Demo]`.
(S'il commence par `[Mode Demo]`, ta clé n'est pas lue : vérifie `.env` puis relance `npm run server`.)

**Preuve 401 (critère 1 du prof)** – dans un 3e terminal :
```bash
curl -X POST http://localhost:5000/api/ai/draft -H "Content-Type: application/json" -d "{\"titre\":\"test\"}"
```
Réponse attendue : `Acces refuse : jeton JWT manquant.` (HTTP 401).

---

## PARTIE 4 – Mettre le projet sur GitHub (10 min)

Dans le terminal (arrête d'abord les serveurs avec `Ctrl + C`) :
```bash
git init
git add .
git status
```
👉 **Regarde bien** : `.env` ne doit **PAS** être dans la liste. Si c'est bon :
```bash
git commit -m "Projet MERN Final S9"
```
Ensuite :
1. Va sur https://github.com/new → nom : `mern-blog-s9` → **Create repository** (sans README).
2. Tape (remplace `mayssadhahri1` si besoin) :
   ```bash
   git branch -M main
   git remote add origin https://github.com/mayssadhahri1/mern-blog-s9.git
   git push -u origin main
   ```

✅ Ça marche si ton code est visible sur GitHub **sans** fichier `.env`.

---

## PARTIE 5 – Base MongoDB Atlas gratuite (10 min)

1. Va sur https://www.mongodb.com/cloud/atlas → connecte-toi → **+ Create** → choisis **M0 Free** → région **Frankfurt** ou **Paris** → **Create Deployment**.
2. Menu **Database Access** → **+ Add New Database User** :
   utilisateur `polytech_user`, mot de passe simple **sans** `@`, `:` ou `/` (ex. `Mern2026Sousse`).
3. Menu **Network Access** → **+ Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`) → **Confirm**.
4. Menu **Database** → **Connect** → **Drivers (Node.js)** → copie l'adresse :
   ```
   mongodb+srv://polytech_user:<password>@cluster0.xxxxx.mongodb.net/mern_blog?retryWrites=true&w=majority
   ```
   Remplace `<password>` par ton mot de passe et ajoute `/mern_blog` avant le `?`.
   👉 Garde cette ligne : c'est ton **MONGO_URI**.

(Optionnel) Tu peux la coller dans `.env` (`MONGO_URI=...`) et relancer `npm run server` :
tu verras `MongoDB Atlas connecte.` et les articles seront sauvegardés pour de vrai.

---

## PARTIE 6 – Déployer l'API sur Render (10 min)

1. Va sur https://render.com → connexion avec **GitHub** → **New +** → **Web Service** → choisis ton dépôt `mern-blog-s9`.
2. Remplis :
   - **Runtime** : Node  |  **Instance Type** : Free
   - **Build Command** : `npm install`
   - **Start Command** : `node server/server.js`
3. Section **Environment Variables** → ajoute ces 4 variables :
   | Key | Value |
   |---|---|
   | `MONGO_URI` | ta ligne Atlas (Partie 5) |
   | `JWT_SECRET` | `polytech_sousse_jwt_2026_prod_mayssa` |
   | `GEMINI_API_KEY` | ta clé `AIzaSy...` |
   | `CORS_ORIGINS` | `http://localhost:5173` |
4. Clique **Deploy Web Service**. Attends le statut vert **Live** (2–4 min).
5. Note ton URL (ex. `https://mern-blog-s9.onrender.com`) et ouvre :
   `https://mern-blog-s9.onrender.com/api/health`

✅ Ça marche si tu vois `{"status":"OK","database":"connected",...}`.
(Le plan gratuit s'endort : le 1er chargement peut prendre ~50 secondes, c'est normal.)

---

## PARTIE 7 – Déployer React sur Vercel + finir le CORS (10 min)

1. Va sur https://vercel.com → connexion avec **GitHub** → **Add New...** → **Project** → **Import** ton dépôt.
2. Vérifie : **Framework Preset** : Vite | **Build Command** : `npm run build` | **Output Directory** : `dist`.
3. **Environment Variables** → ajoute :
   - Key : `VITE_API_URL`
   - Value : `https://mern-blog-s9.onrender.com/api` (ton URL Render + `/api`, **sans** `/` à la fin)
4. Clique **Deploy** → copie ton URL (ex. `https://mern-blog-s9.vercel.app`).
5. **Très important – boucler le CORS** : retourne sur Render → onglet **Environment** → modifie :
   ```
   CORS_ORIGINS=http://localhost:5173,https://mern-blog-s9.vercel.app
   ```
   (sans espace, sans `/` final) → **Save Changes**. Render redémarre tout seul (~30 s).

---

## PARTIE 8 – Test final en ligne + README (5 min)

1. Ouvre ton URL Vercel → **Connexion** → **+ Publier**.
2. Appuie sur **F5** sur la page `/nouveau` → pas d'erreur 404 (grâce à `vercel.json`).
3. Clique **Générer brouillon (Gemini)** → **Publier**.
4. Ouvre `README.md`, remplace les deux `A-REMPLIR` par tes vraies URLs, puis :
   ```bash
   git add README.md
   git commit -m "Ajout des URLs en ligne"
   git push
   ```

---

## Check-list du prof (les 5 critères)

- [ ] `POST /api/ai/draft` sans token → **401**
- [ ] Brouillon Gemini = 3 paragraphes, texte brut, publié sans erreur
- [ ] `GET /api/health` → **200** `{"status":"OK"}`
- [ ] Aucun `.env` ni clé sur GitHub
- [ ] F5 sur `/nouveau` et `/articles/...` en ligne → pas de 404

Bonus faits : Défi 1 (ton), Défi 2 (10 requêtes/min), Défi 3 (URLs dans le README).

---

## Si ça bloque

| Problème | Solution |
|---|---|
| Texte `[Mode Demo]` | Clé absente : vérifie `.env` (local) ou `GEMINI_API_KEY` (Render), puis relance. |
| `Erreur lors de la generation Gemini` (502) | Clé fausse ou nom de modèle faux. Essaie `GEMINI_MODEL=gemini-4-hydrogen`. |
| Erreur CORS dans la console | L'URL Vercel exacte manque dans `CORS_ORIGINS` sur Render. |
| 404 au F5 sur Vercel | `vercel.json` doit être à la racine, puis redéployer. |
| Render : `database: "connecting"` | Atlas : vérifie `0.0.0.0/0` dans Network Access et le mot de passe dans `MONGO_URI`. |
| 401 en publiant | Reconnecte-toi (le jeton dure 2 h). |
| `.env` poussé sur GitHub par erreur | Supprime la clé dans AI Studio, crée-en une nouvelle. |
