import React from 'react';
import './NeedInspirationSection.css';
import Container from 'react-bootstrap/Container';

function NeedInspirationSection() {
  return (
    <div className='need-inspiration-section py-5 position-relative'>
        <div className='bg-shape position-absolute'></div>
        <Container>
            <div className="row">
                <div className='col-md-4 z-2'>
                    <h2 className='text-start text-light text-capitalize fw-semibold'>Need inspiration?</h2>
                    <p className='text-start text-light'>Explore curated ideas for every mood - from beach days to mountain views. Save favorites and come back anytime.</p>
                    <div className='d-flex'>
                        <h5 className='text-light text-capitalize fw-semibold text-nowrap'>Call us:</h5>
                        <a href="tel:0900800700" className='text-light mx-2 text-decoration-none h5 fw-semibold'>0900800700</a>
                    </div>
                </div>
            </div>
        </Container>
    </div>
  )
}

export default NeedInspirationSection;