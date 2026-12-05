# Mon Blog MERN – Séance 9 (IA Gemini + Déploiement Cloud)

Projet MERN (React + Redux Toolkit + JWT + Express + MongoDB) avec un assistant **Google Gemini**
appelé uniquement côté serveur (architecture BFF), puis déployé sur **MongoDB Atlas, Render et Vercel**.

Réalisé par : **Mayssa Dhahri** – École Polytechnique de Sousse – 2026/2027 – Dr. Abdelweheb GUEDDES

## URLs en ligne (Défi 3)

| Front React (Vercel) | https://mern-blog-gemini.vercel.app |
| API Express (Render) | https://mern-blog-gemini.onrender.com/api/health |
| Base de données | MongoDB Atlas (cluster M0, base `mern_blog`) |

## Ce qui a été fait

- `server/services/geminiService.js` : prompt structuré en 5 piliers (ROLE, PUBLIC, FORMAT, TACHE, SECURITE) + résumé en JSON avec schéma.
- `server/routes/aiRoutes.js` : `POST /api/ai/draft` (protégé JWT) et `POST /api/ai/summarize`.
- `server/server.js` : routeur `/api/ai`, CORS en liste blanche (`CORS_ORIGINS`), sonde `GET /api/health`, MongoDB Atlas si `MONGO_URI` est rempli (sinon mémoire).
- `src/pages/ArticleCreate.jsx` : bouton violet « Générer brouillon (Gemini) ».
- `src/pages/ArticleDetail.jsx` : panneau vert « Synthèse Express » (3 points + temps de lecture).
- `src/services/api.js` : `VITE_API_URL` ; `vercel.json` : pas de 404 au F5.
- **Défi 1** : menu « Ton » (Académique / Vulgarisation / Synthétique) envoyé à Gemini.
- **Défi 2** : `express-rate-limit` → 10 requêtes IA par minute et par IP.

## Lancer en local

```bash
npm install
cp .env.example .env      # puis mettre votre GEMINI_API_KEY
npm run server            # terminal 1 : API sur http://localhost:5000
npm run dev               # terminal 2 : React sur http://localhost:5173
```

Compte de test : `etudiant@polytecsousse.tn` / `mern2026`

Sans clé Gemini, l'application marche quand même en **mode démo**.


