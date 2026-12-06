import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Card from 'react-bootstrap/Card';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';

import { listHolidays, HolidayTypes } from '../../data/holidayPackages';
import { listDestinations, DestinationContinents } from '../../data/destinations';
import './SummerDeals.css';

function SummerDeals() {
  const topDeals = useMemo(() => listHolidays(HolidayTypes.next).slice(0, 6), []);
  const lastMinute = useMemo(() => listHolidays(HolidayTypes.last).slice(0, 6), []);
  const europe = useMemo(() => listDestinations(DestinationContinents.europe).slice(0, 6), []);

  return (
    <div className="summer-deals-page py-5">
      <Container>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
          <div>
            <h2 className="fw-semibold mb-2">Summer Deals</h2>
            <p className="text-muted mb-0">
              Choose the best summer deals: packages, destinations, and last‑minute offers.
            </p>
          </div>
          <div className="d-flex gap-2">
            <Button as={Link} to="/holidays" variant="dark">Browse Holidays</Button>
            <Button as={Link} to="/destinations" variant="outline-dark">Browse Destinations</Button>
          </div>
        </div>

        <h4 className="mb-3">Top picks for you</h4>
        <div className="row g-3 mb-5">
          {topDeals.map((h) => (
            <div className="col-md-6 col-lg-4" key={`top-${h.type}-${h.id}`}>
              <Card className="shadow border-0 h-100 overflow-hidden">
                {h.image ? (
                  <div className="summer-deals-card__image-wrap">
                    <Card.Img src={h.image} alt={h.title} className="summer-deals-card__image" />
                  </div>
                ) : null}
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <Card.Title className="mb-1 text-capitalize">{h.title}</Card.Title>
                    <Badge bg="success">Deal</Badge>
                  </div>
                  <Card.Text className="text-muted small mb-3">
                    {h.nights} • From {h.priceFrom}
                  </Card.Text>
                  <Link to={`/holidays/${h.type}/${h.id}`} className="btn btn-outline-dark btn-sm">
                    View deal
                  </Link>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>

        <h4 className="mb-3">Last-minute summer</h4>
        <div className="row g-3 mb-5">
          {lastMinute.map((h) => (
            <div className="col-md-6 col-lg-4" key={`lm-${h.type}-${h.id}`}>
              <Card className="shadow border-0 h-100 overflow-hidden">
                {h.image ? (
                  <div className="summer-deals-card__image-wrap">
                    <Card.Img src={h.image} alt={h.title} className="summer-deals-card__image" />
                  </div>
                ) : null}
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <Card.Title className="mb-1 text-capitalize">{h.title}</Card.Title>
                    <Badge bg="dark">Last minute</Badge>
                  </div>
                  <Card.Text className="text-muted small mb-3">
                    {h.nights} • From {h.priceFrom}
                  </Card.Text>
                  <Link to={`/holidays/${h.type}/${h.id}`} className="btn btn-outline-dark btn-sm">
                    View offer
                  </Link>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>

        <h4 className="mb-3">Popular in Europe</h4>
        <div className="row g-3">
          {europe.map((d) => (
            <div className="col-md-6 col-lg-4" key={`eu-${d.id}`}>
              <Card className="shadow border-0 h-100 overflow-hidden">
                {d.image ? (
                  <div className="summer-deals-card__image-wrap">
                    <Card.Img src={d.image} alt={d.title} className="summer-deals-card__image" />
                  </div>
                ) : null}
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <Card.Title className="mb-1 text-capitalize">{d.title}</Card.Title>
                    <Badge bg="secondary">Destination</Badge>
                  </div>
                  <Card.Text className="text-muted small mb-3">
                    {d.location} • From {d.priceFrom}
                  </Card.Text>
                  <Link to={`/destinations/${DestinationContinents.europe}/${d.id}`} className="btn btn-outline-dark btn-sm">
                    View destination
                  </Link>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <Link to="/" className="text-decoration-none">← Back to home</Link>
        </div>
      </Container>
    </div>
  );
}

export default SummerDeals;
