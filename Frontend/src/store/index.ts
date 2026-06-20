import { configureStore } from '@reduxjs/toolkit';
import authReducer         from './slices/authSlice';
import providerReducer     from './slices/providerSlice';
import orderReducer        from './slices/orderSlice';
import uiReducer           from './slices/uiSlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth:          authReducer,
    providers:     providerReducer,
    orders:        orderReducer,
    ui:            uiReducer,
    notifications: notificationReducer,
  },
});

// Types TypeScript inférés automatiquement depuis le store
// RootState = type de l'état global complet (utilisé dans useSelector)
export type RootState = ReturnType<typeof store.getState>;

// AppDispatch = type de la fonction dispatch (utilisé dans useDispatch pour typer les thunks)
export type AppDispatch = typeof store.dispatch;
