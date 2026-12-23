import { Analytics } from '@vercel/analytics/react';
import Header from './components/Header';
import Hero from './components/Hero';
import Lineup from './components/Lineup';
import Activity from './components/Activity';
import Benefits from './components/Benefits';
import FitFeelFlex from './components/FitFeelFlex';
import Store from './components/Store';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import LineButton from './components/LineButton';
import { InquiryProvider } from './lib/inquiryStore';
import './App.css';

export default function App() {
  return (
      <InquiryProvider>
        <Header />
        <main>
          <Hero />
          <Benefits />
          <Lineup />
          <Activity />
          <FitFeelFlex />
          <Store />
          <FAQ />
        </main>
        <Footer />
        <LineButton />
        <Analytics />
      </InquiryProvider>
  );
}
