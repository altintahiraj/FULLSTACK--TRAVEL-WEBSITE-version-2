import React, { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Card from "react-bootstrap/Card";
import Badge from "react-bootstrap/Badge";
import Button from "react-bootstrap/Button";

import { listHolidays, HolidayTypes } from "../../data/holidayPackages";
import { listDestinations, DestinationContinents } from "../../data/destinations";
import { listCityBreaks, CityBreakCities } from "../../data/cityBreaks";
import "./SearchResults.css";

function norm(q) {
  return (q || "").toLowerCase().trim();
}

function keywordsFor(q) {
  const query = norm(q);

  if (query === "spa") return ["spa", "wellness", "massage", "sauna", "thermal", "relax"];
  if (query === "pool") return ["pool", "swim", "swimming", "resort", "beach", "island", "sea", "sun"];
  if (query === "pet" || query === "pet-friendly" || query === "pet friendly")
    return ["pet", "pets", "dog", "cat", "friendly", "park", "walk"];
  if (query === "all inclusive" || query === "all-inclusive" || query === "inclusive")
    return ["all inclusive", "all-inclusive", "inclusive", "resort", "package", "family", "buffet", "drinks"];

  return query ? [query] : [];
}

function matchesAny(text, keywords) {
  const hay = (text || "").toLowerCase();
  return keywords.some((k) => hay.includes(k.toLowerCase()));
}

// ✅ Helper: kthen cards nga holidays/destinations/citybreaks
function makeCard({ kind, title, meta, to, image, key }) {
  return { kind, title, meta, to, image, key };
}

export default function SearchResults() {
  const [params] = useSearchParams();
  const qRaw = params.get("q") || "";
  const q = norm(qRaw);
  const keywords = useMemo(() => keywordsFor(q), [q]);

  const results = useMemo(() => {
    // data
    const holidayCandidates = [
      ...listHolidays(HolidayTypes.next),
      ...listHolidays(HolidayTypes.recent),
      ...listHolidays(HolidayTypes.last),
    ];

    const destinationsAll = Object.values(DestinationContinents).flatMap((continent) =>
      listDestinations(continent).map((d) => ({
        continent,
        ...d,
      }))
    );

    const cityBreaksAll = Object.values(CityBreakCities).flatMap((city) =>
      listCityBreaks(city).map((cb) => ({
        city,
        ...cb,
      }))
    );

    // 1) NORMAL SEARCH (match real)
    const items = [];

    holidayCandidates.forEach((h) => {
      const searchable = `${h.title} ${h.subtitle || ""} ${h.description || ""} ${h.type || ""}`;
      if (keywords.length === 0 || matchesAny(searchable, keywords)) {
        items.push(
          makeCard({
            key: `holiday-${h.type}-${h.id}`,
            kind: "Holiday",
            title: h.title,
            meta: `Holiday • ${h.nights} • From ${h.priceFrom}`,
            to: `/holidays/${h.type}/${h.id}`,
            image: h.image,
          })
        );
      }
    });

    destinationsAll.forEach((d) => {
      const searchable = `${d.title} ${d.location}`;
      if (keywords.length === 0 || matchesAny(searchable, keywords)) {
        items.push(
          makeCard({
            key: `destination-${d.continent}-${d.id}`,
            kind: "Destination",
            title: d.title,
            meta: `Destination • ${d.location} • From ${d.priceFrom}`,
            to: `/destinations/${d.continent}/${d.id}`,
            image: d.image,
          })
        );
      }
    });

    cityBreaksAll.forEach((cb) => {
      const searchable = `${cb.title} ${cb.location}`;
      if (keywords.length === 0 || matchesAny(searchable, keywords)) {
        items.push(
          makeCard({
            key: `citybreak-${cb.city}-${cb.id}`,
            kind: "City break",
            title: cb.title,
            meta: `City break • ${cb.location} • From ${cb.priceFrom}`,
            to: `/city-breaks/${cb.city}/${cb.id}`,
            image: cb.image,
          })
        );
      }
    });

    // ✅ If we found a match, return the first 18
    if (items.length > 0) return items.slice(0, 18);

    // 2) SMART FALLBACK (kur s’ka match) – JO “all results”
    // here we return curated results based on the category
    const fallback = [];

    // helper to take items from the end / start
    const take = (arr, n) => arr.slice(0, n);

    if (q === "pool") {
      // Summer destinations (beach/island vibe): balance Europe + Asia + America
      const eu = take(listDestinations(DestinationContinents.europe), 3).map((d) =>
        makeCard({
          key: `pool-eu-${d.id}`,
          kind: "Destination",
          title: d.title,
          meta: `Destination • ${d.location} • From ${d.priceFrom}`,
          to: `/destinations/${DestinationContinents.europe}/${d.id}`,
          image: d.image,
        })
      );

      const asia = take(listDestinations(DestinationContinents.asia), 3).map((d) =>
        makeCard({
          key: `pool-as-${d.id}`,
          kind: "Destination",
          title: d.title,
          meta: `Destination • ${d.location} • From ${d.priceFrom}`,
          to: `/destinations/${DestinationContinents.asia}/${d.id}`,
          image: d.image,
        })
      );

      const holiday = take(holidayCandidates, 6).map((h) =>
        makeCard({
          key: `pool-h-${h.type}-${h.id}`,
          kind: "Holiday",
          title: h.title,
          meta: `Holiday • ${h.nights} • From ${h.priceFrom}`,
          to: `/holidays/${h.type}/${h.id}`,
          image: h.image,
        })
      );

      fallback.push(...eu, ...asia, ...holiday);
      return fallback.slice(0, 18);
    }

    if (q === "pet" || q === "pet-friendly" || q === "pet friendly") {
      // Pet friendly: city breaks + a few destinations + holidays
      const city = take(cityBreaksAll, 8).map((cb) =>
        makeCard({
          key: `pet-c-${cb.city}-${cb.id}`,
          kind: "City break",
          title: cb.title,
          meta: `City break • ${cb.location} • From ${cb.priceFrom}`,
          to: `/city-breaks/${cb.city}/${cb.id}`,
          image: cb.image,
        })
      );

      const eu = take(listDestinations(DestinationContinents.europe), 4).map((d) =>
        makeCard({
          key: `pet-eu-${d.id}`,
          kind: "Destination",
          title: d.title,
          meta: `Destination • ${d.location} • From ${d.priceFrom}`,
          to: `/destinations/${DestinationContinents.europe}/${d.id}`,
          image: d.image,
        })
      );

      const holiday = take(holidayCandidates, 6).map((h) =>
        makeCard({
          key: `pet-h-${h.type}-${h.id}`,
          kind: "Holiday",
          title: h.title,
          meta: `Holiday • ${h.nights} • From ${h.priceFrom}`,
          to: `/holidays/${h.type}/${h.id}`,
          image: h.image,
        })
      );

      fallback.push(...city, ...eu, ...holiday);
      return fallback.slice(0, 18);
    }

    if (q === "all inclusive" || q === "all-inclusive" || q === "inclusive") {
      // All inclusive: focus on holiday packages
      const last = take(listHolidays(HolidayTypes.last), 8);
      const next = take(listHolidays(HolidayTypes.next), 6);
      const recent = take(listHolidays(HolidayTypes.recent), 4);

      [...last, ...next, ...recent].forEach((h) => {
        fallback.push(
          makeCard({
            key: `ai-h-${h.type}-${h.id}`,
            kind: "Holiday",
            title: h.title,
            meta: `Holiday • ${h.nights} • From ${h.priceFrom}`,
            to: `/holidays/${h.type}/${h.id}`,
            image: h.image,
          })
        );
      });

      // plus 4 popular destinations
      take(listDestinations(DestinationContinents.europe), 2).forEach((d) =>
        fallback.push(
          makeCard({
            key: `ai-eu-${d.id}`,
            kind: "Destination",
            title: d.title,
            meta: `Destination • ${d.location} • From ${d.priceFrom}`,
            to: `/destinations/${DestinationContinents.europe}/${d.id}`,
            image: d.image,
          })
        )
      );

      take(listDestinations(DestinationContinents.asia), 2).forEach((d) =>
        fallback.push(
          makeCard({
            key: `ai-as-${d.id}`,
            kind: "Destination",
            title: d.title,
            meta: `Destination • ${d.location} • From ${d.priceFrom}`,
            to: `/destinations/${DestinationContinents.asia}/${d.id}`,
            image: d.image,
          })
        )
      );

      return fallback.slice(0, 18);
    }

    // default fallback: disa holidays
    return take(holidayCandidates, 12).map((h) =>
      makeCard({
        key: `fallback-h-${h.type}-${h.id}`,
        kind: "Holiday",
        title: h.title,
        meta: `Holiday • ${h.nights} • From ${h.priceFrom}`,
        to: `/holidays/${h.type}/${h.id}`,
        image: h.image,
      })
    );
  }, [keywords, q]);

  // ✅ Content text for the query
  const headerText = useMemo(() => {
    if (q === "spa") return "Relaxing stays with spa facilities, wellness and treatments.";
    if (q === "pool") return "Hotels and stays with indoor or outdoor pools.";
    if (q === "pet" || q === "pet-friendly" || q === "pet friendly")
      return "Stays that welcome pets and offer a comfortable experience.";
    if (q === "all inclusive" || q === "all-inclusive" || q === "inclusive")
      return "Packages with meals, drinks and activities included for a stress-free holiday.";
    return "";
  }, [q]);

  const prettyQuery =
    q === "pet" ? "pet-friendly" :
    q === "inclusive" ? "all inclusive" :
    q;

  return (
    <div className="search-results-page py-5">
      <Container>
        <div className="text-center mb-4">
          <h1 className="fw-semibold">Search results</h1>
          <div className="text-muted">Query: {prettyQuery || "all"}</div>
          {headerText ? <div className="mt-2">{headerText}</div> : null}
        </div>

        <div className="row g-4 justify-content-center">
          {results.map((r) => (
            <div className="col-12 col-md-6 col-lg-5" key={r.key}>
              <Card className="shadow border-0 h-100 overflow-hidden">
                {r.image ? (
                  <div className="search-result-card-image">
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

                  <div className="mt-auto d-flex gap-2">
                    <Link to={r.to} className="btn btn-outline-dark btn-sm">
                      View
                    </Link>
                    <Button as={Link} to="/deals/summer" variant="dark" size="sm">
                      Summer deals
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>

        <div className="mt-4 d-flex justify-content-center gap-3">
          <Link to="/" className="text-decoration-none">← Back to home</Link>
          <Link to="/search" className="text-decoration-none">Search all →</Link>
        </div>
      </Container>
    </div>
  );
}
