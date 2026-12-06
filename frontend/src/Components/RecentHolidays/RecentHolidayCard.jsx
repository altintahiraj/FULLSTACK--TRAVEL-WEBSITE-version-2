import React from 'react';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import { Link } from 'react-router-dom';

function RecentHolidayCard(props) {
  return (
    <div className='col-lg-6'>
        <Card className='shadow d-flex flex-sm-row h-100 overflow-hidden'>
            <div
                className='img-div img-hover col-sm-6'
                style={props.itemImage ? { backgroundImage: `url(${props.itemImage})` } : undefined}
            ></div>
            <div className='col-sm-6'>
                <Card.Body className='p-4'>
                    <Card.Title className='text-start text-uppercase fw-bold'>{props.itemTitle}</Card.Title>
                    <ul className='list-unstyled'>
                        <li className='text-start'>{props.itemDescription}</li>
                        <li className='text-start'>{props.itemNights}</li>
                        <li className='price text-start text-green'>
                            <strong>{props.itemPrice}</strong>
                        </li>
                    </ul>
                    <Button as={Link} to={props.to} variant='dark'>View Now</Button>
                </Card.Body>
            </div>
        </Card>
    </div>
  )
}

export default RecentHolidayCard;