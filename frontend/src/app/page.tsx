'use client';

import { useState } from 'react';
import { apiService } from '../services/api.service';

interface Plan {
  id: string;
  name: string;
  description: string | null;
  priceInCents: number;
  interval: string;
  isActive: boolean;
}

interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  canceledAt: string | null;
  plan?: Plan;
}

interface Invoice {
  id: string;
  userId: string;
  subscriptionId: string;
  amountInCents: number;
  status: string;
  paymentMethod: string | null;
  paidAt: string | null;
  dueDate: string;
}

interface DashboardData {
  id: string;
  email: string;
  name: string;
  subscriptions?: Subscription[];
  invoices?: Invoice[];
}

export default function Home() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await apiService.createCheckout({
        name,
        email,
        planId: 'plan_monthly_default',
      });
      
      const dashboard = await apiService.getDashboard(email);
      setUserData(dashboard);
    } catch {
      setError('Erro ao processar assinatura ou carregar painel.');
    } finally {
      setLoading(false);
    }
  }

  if (userData) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 p-8">
        <div className="max-w-5xl mx-auto space-y-8">
          <header className="flex justify-between items-center border-b border-slate-800 pb-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">BillingHub Dashboard</h1>
              <p className="text-slate-400 text-sm">Cliente: {userData.name} ({userData.email})</p>
            </div>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-medium">
              Acesso Ativo
            </span>
          </header>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {userData.subscriptions?.map((sub: Subscription) => (
              <div key={sub.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg text-white">{sub.plan?.name}</h3>
                    <p className="text-slate-400 text-sm">{sub.plan?.description}</p>
                  </div>
                  <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded text-xs uppercase font-bold">
                    {sub.status}
                  </span>
                </div>
                <div className="text-xs text-slate-400 space-y-1">
                  <p>Renovação em: {new Date(sub.currentPeriodEnd).toLocaleDateString('pt-BR')}</p>
                </div>
              </div>
            ))}
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-slate-800">
              <h2 className="font-semibold text-lg text-white">Histórico de Faturas</h2>
            </div>
            <div className="divide-y divide-slate-800">
              {userData.invoices?.map((inv: Invoice) => (
                <div key={inv.id} className="p-6 flex justify-between items-center text-sm">
                  <div className="space-y-1">
                    <p className="font-medium text-slate-200">Fatura #{inv.id.substring(0, 8)}</p>
                    <p className="text-xs text-slate-400">Vencimento: {new Date(inv.dueDate).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="font-semibold text-white">
                      {(inv.amountInCents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded text-xs font-bold uppercase ${
                      inv.status === 'PAID' 
                        ? 'bg-emerald-500/10 text-emerald-400' 
                        : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {inv.status === 'PAID' ? 'Pago' : 'Pendente'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white">Adquirir Plano Pro</h1>
          <p className="text-sm text-slate-400">Entre para a nossa plataforma SaaS e gerencie suas cobranças.</p>
        </div>

        <form onSubmit={handleCheckout} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Nome Completo</label>
            <input
              type="text"
              required
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="Ex: João Silva"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Endereço de E-mail</label>
            <input
              type="email"
              required
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="Ex: joao@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {error && <p className="text-xs text-red-400 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg py-2.5 text-sm transition-colors disabled:opacity-50"
          >
            {loading ? 'Processando...' : 'Assinar Plano Pro — R$ 49,90/mês'}
          </button>
        </form>
      </div>
    </main>
  );
}
