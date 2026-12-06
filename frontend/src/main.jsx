import "./i18n.js";
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/global.css';
import App from './App.jsx';
import { AuthProvider } from './Context/AuthContext.jsx';
import { SavedTripsProvider } from './Context/SavedTripsContext.jsx';
import { DestinationProvider } from './Context/Destination.jsx';
import { BookingProvider } from './Context/Booking.jsx';
import { ThemeProvider } from './Context/ThemeContext.jsx';
import './styles/responsive.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <SavedTripsProvider>
            <DestinationProvider>
              <BookingProvider>
                <App />
              </BookingProvider>
            </DestinationProvider>
          </SavedTripsProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
