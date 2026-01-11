// Estado inicial para Informes
export const initialState = {
  data: [],       // aquí guardamos los informes parseados
  loading: false, // flag de carga
  error: null     // mensaje de error si falla la petición
};

// Reducer que actualiza el state según la acción
export function informesReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'GET_INFORMES':
      return { ...state, data: action.payload, error: null };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    default:
      return state;
  }
}
