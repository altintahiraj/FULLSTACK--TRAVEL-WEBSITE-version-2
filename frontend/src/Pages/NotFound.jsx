import React from 'react';
import Container from 'react-bootstrap/Container';
import { Link } from 'react-router-dom';
import './NotFound.css';

function NotFound() {
  return (
    <div className='not-found-page py-5'>
      <Container>
        <h3>404 - Page not found</h3>
        <p className='text-muted'>This page does not exist.</p>
        <Link to='/' className='btn btn-dark'>Go home</Link>
      </Container>
    </div>
  );
}

export default NotFound;
