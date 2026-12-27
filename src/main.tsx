import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import App from './App';
import pages from './data/engineering.json';

// Leave the static HTML in place until the matching interaction code is available.
const path = window.location.pathname.replace(/^\/(pl\/)?/, '').replace(/\/(index\.html)?$/, '');
const language = window.location.pathname.startsWith('/pl/') ? 'pl' : 'en';
async function mount() {
  if (Object.prototype.hasOwnProperty.call(pages, path)) {
    const { default: EngineeringPage } = await import('./engineering/EngineeringPage');
    return <EngineeringPage path={path as keyof typeof pages} language={language} />;
  }
  return <App />;
}
const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
void mount().then(
  (app) => root.render(<React.StrictMode>{app}</React.StrictMode>),
  () => {
    // Preserve the readable example if a cached document references a retired chunk.
    const output = document.querySelector('.calculator output');
    if (!output) return;
    const message = document.createElement('p');
    message.setAttribute('role', 'alert');
    message.textContent =
      language === 'pl'
        ? 'Nie udało się wczytać kalkulatora. Odśwież stronę, aby spróbować ponownie.'
        : 'The calculator could not load. Reload the page to try again.';
    output.before(message);
  }
);
