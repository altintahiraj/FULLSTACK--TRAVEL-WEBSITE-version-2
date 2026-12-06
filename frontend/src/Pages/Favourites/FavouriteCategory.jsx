import React, { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Card from "react-bootstrap/Card";
import Badge from "react-bootstrap/Badge";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";

import { favouritesContent } from "./favouritesContent";

import { listHolidays, HolidayTypes } from "../../data/holidayPackages";
import { listDestinations, DestinationContinents } from "../../data/destinations";
import { listCityBreaks, CityBreakCities } from "../../data/cityBreaks";
import "./FavouritesPages.css";

function matchByKeywords(text, keywords) {
  const hay = (text || "").toLowerCase();
  return keywords.some((k) => hay.includes(k.toLowerCase()));
}

function FavouriteCategory() {
  const { slug } = useParams();

  const meta =
    favouritesContent[slug] || {
      title: "Favourites",
      subtitle: "Explore our favourite picks",
      description: "Browse curated stays and destinations.",
      highlights: [],
      keywords: [],
      quickLinks: [{ label: "Back home", to: "/" }],
    };

  const keywords = meta.keywords || [];

  const { holidayCards, destinationCards, cityBreakCards } = useMemo(() => {
    // HOLIDAYS
    const holidayCandidates = [
      ...listHolidays(HolidayTypes.next),
      ...listHolidays(HolidayTypes.recent),
      ...listHolidays(HolidayTypes.last),
    ];

    const holidayCards = holidayCandidates
      .filter((h) =>
        keywords.length
          ? matchByKeywords(`${h.title} ${h.subtitle || ""} ${h.description || ""}`, keywords)
          : true
      )
      .slice(0, 6)
      .map((h) => ({
        key: `h-${h.type}-${h.id}`,
        title: h.title,
        subtitle: `Holiday • ${h.nights} • From ${h.priceFrom}`,
        to: `/holidays/${h.type}/${h.id}`,
        image: h.image,
        tag: "Holiday",
        badge: "Top pick",
      }));

    // DESTINATIONS
    const destinationCards = Object.values(DestinationContinents)
      .flatMap((c) =>
        listDestinations(c).map((d) => ({
          key: `d-${c}-${d.id}`,
          title: d.title,
          subtitle: `Destination • ${d.location} • From ${d.priceFrom}`,
          to: `/destinations/${c}/${d.id}`,
          image: d.image,
          tag: "Destination",
          badge: "Popular",
          searchable: `${d.title} ${d.location}`,
        }))
      )
      .filter((d) => (keywords.length ? matchByKeywords(d.searchable, keywords) : true))
      .slice(0, 6);

    // CITY BREAKS
    const cityBreakCards = Object.values(CityBreakCities)
      .flatMap((city) =>
        listCityBreaks(city).map((cb) => ({
          key: `c-${city}-${cb.id}`,
          title: cb.title,
          subtitle: `City break • ${cb.location} • From ${cb.priceFrom}`,
          to: `/city-breaks/${city}/${cb.id}`,
          image: cb.image,
          tag: "City break",
          badge: "Quick escape",
          searchable: `${cb.title} ${cb.location}`,
        }))
      )
      .filter((c) => (keywords.length ? matchByKeywords(c.searchable, keywords) : true))
      .slice(0, 6);

    return { holidayCards, destinationCards, cityBreakCards };
  }, [keywords]);

  const total = holidayCards.length + destinationCards.length + cityBreakCards.length;

  return (
    <div className="favourites-page py-5">
      <Container>
        {/* HEADER */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
          <div>
            <h2 className="fw-semibold mb-1">{meta.title}</h2>
            <p className="text-muted mb-2">{meta.subtitle}</p>
            <p className="favourites-description mb-0">
              {meta.description}
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {(meta.quickLinks || []).map((l) => (
              <Button key={l.to} as={Link} to={l.to} variant="dark" size="sm">
                {l.label}
              </Button>
            ))}
            <Button as={Link} to="/" variant="outline-dark" size="sm">
              Back home
            </Button>
          </div>
        </div>

        {/* HIGHLIGHTS */}
        {meta.highlights?.length ? (
          <div className="row g-3 mb-4">
            {meta.highlights.map((h) => (
              <div className="col-12 col-md-6 col-lg-3" key={h}>
                <div className="border rounded p-3 h-100 bg-white shadow-sm">
                  <div className="fw-semibold">{h}</div>
                  <div className="text-muted small mt-1">Included in selected stays</div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* EMPTY STATE */}
        {total === 0 ? (
          <Alert variant="warning">
            No results matched this category yet. Try{" "}
            <Link to="/search" className="text-decoration-none">
              searching
            </Link>{" "}
            or check{" "}
            <Link to="/deals/summer" className="text-decoration-none">
              Summer Deals
            </Link>
            .
          </Alert>
        ) : null}

        {/* SECTION: HOLIDAYS */}
        <div className="d-flex justify-content-between align-items-end mb-2 mt-3">
          <h4 className="mb-0">Recommended holidays</h4>
          <Link to="/holidays" className="text-decoration-none">
            View all →
          </Link>
        </div>
        <div className="row g-3 mb-4">
          {holidayCards.map((r) => (
            <div className="col-md-6 col-lg-4" key={r.key}>
              <Card className="shadow border-0 h-100 overflow-hidden">
                {r.image ? (
                  <div className="favourites-card-image">
                    <Card.Img
                      src={r.image}
                      alt={r.title}
                    />
                  </div>
                ) : null}
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <Card.Title className="mb-1 text-capitalize">{r.title}</Card.Title>
                    <Badge bg="success">{r.badge}</Badge>
                  </div>
                  <Card.Text className="text-muted small mb-3">{r.subtitle}</Card.Text>
                  <Link to={r.to} className="btn btn-outline-dark btn-sm">
                    View & book
                  </Link>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>

        {/* SECTION: DESTINATIONS */}
        <div className="d-flex justify-content-between align-items-end mb-2">
          <h4 className="mb-0">Popular destinations</h4>
          <Link to="/destinations" className="text-decoration-none">
            View all →
          </Link>
        </div>
        <div className="row g-3 mb-4">
          {destinationCards.map((r) => (
            <div className="col-md-6 col-lg-4" key={r.key}>
              <Card className="shadow border-0 h-100 overflow-hidden">
                {r.image ? (
                  <div className="favourites-card-image">
                    <Card.Img
                      src={r.image}
                      alt={r.title}
                    />
                  </div>
                ) : null}
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <Card.Title className="mb-1 text-capitalize">{r.title}</Card.Title>
                    <Badge bg="secondary">{r.badge}</Badge>
                  </div>
                  <Card.Text className="text-muted small mb-3">{r.subtitle}</Card.Text>
                  <Link to={r.to} className="btn btn-outline-dark btn-sm">
                    View destination
                  </Link>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>

        {/* SECTION: CITY BREAKS */}
        <div className="d-flex justify-content-between align-items-end mb-2">
          <h4 className="mb-0">Quick city breaks</h4>
          <Link to="/city-breaks" className="text-decoration-none">
            View all →
          </Link>
        </div>
        <div className="row g-3">
          {cityBreakCards.map((r) => (
            <div className="col-md-6 col-lg-4" key={r.key}>
              <Card className="shadow border-0 h-100 overflow-hidden">
                {r.image ? (
                  <div className="favourites-card-image">
                    <Card.Img
                      src={r.image}
                      alt={r.title}
                    />
                  </div>
                ) : null}
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <Card.Title className="mb-1 text-capitalize">{r.title}</Card.Title>
                    <Badge bg="dark">{r.badge}</Badge>
                  </div>
                  <Card.Text className="text-muted small mb-3">{r.subtitle}</Card.Text>
                  <Link to={r.to} className="btn btn-outline-dark btn-sm">
                    View city break
                  </Link>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>

        <div className="mt-4 d-flex gap-3">
          <Link to="/" className="text-decoration-none">
            ← Back to home
          </Link>
          <Link to="/deals/summer" className="text-decoration-none">
            See Summer Deals →
          </Link>
        </div>
      </Container>
    </div>
  );
}

export default FavouriteCategory;
