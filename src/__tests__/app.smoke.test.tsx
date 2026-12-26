import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';
import { BrandLogo } from '../components/BrandLogo';

describe('Sapa Pulau App Smoke Test', () => {
  it('renders Sapa Pulau brand title and Indonesian tagline by default', () => {
    render(<App />);
    expect(screen.getByText('Sapa Pulau')).toBeInTheDocument();
    expect(screen.getByText(/Main Tenang, Kenal Indonesia/i)).toBeInTheDocument();
  });

  it('renders BrandLogo with English tagline when language="en"', () => {
    render(<BrandLogo size="lg" showTagline language="en" />);
    expect(screen.getByText('Sapa Pulau')).toBeInTheDocument();
    expect(screen.getByText(/Calm Play, Explore Indonesia/i)).toBeInTheDocument();
  });
});
