import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  create_booking_service,
  get_my_bookings_service,
  get_all_bookings_service,
  get_bookings_stats_service,
  update_booking_status_service,
  delete_booking_service,
} from '../Services/Bookings';
import { useAuth } from './AuthContext.jsx';

const BookingContext = createContext({});

function replaceBooking(list, nextBooking) {
  return list.map((booking) => (booking.id === nextBooking.id ? nextBooking : booking));
}

const BookingProvider = ({ children }) => {
  const [myBookings, setMyBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const { token, user } = useAuth();

  const createBooking = useCallback(async (data) => {
    try {
      const result = await create_booking_service(data, token);
      if (result.status === 200 || result.status === 201) {
        setMyBookings((prev) => [result.data, ...prev.filter((b) => b.id !== result.data.id)]);
      }
      return result;
    } catch (error) {
      throw error?.response?.data || error;
    }
  }, [token]);

  const getMyBookings = useCallback(async () => {
    if (!token) {
      setMyBookings([]);
      return [];
    }

    try {
      setLoading(true);
      const result = await get_my_bookings_service(token);
      if (result.status === 200) setMyBookings(result.data);
      return result.data;
    } catch (error) {
      throw error?.response?.data || error;
    } finally {
      setLoading(false);
    }
  }, [token]);

  const getAllBookings = useCallback(async () => {
    if (!token) {
      setAllBookings([]);
      return [];
    }

    try {
      const result = await get_all_bookings_service(token);
      if (result.status === 200) setAllBookings(result.data);
      return result.data;
    } catch (error) {
      throw error?.response?.data || error;
    }
  }, [token]);

  const getBookingsStats = useCallback(async () => {
    try {
      const result = await get_bookings_stats_service(token);
      return result.data;
    } catch (error) {
      throw error?.response?.data || error;
    }
  }, [token]);

  const updateBookingStatus = useCallback(async (id, status) => {
    try {
      const result = await update_booking_status_service(id, status, token);
      setAllBookings((prev) => replaceBooking(prev, result.data));
      setMyBookings((prev) => replaceBooking(prev, result.data));
      return result;
    } catch (error) {
      throw error?.response?.data || error;
    }
  }, [token]);

  const deleteBooking = useCallback(async (id) => {
    try {
      await delete_booking_service(id, token);
      setMyBookings((prev) => prev.filter((b) => b.id !== id));
      setAllBookings((prev) => prev.filter((b) => b.id !== id));
    } catch (error) {
      throw error?.response?.data || error;
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      setMyBookings([]);
      setAllBookings([]);
      return;
    }

    getMyBookings().catch(() => {});
    if (user?.role === 'admin') {
      getAllBookings().catch(() => {});
    }
  }, [getAllBookings, getMyBookings, token, user?.role]);

  const values = useMemo(() => ({
    myBookings,
    allBookings,
    loading,
    createBooking,
    getMyBookings,
    getAllBookings,
    getBookingsStats,
    updateBookingStatus,
    deleteBooking,
  }), [
    myBookings,
    allBookings,
    loading,
    createBooking,
    getMyBookings,
    getAllBookings,
    getBookingsStats,
    updateBookingStatus,
    deleteBooking,
  ]);

  return (
    <BookingContext.Provider value={values}>
      {children}
    </BookingContext.Provider>
  );
};

const useBookingContext = () => useContext(BookingContext);
export { BookingProvider, useBookingContext };
