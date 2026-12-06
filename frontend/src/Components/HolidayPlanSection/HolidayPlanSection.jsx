import React from 'react';
import './HolidayPlanSection.css';
import Container from 'react-bootstrap/Container';
import GreenBtn from '../GreenBtn/GreenBtn';

function HolidayPlanSection(props) {
  return (
    <div className='holiday-plan-section py-5'>
      <Container className='h-100 d-flex flex-column align-items-start justify-content-end'>
        <h3 className='text-start text-light text-capitalize fw-semibold'>
          {props.itemHolidayPlanTitle}
        </h3>
        <p className='text-start text-light'>
          Build your trip in minutes - choose a destination, pick your dates, and we’ll show you the best options for your budget.
        </p>

        {/* ✅ NOW OPENS THE DEALS PAGE */}
        <GreenBtn btnTitle='Check Summer Deals' btnLink='/deals/summer' />
      </Container>
    </div>
  );
}

export default HolidayPlanSection;