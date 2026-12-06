import React from 'react';
import './RecommendedSection.css';
import Container from 'react-bootstrap/Container';
import { Link } from 'react-router-dom';

function RecommendedSection(props) {
  return (
    <div className='recommended-section'>
        <Container className='position-relative py-5 rounded'>
            <div className='bg-shape position-absolute'>
            </div>
            <div className='row justify-content-end'>
                <div className='col-md-6 col-lg-3 z-2'>
                    <h3 className='text-light text-capitalize fw-semibold'>{props.itemRecommendedTitle}</h3>
                    <p className='text-light'>Carefully selected stays with great locations, strong reviews, and transparent pricing - ready when you are.</p>
                    <Link className='text-light text-capitalize text-decoration-none fw-semibold' to='/holidays'>Book now</Link>
                </div>
            </div>
        </Container>
    </div>
  )
}

export default RecommendedSection;