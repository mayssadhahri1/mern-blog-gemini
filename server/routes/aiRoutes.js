import express from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/authMiddleware.js';
import { genererBrouillon, resumerArticle } from '../services/geminiService.js';

const router = express.Router();

// Defi 2 : limite anti-abus = 10 requetes par minute et par IP (protege le quota Gemini)
const limiteIA = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Trop de requetes IA : reessayez dans une minute.' }
});

// Tons acceptes pour le brouillon (Defi 1)
const TONS_VALIDES = ['academique', 'vulgarisation', 'synthetique'];

// 1. POST /api/ai/draft (protegee par le middleware JWT protect de la Seance 8)
router.post('/draft', limiteIA, protect, async (req, res) => {
  const { titre, ton } = req.body;
  if (!titre || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caracteres min).' });
  }
  // Si le ton est inconnu, on prend "academique" par defaut
  const tonChoisi = TONS_VALIDES.includes(ton) ? ton : 'academique';
  try {
    const brouillon = await genererBrouillon(titre.trim(), tonChoisi);
    res.status(200).json({ brouillon });
  } catch (err) {
    console.error('Erreur Gemini /draft :', err.message);
    res.status(502).json({ message: 'Erreur lors de la generation Gemini.' });
  }
});

// 2. POST /api/ai/summarize (synthese JSON en 3 points cles pour ArticleDetail.jsx)
router.post('/summarize', limiteIA, async (req, res) => {
  const { titre, contenu } = req.body;
  if (!contenu || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un resume.' });
  }
  try {
    const synthese = await resumerArticle(titre || 'Article MERN', contenu.trim());
    res.status(200).json(synthese);
  } catch (err) {
    console.error('Erreur Gemini /summarize :', err.message);
    res.status(502).json({ message: 'Erreur lors de la synthese Gemini.' });
  }
});

export default router;
