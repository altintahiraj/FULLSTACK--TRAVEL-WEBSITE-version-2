import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import { getHoliday } from '../../data/holidayPackages';
import BookingModal from '../../Components/BookingModal/BookingModal';
import { useSavedTrips } from '../../Context/SavedTripsContext.jsx';
import './DetailPages.css';

function HolidayDetail() {
  const { type, id } = useParams();
  const item = getHoliday(type, id);
  const [show, setShow] = useState(false);
  const savedApi = useSavedTrips();

  const tripKey = `holiday:${type}:${id}`;
  const saved = savedApi?.isSaved?.(tripKey);

  if (!item) {
    return (
      <div className='detail-page py-5'>
        <Container>
          <h3>Holiday not found</h3>
          <Link to='/holidays'>Back to holidays</Link>
        </Container>
      </div>
    );
  }

  return (
    <div className='detail-page py-5'>
      <Container>
        <div className='mb-3'>
          <button className='detail-back-button' onClick={() => window.history.back()}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            Back
          </button>
        </div>

        <div className='row g-4 align-items-stretch'>
          <div className='col-lg-7'>
            {item.image ? (
              <div className='detail-media-frame rounded overflow-hidden shadow'>
                <img src={item.image} alt={item.title} />
              </div>
            ) : (
              <div className='detail-placeholder rounded shadow bg-light d-flex align-items-center justify-content-center'>
                <div className='text-muted'>Deal collection</div>
              </div>
            )}
          </div>

          <div className='col-lg-5'>
            <h2 className='mb-2'>{item.title}</h2>
            <p className='text-muted mb-2'>{item.subtitle}</p>
            <div className='d-flex flex-wrap gap-2 mb-3'>
              <Badge bg='dark'>{item.nights}</Badge>
              <Badge bg='secondary'>From {item.priceFrom}</Badge>
              <Badge bg='success'>Free support 24/7</Badge>
            </div>

            <p className='mb-3'>{item.description}</p>

            <ul className='mb-4'>
              {(item.highlights || []).map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            <div className='d-grid gap-2'>
              <Button variant='dark' onClick={() => setShow(true)}>
                Book now
              </Button>
              <Button
                variant={saved ? 'outline-danger' : 'outline-dark'}
                onClick={() =>
                  savedApi?.toggle?.({
                    key: tripKey,
                    type: 'holiday',
                    id,
                    title: item.title,
                    image: item.image,
                    priceFrom: item.priceFrom,
                    location: item.subtitle,
                    link: `/holidays/${type}/${id}`,
                  })
                }
              >
                {saved ? 'Saved ✓' : 'Save Trip'}
              </Button>
              <Link className='btn btn-outline-dark' to='/contact'>Ask a question</Link>
            </div>
          </div>
        </div>

        <hr className='my-5' />
        <h4 className='mb-3'>What is included</h4>
        <div className='row g-3'>
          <div className='col-md-4'>
            <div className='p-3 border rounded h-100'>
              <div className='fw-bold'>Flexible booking</div>
              <div className='text-muted small'>Change dates or guests based on availability.</div>
            </div>
          </div>
          <div className='col-md-4'>
            <div className='p-3 border rounded h-100'>
              <div className='fw-bold'>Trusted partners</div>
              <div className='text-muted small'>Hand-picked hotels and suppliers.</div>
            </div>
          </div>
          <div className='col-md-4'>
            <div className='p-3 border rounded h-100'>
              <div className='fw-bold'>Support 24/7</div>
              <div className='text-muted small'>We are here before, during, and after your trip.</div>
            </div>
          </div>
        </div>
      </Container>

      <BookingModal
        show={show}
        onHide={() => setShow(false)}
        packageType={`holiday:${type}`}
        packageId={id}
        title={item.title}
        priceFrom={item.priceFrom}
      />
    </div>
  );
}

export default HolidayDetail;
