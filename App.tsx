
import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Calendar from './components/Calendar';
import { PaymentMilestone, PaymentStatus, Client, OCRResult } from './types';
import { processPaymentPlanImage } from './services/geminiService';

const MOCK_CLIENTS: Client[] = [
  { id: '1', name: 'Khalid Al-Maktoum', email: 'khalid@example.com', phone: '+971 50 123 4567', activeProject: 'Burj View Residences' },
  { id: '2', name: 'James Wilson', email: 'james@example.com', phone: '+971 52 987 6543', activeProject: 'Palm Jumeirah Villa' },
  { id: '3', name: 'Yoko Tanaka', email: 'yoko@example.com', phone: '+971 55 444 3322', activeProject: 'Marina Gate 2' },
];

const App: React.FC = () => {
  const [milestones, setMilestones] = useState<PaymentMilestone[]>([]);
  const [clients] = useState<Client[]>(MOCK_CLIENTS);
  const [isScanning, setIsScanning] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'clients' | 'calendar'>('dashboard');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initial mock data
  useEffect(() => {
    const initialMilestones: PaymentMilestone[] = [
      {
        id: 'init-1',
        milestone: 'Reservation Fee',
        date: '2024-11-15',
        amount: 50000,
        currency: 'AED',
        status: PaymentStatus.PAID,
        clientId: '1',
        projectName: 'Burj View Residences'
      },
      {
        id: 'init-2',
        milestone: '1st Installment',
        date: '2025-01-20',
        amount: 120000,
        currency: 'AED',
        status: PaymentStatus.PENDING,
        clientId: '1',
        projectName: 'Burj View Residences'
      },
      {
        id: 'init-3',
        milestone: 'Construction Completion',
        date: '2025-03-10',
        amount: 300000,
        currency: 'AED',
        status: PaymentStatus.UPCOMING,
        clientId: '2',
        projectName: 'Palm Jumeirah Villa'
      }
    ];
    setMilestones(initialMilestones);
  }, []);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedClient) {
      setUploadError("Please select a client before uploading.");
      return;
    }

    setUploadError(null);
    setIsScanning(true);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = (reader.result as string).split(',')[1];
        try {
          const results = await processPaymentPlanImage(base64);
          
          const newMilestones: PaymentMilestone[] = results.map((r, index) => ({
            id: `ocr-${Date.now()}-${index}`,
            milestone: r.milestone,
            date: r.date,
            amount: r.amount,
            currency: 'AED',
            status: PaymentStatus.PENDING,
            clientId: selectedClient.id,
            projectName: selectedClient.activeProject
          }));

          setMilestones(prev => [...prev, ...newMilestones]);
          alert(`Successfully extracted ${results.length} milestones!`);
        } catch (err) {
          setUploadError("AI processing failed. Please try a clearer photo.");
        } finally {
          setIsScanning(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setUploadError("File read error.");
      setIsScanning(false);
    }
  };

  const getStatusBadge = (status: PaymentStatus) => {
    const classes = {
      [PaymentStatus.PAID]: 'bg-emerald-100 text-emerald-700',
      [PaymentStatus.PENDING]: 'bg-amber-100 text-amber-700',
      [PaymentStatus.OVERDUE]: 'bg-rose-100 text-rose-700',
      [PaymentStatus.UPCOMING]: 'bg-sky-100 text-sky-700'
    };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${classes[status]}`}>{status}</span>;
  };

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="text-slate-500 text-sm font-medium">Upcoming (Next 30d)</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">AED 420,000</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="text-slate-500 text-sm font-medium">Pending Approvals</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">12</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="text-slate-500 text-sm font-medium">Active Clients</div>
            <div className="text-2xl font-bold text-slate-800 mt-1">{clients.length}</div>
          </div>
          <div className="bg-emerald-50 p-6 rounded-2xl shadow-sm border border-emerald-100">
            <div className="text-emerald-700 text-sm font-medium">Collection Rate</div>
            <div className="text-2xl font-bold text-emerald-800 mt-1">94.2%</div>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-800">Recent Milestones</h2>
                <button 
                  onClick={() => setActiveTab('calendar')}
                  className="text-amber-600 text-sm font-semibold hover:text-amber-700"
                >
                  View Full Calendar →
                </button>
              </div>
              
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase">
                    <tr>
                      <th className="px-6 py-4">Client</th>
                      <th className="px-6 py-4">Project</th>
                      <th className="px-6 py-4">Due Date</th>
                      <th className="px-6 py-4">Amount</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {milestones.sort((a,b) => b.date.localeCompare(a.date)).slice(0, 8).map(m => (
                      <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-slate-800">
                            {clients.find(c => c.id === m.clientId)?.name}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-slate-500">{m.projectName}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-slate-800 font-mono">{m.date}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-slate-800">
                            {m.amount.toLocaleString()} <span className="text-[10px] text-slate-400">AED</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(m.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-900 text-white p-8 rounded-3xl relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="text-lg font-bold mb-2">Scan Payment Plan</h3>
                  <p className="text-slate-400 text-sm mb-6">Upload a photo of the client's payment schedule. Gemini AI will automatically extract and set reminders.</p>
                  
                  <div className="space-y-4">
                    <select 
                      className="w-full bg-slate-800 border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-amber-500 outline-none"
                      onChange={(e) => setSelectedClient(clients.find(c => c.id === e.target.value) || null)}
                      value={selectedClient?.id || ''}
                    >
                      <option value="">Select Client...</option>
                      {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>

                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload}
                    />
                    
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isScanning || !selectedClient}
                      className={`w-full py-3 px-4 rounded-xl font-bold flex items-center justify-center space-x-2 transition-all ${
                        isScanning || !selectedClient 
                          ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                          : 'bg-amber-500 text-slate-900 hover:bg-amber-400 shadow-lg shadow-amber-500/20'
                      }`}
                    >
                      {isScanning ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                          <span>AI Scanning...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          <span>Scan Document</span>
                        </>
                      )}
                    </button>

                    {uploadError && <p className="text-rose-400 text-xs text-center mt-2">{uploadError}</p>}
                  </div>
                </div>
                {/* Decorative blob */}
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-amber-500 opacity-10 rounded-full blur-3xl"></div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-800 mb-4">Upcoming Notifications</h3>
                <div className="space-y-4">
                  {[
                    { title: "Burj View Installment", desc: "Sent to Khalid Al-Maktoum", time: "2h ago" },
                    { title: "Payment Overdue", desc: "Alerted Marina Gate client", time: "Yesterday" }
                  ].map((notif, i) => (
                    <div key={i} className="flex items-start space-x-3 text-sm">
                      <div className="bg-blue-100 p-2 rounded-lg mt-1 text-blue-600">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/></svg>
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-slate-800">{notif.title}</div>
                        <div className="text-slate-500 text-xs">{notif.desc}</div>
                        <div className="text-slate-400 text-[10px] mt-1">{notif.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Payment Schedule</h2>
            <Calendar milestones={milestones} />
          </div>
        )}

        {activeTab === 'clients' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">My Clients</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {clients.map(client => (
                <div key={client.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex items-center space-x-4 mb-4">
                    <img className="w-12 h-12 rounded-full" src={`https://picsum.photos/seed/${client.id}/100/100`} alt={client.name} />
                    <div>
                      <div className="font-bold text-slate-800">{client.name}</div>
                      <div className="text-xs text-slate-500">{client.activeProject}</div>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Email:</span>
                      <span className="text-slate-700">{client.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Phone:</span>
                      <span className="text-slate-700">{client.phone}</span>
                    </div>
                  </div>
                  <button className="w-full mt-4 py-2 text-sm font-semibold border border-amber-500 text-amber-600 rounded-xl hover:bg-amber-50 transition-colors">
                    View Plan
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom Nav for Mobile */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 flex justify-around p-3 shadow-2xl z-40">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center space-y-1 ${activeTab === 'dashboard' ? 'text-amber-500' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span className="text-[10px] font-medium uppercase tracking-widest">Dash</span>
        </button>
        <button 
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center space-y-1 ${activeTab === 'calendar' ? 'text-amber-500' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 00-2 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span className="text-[10px] font-medium uppercase tracking-widest">Calendar</span>
        </button>
        <button 
          onClick={() => setActiveTab('clients')}
          className={`flex flex-col items-center space-y-1 ${activeTab === 'clients' ? 'text-amber-500' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span className="text-[10px] font-medium uppercase tracking-widest">Clients</span>
        </button>
      </div>
    </div>
  );
};

export default App;
