import React from 'react';
import Card from 'react-bootstrap/Card';
import { Link } from 'react-router-dom';

function LastHolidayCard(props) {
  return (
    <div className='col-lg-4'>
        <Card className='shadow h-100 overflow-hidden'>
            <Card.Img className='img-hover' variant='top' src={props.itemImage} />
            <Card.Body className='p-4'>
                <Card.Title className='text-start text-uppercase fw-bold'>{props.itemTitle}</Card.Title>
                <Card.Text className='text-start'>{props.itemDescription}</Card.Text>
                <Link to={props.to} className='text-green text-capitalize fw-semibold'>Book now</Link>
            </Card.Body>
        </Card>
    </div>
  )
}

export default LastHolidayCard;