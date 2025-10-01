import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { setupListeners } from "@reduxjs/toolkit/query";
import authReducer from "./slices/authSlice";

// Combine reducers first
const rootReducer = combineReducers({
  auth: authReducer,
});

// Modern persist configuration - only persist auth user data safely
const persistConfig = {
  key: "root",
  storage,
  whitelist: ["auth"], // Only persist auth user info (no tokens stored in auth slice)
  blacklist: [], // No blacklist needed
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store with modern middleware setup
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }),
  devTools: process.env.NODE_ENV !== "production",
});

// Enable refetch on focus/reconnect behaviors
setupListeners(store.dispatch);

export const persistor = persistStore(store);

// Type exports for TypeScript support (remove if using pure JavaScript)
// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;
