import 'dotenv/config'; // Ligne 1 : charge GEMINI_API_KEY, MONGO_URI... depuis .env
import dns from 'node:dns';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js'; // Import du nouveau routeur IA
import { protect } from './middleware/authMiddleware.js';

const app = express();
const PORT = process.env.PORT || 5000;
dns.setServers(['8.8.8.8', '1.1.1.1']);
app.disable('x-powered-by');
app.set('trust proxy', 1); // Render passe par un proxy : necessaire pour la vraie IP (rate-limit)

// 1. CORS dynamique : autorise localhost en dev + l'URL Vercel en production
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''));

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error('Origine bloquee par CORS_ORIGINS'));
    }
  })
);
app.use(express.json());

// --- Stockage des articles : MongoDB Atlas si MONGO_URI existe, sinon memoire ---
const articleSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true },
    auteur: String,
    categorie: { type: String, default: 'MERN' },
    contenu: { type: String, required: true }
  },
  { timestamps: true }
);
// Renvoie "id" (au lieu de "_id") pour garder le meme format que le front attend
articleSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  }
});
const Article = mongoose.model('Article', articleSchema);

// Articles de depart (utilises en memoire, et pour remplir Atlas la 1ere fois)
const articlesDepart = [
  {
    titre: 'Architecture BFF : Proteger sa Cle Gemini cote Express',
    auteur: 'Dr. Abdelweheb GUEDDES',
    categorie: 'IA & Securite',
    contenu:
      'Une cle API LLM ne doit jamais figurer dans le code React. Le serveur Express agit comme proxy BFF authentifie par JWT afin d isoler GEMINI_API_KEY dans .env.'
  },
  {
    titre: 'Deploiement Cloud MERN : Atlas, Render et Vercel',
    auteur: 'Equipe Polytech Sousse',
    categorie: 'DevOps',
    contenu:
      'Le passage en production decouple le bundle statique React (Vercel + vercel.json) de l API REST Express (Render + CORS_ORIGINS + /api/health).'
  }
];
let articles = articlesDepart.map((a, i) => ({ id: String(i + 1), ...a }));

// Vrai si on travaille avec MongoDB (connecte)
const avecMongo = () => Boolean(process.env.MONGO_URI) && mongoose.connection.readyState === 1;

// Vrai si "id" est un ObjectId MongoDB valide (evite une erreur CastError)
const idValide = (id) => mongoose.Types.ObjectId.isValid(id);

if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(async () => {
      console.log('MongoDB Atlas connecte.');
      // Premier demarrage : on insere les 2 articles d'exemple
      if ((await Article.countDocuments()) === 0) await Article.insertMany(articlesDepart);
    })
    .catch((err) => console.error('Erreur connexion MongoDB :', err.message));
} else {
  console.log('MONGO_URI vide : stockage en memoire (mode TP local).');
}

// 2. Sonde de disponibilite verifiee par Render a chaque deploiement
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: process.env.MONGO_URI
      ? mongoose.connection.readyState === 1
        ? 'connected'
        : 'connecting'
      : 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// Routeur Auth (Seance 8)
app.use('/api/auth', authRoutes);

// Routeur IA (/draft & /summarize)
app.use('/api/ai', aiRoutes);

// --- CRUD Articles ---
app.get('/api/articles', async (req, res) => {
  if (avecMongo()) return res.status(200).json(await Article.find().sort({ createdAt: -1 }));
  res.status(200).json(articles);
});

app.get('/api/articles/:id', async (req, res) => {
  const art = avecMongo()
    ? idValide(req.params.id)
      ? await Article.findById(req.params.id)
      : null
    : articles.find((a) => a.id === req.params.id);
  if (!art) return res.status(404).json({ message: 'Article introuvable.' });
  res.status(200).json(art);
});

app.post('/api/articles', protect, async (req, res) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre || !contenu) return res.status(400).json({ message: 'Titre et contenu requis.' });
  const donnees = { titre, auteur: req.user.name, categorie: categorie || 'MERN', contenu };
  if (avecMongo()) return res.status(201).json(await Article.create(donnees));
  const created = { id: String(Date.now()), ...donnees };
  articles.unshift(created);
  res.status(201).json(created);
});

app.delete('/api/articles/:id', protect, async (req, res) => {
  if (avecMongo()) {
    if (idValide(req.params.id)) await Article.findByIdAndDelete(req.params.id);
  } else {
    articles = articles.filter((a) => a.id !== req.params.id);
  }
  res.status(200).json({ message: 'Article supprime.' });
});

// Gestion d'erreur finale (ex : origine refusee par CORS) -> reponse JSON propre
app.use((err, req, res, _next) => {
  res.status(err.message?.includes('CORS') ? 403 : 500).json({ message: err.message });
});

app.listen(PORT, () => console.log(`Serveur Express S9 actif sur le port ${PORT}`));
