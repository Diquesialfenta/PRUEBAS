import "./global.css";

import React, { Suspense, lazy } from 'react';
import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";

// Safe lazy loader: if import fails, fallback to NotFound
const lazySafe = (factory: any) => lazy(() => factory().catch(() => import('./pages/NotFound')));

const AdminLogin = lazySafe(() => import('./pages/AdminLogin'));
const AdminPanel = lazySafe(() => import('./pages/AdminPanel'));
const Index = lazySafe(() => import('./pages/Index'));
import AccountsPage from './pages/AccountsPage';
const CalculatorsPage = lazySafe(() => import('./pages/CalculatorsPage'));
const GemsCalculatorPage = lazySafe(() => import('./pages/GemsCalculatorPage'));
const TroopsCalculatorPage = lazySafe(() => import('./pages/TroopsCalculatorPage'));
const PublishPage = lazySafe(() => import('./pages/PublishPage'));
const ContactPage = lazySafe(() => import('./pages/ContactPage'));
const AccountDetail = lazySafe(() => import('./pages/AccountDetail'));
const LegalPage = lazySafe(() => import('./pages/LegalPage'));
const NotFound = lazySafe(() => import('./pages/NotFound'));

const queryClient = new QueryClient();

import { I18nProvider } from "./i18n/I18nProvider";

const App = () => (
  <I18nProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Layout>
            <Suspense fallback={<div className="p-8 text-center">Cargando...</div>}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/accounts" element={<AccountsPage />} />
                <Route path="/accounts/:id" element={<AccountDetail />} />
                <Route path="/calculators" element={<CalculatorsPage />} />
                <Route path="/calculators/gems" element={<GemsCalculatorPage />} />
                <Route path="/calculators/troops" element={<TroopsCalculatorPage />} />
                <Route path="/publish" element={<PublishPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/about" element={<LegalPage page="about" />} />
                <Route path="/privacy" element={<LegalPage page="privacy" />} />
                <Route path="/terms" element={<LegalPage page="terms" />} />
                <Route path="/cookies" element={<LegalPage page="cookies" />} />
                <Route path="/gdpr" element={<LegalPage page="gdpr" />} />
                <Route path="/sitemap" element={<LegalPage page="sitemap" />} />
                {/* Admin */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/login" element={<Navigate to="/admin/login" replace />} />
                <Route path="/admin" element={<AdminPanel />} />
                {/* Catch-all */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </I18nProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
