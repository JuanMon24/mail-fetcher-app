import { createContext, useContext, useEffect, useReducer } from 'react';
import { fetchData } from '../utils/js/fetchData';
import { initialState, informesReducer } from '../reducers/reducer';

const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
  const [state, dispatch] = useReducer(informesReducer, initialState);

  const loadInformes = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      // GET a /api/informes
      const raw = await fetchData({ method: 'get', url: '/informes' });

      // Transformación idéntica a la de Home.jsx
      const parsed = raw.flatMap(group =>
        group.informes.map(inf => ({
          id:      inf.id,
          nombre:  inf.nombre,
          archivo: inf.archivo,
          size:    inf.size,
          fecha:   group.fecha,
          grupoId: group.id
        }))
      );

      dispatch({ type: 'GET_INFORMES', payload: parsed });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  useEffect(() => {
    loadInformes();
  }, []);

  return (
    <GlobalContext.Provider value={{ state, loadInformes }}>
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = () => useContext(GlobalContext);
