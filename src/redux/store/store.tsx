// import {applyMiddleware, configureStore, createStore} from '@reduxjs/toolkit';
// import createSagaMiddleware from 'redux-saga';

// import {persistReducer, persistStore} from 'redux-persist';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import rootSaga from './rootSaga';
// import {rootReducer} from './rootReducer';
// import {authSlice} from '../slices/auth.slice';
// import Reactotron from  '../../../react-native.config'

// const sagaMiddleware = createSagaMiddleware();

// const persistConfig = {
//   key: 'root',
//   storage: AsyncStorage,
//   whitelist: ['authSlice', 'app'],
//   blacklist: [],
// };

// const middleware = [sagaMiddleware];

// if (__DEV__) {
//   const createDebugger = require('redux-flipper').default;
//   middleware.push(createDebugger());
// }

// const persistedReducer = persistReducer(persistConfig, rootReducer);

// const store = createStore(persistedReducer, applyMiddleware(...middleware));
// sagaMiddleware.run(rootSaga);

// const persistor = persistStore(store);

// export {store, persistor};


import { applyMiddleware, compose, createStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import { persistReducer, persistStore } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import rootSaga from './rootSaga';
import { rootReducer } from './rootReducer';
import { authSlice } from '../slices/auth.slice';

const sagaMiddleware = createSagaMiddleware();

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['authSlice', 'app','deviceFetch'],
  blacklist: [],
};

const middleware = [sagaMiddleware];

if (__DEV__) {
  // const createDebugger = require('redux-flipper').default;
  // middleware.push(createDebugger());
}

const persistedReducer = persistReducer(persistConfig, rootReducer);

const enhancers = [applyMiddleware(...middleware)];

// Add Reactotron enhancer only in development mode
if (__DEV__) {
  try {
    const Reactotron = require('../../../ReactotronConfig').default;
    if (Reactotron && Reactotron.createEnhancer) {
      enhancers.push(Reactotron.createEnhancer());
    }
  } catch (error) {
    console.log('Reactotron not available:', error);
  }
}

const store = createStore(persistedReducer, compose(...enhancers));

sagaMiddleware.run(rootSaga);

const persistor = persistStore(store);

export { store, persistor };
