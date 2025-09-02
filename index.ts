import { registerRootComponent } from 'expo';
import React from 'react';
import { AppProvider } from './src/store/AppContext';
import App from './App';

function Root() {
  return React.createElement(AppProvider, null, React.createElement(App, null));
}

registerRootComponent(Root);
