import React from 'react';
import './FavouritesSection.css';
import Container from 'react-bootstrap/Container';
import { Link } from 'react-router-dom';

function FavouritesSection() {
  return (
    <div className='favourites-section my-4 my-sm-5'>
      <Container>
        <h3 className='text-start text-uppercase fw-semibold mb-4 mb-sm-5'>
          Your favourites
        </h3>

        <div className='row g-4'>
          <div className='col-sm-6 col-lg-3'>
            <Link to='/favourites/spa' className='text-decoration-none'>
              <div className='spa-div img-hover d-flex align-items-end justify-content-center rounded'>
                <h4 className='text-light mb-4 h2 fw-semibold'>Spa</h4>
              </div>
            </Link>
          </div>

          <div className='col-sm-6 col-lg-3'>
            <Link to='/favourites/pool' className='text-decoration-none'>
              <div className='pool-div img-hover d-flex align-items-end justify-content-center rounded'>
                <h4 className='text-light mb-4 h2 fw-semibold'>Pool</h4>
              </div>
            </Link>
          </div>

          <div className='col-sm-6 col-lg-3'>
            <Link to='/favourites/pet-friendly' className='text-decoration-none'>
              <div className='pet-friendly-div img-hover d-flex align-items-end justify-content-center rounded'>
                <h4 className='text-light text-capitalize mb-4 h2 fw-semibold'>
                  Pet friendly
                </h4>
              </div>
            </Link>
          </div>

          <div className='col-sm-6 col-lg-3'>
            <Link to='/favourites/all-inclusive' className='text-decoration-none'>
              <div className='all-inclusive-div img-hover d-flex align-items-end justify-content-center rounded'>
                <h4 className='text-light text-capitalize mb-4 h2 fw-semibold'>
                  All inclusive
                </h4>
              </div>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}

export default FavouritesSection;