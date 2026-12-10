import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Footer from './Footer/Footer';
import Login from './login-page/Login';
import ProtectedRoute from './ProtectedRoute';
import CategorySelection from './items-gallery/CategorySelection';
import ItemGallery from './items-gallery/ItemGallery';
import { getSubcategoriesForCategory, resolveItemImageUrl } from './constants/categories';

const mockAuthState = {
  user: null,
  session: null,
  loading: false,
  passwordRecovery: false,
  setPasswordRecovery: jest.fn(),
  signOut: jest.fn(),
  getAuthHeaders: jest.fn(async () => ({ Authorization: 'Bearer test-token' })),
};

jest.mock('./supabaseClient', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(async () => ({ data: { session: null } })),
      getUser: jest.fn(async () => ({ data: { user: null }, error: null })),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
      signInWithPassword: jest.fn(async () => ({ data: {}, error: null })),
      signUp: jest.fn(async () => ({ data: {}, error: null })),
      resetPasswordForEmail: jest.fn(async () => ({ error: null })),
      updateUser: jest.fn(async () => ({ error: null })),
      resend: jest.fn(async () => ({ error: null })),
      signOut: jest.fn(async () => ({ error: null })),
    },
  },
}));

jest.mock('./AuthContext', () => ({
  useAuth: () => mockAuthState,
  AuthProvider: ({ children }) => <>{children}</>,
}));

describe('Category & Image Helpers', () => {
  test('returns subcategories for known category and empty for unknown', () => {
    expect(getSubcategoriesForCategory('Cards')).toContain('College ID Card');
    expect(getSubcategoriesForCategory('NonExistent')).toEqual([]);
  });

  test('resolves both Supabase HTTPS URLs and legacy local filenames', () => {
    expect(resolveItemImageUrl('https://cdn.example.com/a.jpg', 'foundItemImages', 'http://localhost:5000')).toBe(
      'https://cdn.example.com/a.jpg'
    );
    expect(resolveItemImageUrl('photo.jpg', 'foundItemImages', 'http://localhost:5000')).toBe(
      'http://localhost:5000/foundItemImages/photo.jpg'
    );
    expect(resolveItemImageUrl('', 'lostItemImages', 'http://localhost:5000', 'fallback.png')).toBe('fallback.png');
  });
});

describe('Footer Accessibility & Content', () => {
  test('renders semantic footer without social, contact us, or partner links', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /footer navigation/i })).toBeInTheDocument();
    expect(screen.queryByText(/social/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/partners/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/upes/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/contact number/i)).not.toBeInTheDocument();
  });
});

describe('Authentication UI & Protected Routes', () => {
  beforeEach(() => {
    mockAuthState.user = null;
    mockAuthState.loading = false;
  });

  test('redirects unauthenticated user from ProtectedRoute to /login', () => {
    render(
      <MemoryRouter initialEntries={['/home']}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <div>Protected Home</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Protected Home')).not.toBeInTheDocument();
  });

  test('validates weak password on Create Account tab', () => {
    render(
      <MemoryRouter>
        <Login theme="light" />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('tab', { name: /create account/i }));
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Alex Doe' } });
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'alex@example.com' } });
    fireEvent.change(screen.getByLabelText(/^password/i), { target: { value: 'weak' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'weak' } });
    fireEvent.click(screen.getByRole('button', { name: /create verified account/i }));

    expect(
      screen.getByText(/password must be at least 8 characters and include uppercase, lowercase, and a number/i)
    ).toBeInTheDocument();
  });
});

describe('Category Selection & Items Gallery', () => {
  beforeEach(() => {
    mockAuthState.user = { id: 'user-1', email: 'alex@example.com' };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('expands category subcategories with keyboard Enter key', () => {
    render(
      <MemoryRouter>
        <CategorySelection theme="light" />
      </MemoryRouter>
    );

    const cardsRegion = screen.getByRole('region', { name: /cards category/i });
    fireEvent.keyDown(cardsRegion, { key: 'Enter' });

    expect(screen.getByRole('button', { name: /college id card/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /browse & search all found items/i })).toBeInTheDocument();
  });

  test('fetches and filters found items by search query in ItemGallery', async () => {
    global.fetch = jest.fn(async () => ({
      ok: true,
      text: async () =>
        JSON.stringify([
          {
            _id: '1',
            description: 'Silver MacBook Charger',
            date: '2026-12-09',
            category: 'Electronic Devices',
            subcategory: 'Charger',
            place: 'Library',
            itemImage: 'https://cdn.example.com/charger.jpg',
          },
          {
            _id: '2',
            description: 'Blue Steel Water Bottle',
            date: '2026-12-08',
            category: 'Others',
            subcategory: 'Bottle',
            place: 'Cafeteria',
            itemImage: 'https://cdn.example.com/bottle.jpg',
          },
        ]),
    }));

    render(
      <MemoryRouter initialEntries={['/items/all']}>
        <Routes>
          <Route path="/items/:category" element={<ItemGallery func={jest.fn()} theme="light" />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByAltText(/silver macbook charger/i)).toBeInTheDocument();
    });
    expect(screen.getByAltText(/blue steel water bottle/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search found items/i), { target: { value: 'MacBook' } });
    expect(screen.getByAltText(/silver macbook charger/i)).toBeInTheDocument();
    expect(screen.queryByAltText(/blue steel water bottle/i)).not.toBeInTheDocument();
  });
});
