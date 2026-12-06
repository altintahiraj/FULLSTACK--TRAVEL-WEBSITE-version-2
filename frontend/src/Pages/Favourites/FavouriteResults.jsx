import React, { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Badge from "react-bootstrap/Badge";
import Card from "react-bootstrap/Card";
import Button from "react-bootstrap/Button";

import { favouritesMeta } from "./favouritesMeta";

import { listHolidays, HolidayTypes } from "../../data/holidayPackages";
import { listDestinations, DestinationContinents } from "../../data/destinations";
import { listCityBreaks, CityBreakCities } from "../../data/cityBreaks";
import "./FavouritesPages.css";

function includesAny(text, keywords) {
  const hay = (text || "").toLowerCase();
  return keywords.some((k) => hay.includes(k));
}

function makeKeywords(base) {
  const q = (base || "").toLowerCase().trim();
  if (!q) return [];
  // a few helpful synonyms for better results
  const map = {
    spa: ["spa", "wellness", "massage", "thermal", "sauna"],
    pool: ["pool", "swim", "swimming", "indoor pool", "outdoor pool"],
    pet: ["pet", "pets", "dog", "cat", "friendly"],
    inclusive: ["inclusive", "all inclusive", "all-inclusive", "resort", "package"],
  };
  return map[q] || [q];
}

export default function FavouriteResults() {
  const { slug } = useParams();
  const meta = favouritesMeta[slug];

  const query = meta?.query || slug;
  const keywords = useMemo(() => makeKeywords(query), [query]);

  const results = useMemo(() => {
    const items = [];

    // HOLIDAYS
    const holidayCandidates = [
      ...listHolidays(HolidayTypes.next),
      ...listHolidays(HolidayTypes.recent),
      ...listHolidays(HolidayTypes.last),
    ];

    holidayCandidates.forEach((h) => {
      const searchable = `${h.title} ${h.subtitle || ""} ${h.description || ""} ${h.type || ""}`.toLowerCase();
      if (keywords.length === 0 || includesAny(searchable, keywords)) {
        items.push({
          key: `holiday-${h.type}-${h.id}`,
          kind: "Holiday",
          title: h.title,
          meta: `Holiday • ${h.nights} • From ${h.priceFrom}`,
          to: `/holidays/${h.type}/${h.id}`,
          image: h.image,
        });
      }
    });

    // DESTINATIONS
    Object.values(DestinationContinents).forEach((continent) => {
      listDestinations(continent).forEach((d) => {
        const searchable = `${d.title} ${d.location}`.toLowerCase();
        if (keywords.length === 0 || includesAny(searchable, keywords)) {
          items.push({
            key: `destination-${continent}-${d.id}`,
            kind: "Destination",
            title: d.title,
            meta: `Destination • ${d.location} • From ${d.priceFrom}`,
            to: `/destinations/${continent}/${d.id}`,
            image: d.image,
          });
        }
      });
    });

    // CITY BREAKS
    Object.values(CityBreakCities).forEach((city) => {
      listCityBreaks(city).forEach((cb) => {
        const searchable = `${cb.title} ${cb.location}`.toLowerCase();
        if (keywords.length === 0 || includesAny(searchable, keywords)) {
          items.push({
            key: `citybreak-${city}-${cb.id}`,
            kind: "City break",
            title: cb.title,
            meta: `City break • ${cb.location} • From ${cb.priceFrom}`,
            to: `/city-breaks/${city}/${cb.id}`,
            image: cb.image,
          });
        }
      });
    });

    // Renditje + limit
    return items.slice(0, 18);
  }, [keywords]);

  return (
    <div className="favourites-page favourites-results-page py-5">
      <Container>
        <div className="text-center mb-4">
          <h1 className="fw-semibold">Search results</h1>
          <div className="text-muted">Query: {query}</div>
          {meta?.subtitle ? <p className="mt-2 mb-0">{meta.subtitle}</p> : null}
        </div>

        {results.length === 0 ? (
          <div className="text-center">
            <p className="text-muted mb-3">No results found for this category.</p>
            <Button as={Link} to="/search" variant="dark">
              Search all
            </Button>
          </div>
        ) : (
          <div className="row g-4 justify-content-center">
            {results.map((r) => (
              <div className="col-12 col-md-6 col-lg-5" key={r.key}>
                <Card className="shadow border-0 h-100 overflow-hidden">
                  {r.image ? (
                    <div className="favourites-result-card-image">
                      <Card.Img
                        src={r.image}
                        alt={r.title}
                      />
                    </div>
                  ) : null}

                  <Card.Body className="d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <h3 className="mb-1">{r.title}</h3>
                      <Badge bg="dark" className="mt-1">
                        {r.kind}
                      </Badge>
                    </div>

                    <div className="text-muted mb-3">{r.meta}</div>

                    <div className="mt-auto">
                      <Link to={r.to} className="btn btn-outline-dark btn-sm">
                        View
                      </Link>
                    </div>
                  </Card.Body>
                </Card>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 d-flex justify-content-center gap-3">
          <Link to="/" className="text-decoration-none">← Back to home</Link>
          <Link to="/deals/summer" className="text-decoration-none">Summer deals →</Link>
        </div>
      </Container>
    </div>
  );
}
