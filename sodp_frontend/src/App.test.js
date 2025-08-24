// src/App.test.js
import { render, screen } from '@testing-library/react';
import App from './App';
// Import BrowserRouter as it's likely wrapping App in index.js for routing context
import { BrowserRouter } from 'react-router-dom';

test('renders Header, Footer, and Home page content on default route', () => {
  render(
    // App needs to be wrapped in BrowserRouter to provide routing context for Link/Routes
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );

  // 1. Check if the Header is rendered
  // Assuming your Header component contains text like "Seed Data Ontology Portal"
  const headerTitle = screen.getByText(/Seed Data Ontology Portal/i);
  expect(headerTitle).toBeInTheDocument();

  // 2. Check if the Footer is rendered
  // Assuming your Footer component contains text like "© 2023" or "Sodp Project"
  const footerText = screen.getByText(/© \d{4} Sodp Project/i); // More generic to match year
  expect(footerText).toBeInTheDocument();

  // 3. Check if the Home page content is rendered on the default route "/"
  // Assuming your Home component has a main heading like "Welcome to the Seed Data Ontology Portal"
  const homeWelcome = screen.getByText(/Welcome to the Seed Data Ontology Portal/i);
  expect(homeWelcome).toBeInTheDocument();

  // Optionally, you could also check for specific navigation links from the Header, e.g.:
  const homeLink = screen.getByRole('link', { name: /Home/i });
  expect(homeLink).toBeInTheDocument();
  const searchLink = screen.getByRole('link', { name: /Search/i });
  expect(searchLink).toBeInTheDocument();
});