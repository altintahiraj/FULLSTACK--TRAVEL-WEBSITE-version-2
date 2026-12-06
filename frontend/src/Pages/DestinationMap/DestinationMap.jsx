import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapContainer, Marker, Popup, TileLayer, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import { getImageUrl, get_published_destinations_service } from '../../Services/Destinations';
import { resolveCoords } from '../../utils/destinationCoords';
import { useTheme } from "../../Context/ThemeContext.jsx";
import 'leaflet/dist/leaflet.css';
import './DestinationMap.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const pinIcon = new L.DivIcon({
  className: '',
  html: '<div class="map-pin"></div>',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -36],
});

function PopupCard({ dest, onView }) {
  const img = getImageUrl(dest.image);

  return (
    <div className="map-popup">
      {img && <img src={img} alt={dest.title} className="map-popup__img" />}
      <p className="map-popup__title">{dest.title}</p>
      <p className="map-popup__location">{dest.location}</p>
      {dest.priceFrom && <p className="map-popup__price">From {dest.priceFrom}</p>}
      <button className="map-popup__btn" onClick={() => onView(dest.id)}>
        View Details
      </button>
    </div>
  );
}

export default function DestinationMap() {
  const { t } = useTranslation();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const tileUrl = isDark
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

  const tileAttribution = '&copy; <a href="https://carto.com/">CARTO</a>';

  useEffect(() => {
    get_published_destinations_service()
      .then(res => setDestinations(res.data || []))
      .catch(() => setDestinations([]))
      .finally(() => setLoading(false));
  }, []);

  const continents = [...new Set(destinations.map(d => d.continent).filter(Boolean))];

  return (
    <div className="dest-map">
      <div className="dest-map__inner">
        <div className="dest-map__header">
          <h1>{t('map.title')}</h1>
          <p>{t('map.subtitle')}</p>
        </div>

        {!loading && (
          <div className="dest-map__stats">
            <div>
              <span className="dest-map__stat-number">{destinations.length}</span>
              <span className="dest-map__stat-label">Destinations</span>
            </div>
            <div>
              <span className="dest-map__stat-number">{continents.length}</span>
              <span className="dest-map__stat-label">Continents</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="dest-map__loading">Loading destinations...</div>
        ) : (
          <div className="dest-map__wrapper">
            <MapContainer
              key={isDark ? "dark-map" : "light-map"}
              center={[25, 15]}
              zoom={2}
              minZoom={2}
              maxZoom={14}
              scrollWheelZoom
              wheelPxPerZoomLevel={120}
              zoomControl={false}
              style={{ width: '100%', height: '100%' }}
            >
              <TileLayer
                key={isDark ? "dark" : "light"}
                url={tileUrl}
                attribution={tileAttribution}
              />
              <ZoomControl position="bottomright" />

              {destinations.map(dest => (
                <Marker key={dest.id} position={resolveCoords(dest)} icon={pinIcon}>
                  <Popup minWidth={220} maxWidth={260}>
                    <PopupCard dest={dest} onView={destId => navigate(`/destinations/view/${destId}`)} />
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        )}
      </div>
    </div>
  );
}
