import { createContext, useContext, useState, useEffect } from 'react';
import {
  get_published_destinations_service,
  get_destinations_service,
  create_destination_service,
  update_destination_service,
  delete_destination_service,
  getImageUrl,
} from '../Services/Destinations';
import { useAuth } from './AuthContext.jsx';

const DestinationContext = createContext({});

const DestinationProvider = (props) => {
  const [destinations, setDestinations] = useState([]);
  const [allDestinations, setAllDestinations] = useState([]);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    getPublishedDestinations();
  }, []);

  const getPublishedDestinations = async () => {
    try {
      setLoading(true);
      const result = await get_published_destinations_service();
      if (result.status === 200) {
        setDestinations(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch destinations', error);
    } finally {
      setLoading(false);
    }
  };

  const getAllDestinations = async (continent) => {
    try {
      const result = await get_destinations_service(continent);
      if (result.status === 200) {
        setAllDestinations(result.data);
      }
      return result.data;
    } catch (error) {
      throw error?.response?.data || error;
    }
  };

  const createDestination = async (data, image) => {
    try {
      const result = await create_destination_service(data, image, token);
      if (result.status === 200 || result.status === 201) {
        setAllDestinations((prev) => [result.data, ...prev]);
        setDestinations((prev) =>
          result.data.status === 'published' ? [result.data, ...prev] : prev
        );
      }
      return result;
    } catch (error) {
      throw error?.response?.data || error;
    }
  };

  const updateDestination = async (id, data, image) => {
    try {
      const result = await update_destination_service(id, data, image, token);
      if (result.status === 200) {
        setAllDestinations((prev) =>
          prev.map((d) => (d.id === id ? result.data : d))
        );
        setDestinations((prev) =>
          prev.map((d) => (d.id === id ? result.data : d))
        );
      }
      return result;
    } catch (error) {
      throw error?.response?.data || error;
    }
  };

  const deleteDestination = async (id) => {
    try {
      const result = await delete_destination_service(id, token);
      setAllDestinations((prev) => prev.filter((d) => d.id !== id));
      setDestinations((prev) => prev.filter((d) => d.id !== id));
      return result;
    } catch (error) {
      throw error?.response?.data || error;
    }
  };

  const values = {
    destinations,
    allDestinations,
    loading,
    getPublishedDestinations,
    getAllDestinations,
    createDestination,
    updateDestination,
    deleteDestination,
    getImageUrl,
  };

  return (
    <DestinationContext.Provider value={values}>
      {props.children}
    </DestinationContext.Provider>
  );
};

const useDestinationContext = () => useContext(DestinationContext);
export { DestinationProvider, useDestinationContext };
