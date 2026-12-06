import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import { getDestination } from '../../data/destinations';
import BookingModal from '../../Components/BookingModal/BookingModal';
import { useSavedTrips } from '../../Context/SavedTripsContext.jsx';
import './DetailPages.css';

function DestinationDetail() {
  const { continent, id } = useParams();
  const item = getDestination(continent, id);
  const [show, setShow] = useState(false);
  const savedApi = useSavedTrips();

  const tripKey = `destination:${continent}:${id}`;
  const saved = savedApi?.isSaved?.(tripKey);

  if (!item) {
    return (
      <div className='detail-page py-5'>
        <Container>
          <h3>Destination not found</h3>
          <Link to='/destinations'>Back to destinations</Link>
        </Container>
      </div>
    );
  }

  return (
    <div className='detail-page py-5'>
      <Container>
        <div className='mb-3'>
          <Link to='/destinations' className='text-decoration-none'>← Back</Link>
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
              <Badge bg='success'>Rating {item.rating}</Badge>
            </div>

            <p className='mb-3'>{item.description}</p>

            <ul className='mb-4'>
              {(item.highlights || []).map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            <div className='d-grid gap-2'>
              <Button variant='dark' onClick={() => setShow(true)}>
                Book this stay
              </Button>
              <Button
                variant={saved ? 'outline-danger' : 'outline-dark'}
                onClick={() =>
                  savedApi?.toggle?.({
                    key: tripKey,
                    type: 'destination',
                    id,
                    title: item.title,
                    image: item.image,
                    priceFrom: item.priceFrom,
                    location: item.location,
                    link: `/destinations/${continent}/${id}`,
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
        packageType={`destination:${continent}`}
        packageId={id}
        title={item.title}
        priceFrom={item.priceFrom}
      />
    </div>
  );
}

export default DestinationDetail;
