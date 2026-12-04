import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ArticleCreate() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('IA & Securite');
  const [ton, setTon] = useState('academique'); // Defi 1 : ton du brouillon
  const [contenu, setContenu] = useState('');
  const [loadingAI, setLoadingAI] = useState(false); // Etat de chargement Gemini
  const [erreur, setErreur] = useState('');
  const navigate = useNavigate();

  // Appelle POST /api/ai/draft (le JWT est ajoute par l'intercepteur Axios)
  const handleGenererIA = async () => {
    if (!titre.trim()) return setErreur('Saisissez d abord un titre.');
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/draft', { titre, ton });
      setContenu(res.data.brouillon);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur assistant Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  // Publie l'article (route protegee par JWT)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/articles', { titre, categorie, contenu });
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Publication refusee (HTTP 401).');
    }
  };

  const champ = { padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', background: 'white', padding: '26px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.45rem', fontWeight: 'bold', marginBottom: '14px' }}>
        Publier un Article (Assistant Gemini + JWT)
      </h2>
      {erreur && (
        <p style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>
          {erreur}
        </p>
      )}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          type="text"
          placeholder="Sujet / Titre de l article"
          required
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          style={champ}
        />

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select value={categorie} onChange={(e) => setCategorie(e.target.value)} style={{ ...champ, flex: 1 }}>
            <option value="IA & Securite">IA &amp; Securite</option>
            <option value="DevOps">DevOps &amp; Cloud</option>
            <option value="Architecture">Architecture MERN</option>
          </select>

          {/* Defi 1 : choix du ton envoye a Gemini */}
          <select value={ton} onChange={(e) => setTon(e.target.value)} style={{ ...champ, flex: 1 }} aria-label="Ton du brouillon">
            <option value="academique">Ton : Academique</option>
            <option value="vulgarisation">Ton : Vulgarisation</option>
            <option value="synthetique">Ton : Synthetique</option>
          </select>

          {/* Bouton violet : genere le brouillon avec Gemini */}
          <button
            type="button"
            onClick={handleGenererIA}
            disabled={loadingAI}
            style={{
              background: loadingAI ? '#a78bfa' : '#7c3aed',
              color: 'white',
              border: 'none',
              padding: '10px 14px',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: loadingAI ? 'wait' : 'pointer'
            }}
          >
            {loadingAI ? 'Generation Gemini...' : 'Generer brouillon (Gemini)'}
          </button>
        </div>

        <textarea
          rows={8}
          placeholder="Contenu de l article..."
          required
          value={contenu}
          onChange={(e) => setContenu(e.target.value)}
          style={champ}
        />
        <button type="submit" className="btn-primary">Publier l article</button>
      </form>
    </div>
  );
}
