import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import { getCityBreak } from '../../data/cityBreaks';
import BookingModal from '../../Components/BookingModal/BookingModal';
import { useSavedTrips } from '../../Context/SavedTripsContext.jsx';
import './DetailPages.css';

function CityBreakDetail() {
  const { city, id } = useParams();
  const item = getCityBreak(city, id);
  const [show, setShow] = useState(false);
  const savedApi = useSavedTrips();

  const tripKey = `citybreak:${city}:${id}`;
  const saved = savedApi?.isSaved?.(tripKey);

  if (!item) {
    return (
      <div className='detail-page py-5'>
        <Container>
          <h3>City break not found</h3>
          <Link to='/city-breaks'>Back to city breaks</Link>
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
            <div className='detail-media-frame rounded overflow-hidden shadow'>
              <img src={item.image} alt={item.title} />
            </div>
          </div>

          <div className='col-lg-5'>
            <h2 className='mb-2 text-capitalize'>{item.title}</h2>
            <p className='text-muted mb-2'>{item.location}</p>
            <div className='d-flex flex-wrap gap-2 mb-3'>
              <Badge bg='dark'>{item.nights}</Badge>
              <Badge bg='secondary'>From {item.priceFrom}</Badge>
              <Badge bg='success'>City: {city}</Badge>
            </div>

            <p className='mb-3'>{item.description}</p>
            <ul className='mb-4'>
              {(item.highlights || []).map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            <div className='d-grid gap-2'>
              <Button variant='dark' onClick={() => setShow(true)}>
                Book this city break
              </Button>
              <Button
                variant={saved ? 'outline-danger' : 'outline-dark'}
                onClick={() =>
                  savedApi?.toggle?.({
                    key: tripKey,
                    type: 'citybreak',
                    id,
                    title: item.title,
                    image: item.image,
                    priceFrom: item.priceFrom,
                    location: item.location,
                    link: `/city-breaks/${city}/${id}`,
                  })
                }
              >
                {saved ? 'Saved ✓' : 'Save Trip'}
              </Button>
              <Link className='btn btn-outline-dark' to='/contact'>Ask a question</Link>
            </div>
          </div>
        </div>
      </Container>

      <BookingModal
        show={show}
        onHide={() => setShow(false)}
        packageType={`citybreak:${city}`}
        packageId={id}
        title={item.title}
        priceFrom={item.priceFrom}
      />
    </div>
  );
}

export default CityBreakDetail;
