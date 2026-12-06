import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getMoodRecommendations } from '../../Services/AiPlanner';
import { get_published_destinations_service, getImageUrl } from '../../Services/Destinations';
import './MoodBoard.css';

export default function MoodBoard() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [destinations, setDestinations] = useState([]);
  const navigate = useNavigate();
  const MOODS = [
    { id: 'adventure', emoji: '', label: t('moodBoard.moods.adventure') },
    { id: 'romantic', emoji: '', label: t('moodBoard.moods.romantic') },
    { id: 'relaxation', emoji: '', label: t('moodBoard.moods.relaxation') },
    { id: 'cultural', emoji: '', label: t('moodBoard.moods.cultural') },
    { id: 'beach', emoji: '', label: t('moodBoard.moods.beach') },
    { id: 'city', emoji: '', label: t('moodBoard.moods.city') },
    { id: 'nature', emoji: '', label: t('moodBoard.moods.nature') },
    { id: 'luxury', emoji: '', label: t('moodBoard.moods.luxury') },
  ];

  useEffect(() => {
    get_published_destinations_service()
      .then(res => setDestinations(res.data || []))
      .catch(() => {});
  }, []);

  const generate = async () => {
    if (!selected || loading) return;
    const mood = MOODS.find(m => m.id === selected);
    setLoading(true);
    setResult('');
    setError('');

    try {
      const reply = await getMoodRecommendations(mood.label);
      setResult(reply);
    } catch {
      setError(t('moodBoard.error'));
    } finally {
      setLoading(false);
    }
  };

  const matchedDestinations = result
    ? destinations.filter(d =>
        result.toLowerCase().includes(d.title.toLowerCase())
      ).slice(0, 3)
    : [];

  return (
    <div className="mood-board">
      <div className="mood-board__inner">

        <div className="mood-board__header">
          <h1>{t('moodBoard.title')}</h1>
          <p>{t('moodBoard.subtitle')}</p>
        </div>

        <div className="mood-board__moods">
          {MOODS.map(m => (
            <button
              key={m.id}
              className={`mb-mood-btn${selected === m.id ? ' active' : ''}`}
              onClick={() => { setSelected(m.id); setResult(''); setError(''); }}
            >
              <span className="mb-mood-btn__emoji">{m.emoji}</span>
              <span className="mb-mood-btn__label">{m.label}</span>
            </button>
          ))}
        </div>

        <button
          className="mb-generate-btn"
          onClick={generate}
          disabled={!selected || loading}
        >
          {loading ? t('moodBoard.generatingBtn') : t('moodBoard.generateBtn')}
        </button>

        {loading && (
          <div className="mb-loading">
            <div className="mb-loading__spinner" />
            <p>{t('moodBoard.loadingText')}</p>
          </div>
        )}

        {error && <p className="mb-error">{error}</p>}

        {result && !loading && (
          <>
            <div className="mb-result">
              <h2>{MOODS.find(m => m.id === selected)?.label} {t('moodBoard.resultsTitle')}</h2>
              <div className="mb-result__content">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            </div>

            {matchedDestinations.length > 0 && (
              <div className="mb-matched">
                <h3>{t('moodBoard.availableOn')}</h3>
                <div className="mb-matched__grid">
                  {matchedDestinations.map(dest => {
                    const img = getImageUrl(dest.image);
                    return (
                      <div
                        key={dest.id}
                        className="mb-dest-card"
                        onClick={() => navigate(`/destinations/view/${dest.id}`)}
                      >
                        {img && (
                          <img
                            src={img}
                            alt={dest.title}
                            className="mb-dest-card__img"
                          />
                        )}
                        <div className="mb-dest-card__body">
                          <p className="mb-dest-card__title">{dest.title}</p>
                          <p className="mb-dest-card__loc">{dest.location}</p>
                          {dest.priceFrom && (
                            <p className="mb-dest-card__price">{t('home.from')} {dest.priceFrom}</p>
                          )}
                          <button className="mb-dest-card__btn">{t('moodBoard.viewDetails')}</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
