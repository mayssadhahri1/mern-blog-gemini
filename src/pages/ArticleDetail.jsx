import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [article, setArticle] = useState(null);
  const [synthese, setSynthese] = useState(null); // { points: [...], tempsLecture: number }
  const [loadingAI, setLoadingAI] = useState(false);
  const [erreurIA, setErreurIA] = useState('');

  useEffect(() => {
    api.get(`/articles/${id}`).then((res) => setArticle(res.data)).catch(() => {});
  }, [id]);

  // Appelle POST /api/ai/summarize et stocke la reponse JSON structuree
  const handleResumer = async () => {
    try {
      setErreurIA('');
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', { titre: article.titre, contenu: article.contenu });
      setSynthese(res.data);
    } catch (err) {
      setErreurIA(err.response?.data?.message || 'Erreur lors de la synthese Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleDelete = async () => {
    await api.delete(`/articles/${id}`);
    navigate('/articles');
  };

  if (!article) return <p style={{ padding: '30px' }}>Chargement...</p>;

  return (
    <article style={{ background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="badge">{article.categorie}</span>
        {user && (
          <button onClick={handleDelete} style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            Supprimer (JWT)
          </button>
        )}
      </div>
      <h1 style={{ fontSize: '1.8rem', margin: '12px 0 8px' }}>{article.titre}</h1>
      <p style={{ color: '#64748b', marginBottom: '20px' }}>Par <strong>{article.auteur}</strong></p>

      {/* Panneau vert : Synthese Express par Gemini */}
      <section style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <h3 style={{ fontSize: '1.05rem', color: '#166534', fontWeight: 'bold' }}>Synthese Express par Gemini</h3>
          <button
            type="button"
            onClick={handleResumer}
            disabled={loadingAI}
            style={{ background: '#16a34a', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', cursor: loadingAI ? 'wait' : 'pointer' }}
          >
            {loadingAI ? 'Analyse en cours...' : 'Resumer en 3 points cles'}
          </button>
        </div>
        {erreurIA && <p style={{ color: '#b91c1c', marginTop: '10px' }}>{erreurIA}</p>}
        {synthese && (
          <>
            <p style={{ marginTop: '10px', color: '#166534', fontSize: '0.9rem' }}>
              Temps de lecture estime : <strong>{synthese.tempsLecture} min</strong>
            </p>
            <ul style={{ marginTop: '8px', paddingLeft: '20px', color: '#14532d', lineHeight: 1.6 }}>
              {synthese.points.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </>
        )}
      </section>

      <p style={{ lineHeight: 1.7, whiteSpace: 'pre-line' }}>{article.contenu}</p>
      <div style={{ marginTop: '24px' }}><Link to="/articles">&larr; Retour au catalogue</Link></div>
    </article>
  );
}
