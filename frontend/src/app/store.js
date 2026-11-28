import { configureStore } from '@reduxjs/toolkit';
import auth from '../features/auth/authSlice';
import todos from '../features/todos/todoSlice';
export const store = configureStore({ reducer: { auth,todos },devTools: false });
