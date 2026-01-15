
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Layout, 
  Wallet, 
  School, 
  Search, 
  Database, 
  Plus, 
  ShieldCheck, 
  User, 
  Award,
  Clock,
  ExternalLink,
  ChevronRight,
  Info,
  Loader2,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { SkillBadge, Transaction, ViewState, SkillLevel } from './types';
import { generateBadgeDetails, assessSkillKnowledge } from './services/geminiService';

// --- Components ---

const Navbar: React.FC<{ 
  currentView: ViewState; 
  setView: (v: ViewState) => void;
  walletConnected: boolean;
  onConnect: () => void;
}> = ({ currentView, setView, walletConnected, onConnect }) => {
  const navItems = [
    { id: 'WALLET', label: 'My Badges', icon: Wallet },
    { id: 'UNIVERSITY', label: 'Issue Badge', icon: School },
    { id: 'VERIFIER', label: 'Verifier', icon: ShieldCheck },
    { id: 'EXPLORER', label: 'Explorer', icon: Database },
  ];

  return (
    <nav className="sticky top-0 z-50 glass border-b border-slate-200 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('WALLET')}>
        <div className="bg-indigo-600 p-2 rounded-lg text-white">
          <Award size={24} />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-800">EduChain</span>
      </div>

      <div className="hidden md:flex gap-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as ViewState)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
              currentView === item.id 
                ? 'bg-indigo-100 text-indigo-700 font-semibold' 
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
            }`}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <button 
        onClick={onConnect}
        className={`flex items-center gap-2 px-5 py-2 rounded-full font-medium transition-all ${
          walletConnected 
            ? 'bg-green-100 text-green-700 border border-green-200' 
            : 'bg-slate-900 text-white hover:bg-slate-800'
        }`}
      >
        <div className={`w-2 h-2 rounded-full ${walletConnected ? 'bg-green-500' : 'bg-slate-400'}`} />
        {walletConnected ? '0x71C...4f3' : 'Connect Wallet'}
      </button>
    </nav>
  );
};

const BadgeCard: React.FC<{ badge: SkillBadge }> = ({ badge }) => (
  <div className="group relative bg-white rounded-2xl border border-slate-200 p-6 transition-all hover:shadow-xl hover:-translate-y-1">
    <div className="aspect-square rounded-xl bg-slate-100 mb-4 overflow-hidden relative">
      <img 
        src={badge.imageUrl} 
        alt={badge.skillName} 
        className="w-full h-full object-cover mix-blend-multiply opacity-90 group-hover:scale-110 transition-transform"
      />
      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded-md text-[10px] font-bold text-slate-600 shadow-sm border border-slate-200">
        #{badge.tokenId}
      </div>
    </div>
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">{badge.level}</span>
        <span className="text-[10px] text-slate-400">{badge.issuedDate}</span>
      </div>
      <h3 className="font-bold text-lg text-slate-800">{badge.skillName}</h3>
      <p className="text-xs text-slate-500 line-clamp-2">{badge.description}</p>
    </div>
    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
      <div className="flex items-center gap-1">
        <School size={12} />
        <span>{badge.issuer}</span>
      </div>
      <div className="flex items-center gap-1">
        <ExternalLink size={12} />
        <span className="truncate w-16">0x{badge.hash.slice(0, 6)}...</span>
      </div>
    </div>
  </div>
);

// --- Main App Logic ---

export default function App() {
  const [view, setView] = useState<ViewState>('WALLET');
  const [walletConnected, setWalletConnected] = useState(false);
  const [badges, setBadges] = useState<SkillBadge[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Mint Form State
  const [mintForm, setMintForm] = useState({
    studentName: '',
    studentWallet: '',
    skillName: '',
    level: SkillLevel.BEGINNER
  });

  // Verification State
  const [verifyId, setVerifyId] = useState('');
  const [verificationResult, setVerificationResult] = useState<SkillBadge | null | 'NOT_FOUND'>(null);

  // Mock initial data
  useEffect(() => {
    const initialBadges: SkillBadge[] = [
      {
        id: '1',
        tokenId: '1024',
        studentName: 'Alex Rivera',
        studentWallet: '0x71C...4f3',
        skillName: 'Advanced TypeScript',
        level: SkillLevel.ADVANCED,
        issuer: 'Tech Academy Global',
        issuedDate: '2023-11-15',
        description: 'Demonstrated mastery in advanced type patterns, generics, and high-performance React architectures.',
        imageUrl: 'https://picsum.photos/seed/ts/400/400',
        hash: 'a1b2c3d4e5f6g7h8i9j0'
      },
      {
        id: '2',
        tokenId: '1025',
        studentName: 'Alex Rivera',
        studentWallet: '0x71C...4f3',
        skillName: 'Blockchain Fundamentals',
        level: SkillLevel.INTERMEDIATE,
        issuer: 'Nexus University',
        issuedDate: '2024-01-20',
        description: 'Comprehensive understanding of consensus mechanisms, smart contract logic, and dApp architecture.',
        imageUrl: 'https://picsum.photos/seed/block/400/400',
        hash: 'k1l2m3n4o5p6q7r8s9t0'
      }
    ];
    setBadges(initialBadges);
    setTransactions([
      { id: 'tx1', type: 'MINT', timestamp: '2023-11-15 10:30', from: '0xUniversity', to: '0x71C...4f3', tokenId: '1024', status: 'SUCCESS' },
      { id: 'tx2', type: 'MINT', timestamp: '2024-01-20 14:15', from: '0xNexus', to: '0x71C...4f3', tokenId: '1025', status: 'SUCCESS' },
    ]);
  }, []);

  const handleConnect = () => {
    setWalletConnected(!walletConnected);
  };

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletConnected) {
      alert("Please connect your wallet first.");
      return;
    }
    
    setIsLoading(true);
    try {
      const geminiData = await generateBadgeDetails(mintForm.skillName, mintForm.level);
      
      const newBadge: SkillBadge = {
        id: Date.now().toString(),
        tokenId: (1000 + badges.length).toString(),
        studentName: mintForm.studentName,
        studentWallet: mintForm.studentWallet || '0x71C...4f3',
        skillName: mintForm.skillName,
        level: mintForm.level,
        issuer: 'EduChain Demo University',
        issuedDate: new Date().toISOString().split('T')[0],
        description: geminiData.description,
        imageUrl: `https://picsum.photos/seed/${mintForm.skillName}/400/400`,
        hash: Math.random().toString(36).substring(7) + Math.random().toString(36).substring(7)
      };

      const newTx: Transaction = {
        id: 'tx' + Date.now(),
        type: 'MINT',
        timestamp: new Date().toLocaleString(),
        from: '0xEduChainIssuer',
        to: newBadge.studentWallet,
        tokenId: newBadge.tokenId,
        status: 'SUCCESS'
      };

      setTimeout(() => {
        setBadges([newBadge, ...badges]);
        setTransactions([newTx, ...transactions]);
        setIsLoading(false);
        setView('WALLET');
        setMintForm({ studentName: '', studentWallet: '', skillName: '', level: SkillLevel.BEGINNER });
      }, 1500);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
      alert("Error generating badge metadata.");
    }
  };

  const handleVerify = () => {
    const found = badges.find(b => b.tokenId === verifyId || b.hash === verifyId);
    setVerificationResult(found || 'NOT_FOUND');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar 
        currentView={view} 
        setView={setView} 
        walletConnected={walletConnected}
        onConnect={handleConnect}
      />

      <main className="max-w-7xl mx-auto px-6 py-10">
        
        {/* Wallet View */}
        {view === 'WALLET' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900">Your Academic Wallet</h1>
                <p className="text-slate-500">Verified credentials stored on the EduChain network.</p>
              </div>
              <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="bg-indigo-50 p-3 rounded-xl text-indigo-600">
                  <Award size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Badges</p>
                  <p className="text-xl font-black text-slate-900">{badges.length}</p>
                </div>
              </div>
            </header>

            {!walletConnected ? (
              <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-20 text-center space-y-4">
                <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <Wallet size={40} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">Wallet Not Connected</h2>
                <p className="text-slate-500 max-w-sm mx-auto">Connect your wallet to see your academic badges and certificates.</p>
                <button 
                  onClick={handleConnect}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-full font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                >
                  Connect Now
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {badges.map(badge => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}
                <button 
                  onClick={() => setView('UNIVERSITY')}
                  className="group relative bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-6 flex flex-col items-center justify-center gap-4 hover:border-indigo-300 transition-all min-h-[350px]"
                >
                  <div className="bg-white p-4 rounded-full text-slate-400 group-hover:text-indigo-500 group-hover:scale-110 transition-all shadow-sm">
                    <Plus size={32} />
                  </div>
                  <span className="font-bold text-slate-400 group-hover:text-indigo-600">Issue New Badge</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* University Portal (Minting) */}
        {view === 'UNIVERSITY' && (
          <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500">
            <header className="text-center space-y-2">
              <div className="bg-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto text-white shadow-xl shadow-indigo-200 mb-4">
                <School size={32} />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900">University Portal</h1>
              <p className="text-slate-500">Issue certified skill badges to student wallets via EduChain Smart Contracts.</p>
            </header>

            <form onSubmit={handleMint} className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Student Name</label>
                  <input 
                    type="text" 
                    required
                    value={mintForm.studentName}
                    onChange={e => setMintForm({...mintForm, studentName: e.target.value})}
                    placeholder="e.g. Jane Doe"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Student Wallet Address</label>
                  <input 
                    type="text" 
                    value={mintForm.studentWallet}
                    onChange={e => setMintForm({...mintForm, studentWallet: e.target.value})}
                    placeholder="0x..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Skill Name</label>
                    <input 
                      type="text" 
                      required
                      value={mintForm.skillName}
                      onChange={e => setMintForm({...mintForm, skillName: e.target.value})}
                      placeholder="e.g. Python"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Skill Level</label>
                    <select 
                      value={mintForm.level}
                      onChange={e => setMintForm({...mintForm, level: e.target.value as SkillLevel})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all appearance-none bg-white"
                    >
                      {Object.values(SkillLevel).map(lvl => (
                        <option key={lvl} value={lvl}>{lvl}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-50 p-4 rounded-xl flex items-start gap-3">
                <Info size={20} className="text-indigo-600 mt-0.5 shrink-0" />
                <p className="text-xs text-indigo-700 leading-relaxed">
                  Minting a badge will generate AI-verified metadata and permanently record the issuance on the blockchain. Gas fees apply (simulated).
                </p>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Generating Metadata...
                  </>
                ) : (
                  <>
                    <Award size={20} />
                    Issue & Mint Badge
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Verifier View */}
        {view === 'VERIFIER' && (
          <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
             <header className="text-center space-y-2">
              <div className="bg-emerald-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto text-white shadow-xl shadow-emerald-200 mb-4">
                <ShieldCheck size={32} />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900">Credential Verifier</h1>
              <p className="text-slate-500">Instantly verify the authenticity of any EduChain badge by Token ID or Transaction Hash.</p>
            </header>

            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type="text" 
                    value={verifyId}
                    onChange={e => setVerifyId(e.target.value)}
                    placeholder="Enter Token ID or Hash..."
                    className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <button 
                  onClick={handleVerify}
                  className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all"
                >
                  Verify
                </button>
              </div>

              {verificationResult === 'NOT_FOUND' && (
                <div className="flex items-center gap-3 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100">
                  <XCircle size={24} />
                  <div>
                    <p className="font-bold">Invalid Credential</p>
                    <p className="text-xs">This ID was not found on the EduChain network. It may be forged or burned.</p>
                  </div>
                </div>
              )}

              {verificationResult && verificationResult !== 'NOT_FOUND' && (
                <div className="space-y-6 p-6 border border-emerald-100 bg-emerald-50 rounded-2xl">
                  <div className="flex items-center gap-3 text-emerald-700">
                    <CheckCircle2 size={24} />
                    <h3 className="font-bold text-lg">Authentic Credential Verified</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-500 mb-1">Student</p>
                      <p className="font-bold text-slate-800">{verificationResult.studentName}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-1">Skill</p>
                      <p className="font-bold text-slate-800">{verificationResult.skillName} ({verificationResult.level})</p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-1">Issuer</p>
                      <p className="font-bold text-slate-800">{verificationResult.issuer}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-1">Issue Date</p>
                      <p className="font-bold text-slate-800">{verificationResult.issuedDate}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-emerald-100">
                    <p className="text-[10px] uppercase font-bold text-emerald-600 tracking-widest mb-1">Metadata Hash</p>
                    <code className="text-[11px] block break-all bg-white p-2 rounded border border-emerald-200 text-slate-600">
                      {verificationResult.hash}
                    </code>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Explorer View */}
        {view === 'EXPLORER' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <header>
              <h1 className="text-3xl font-extrabold text-slate-900">Blockchain Explorer</h1>
              <p className="text-slate-500">Real-time ledger of all academic transactions on the network.</p>
            </header>

            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-sm font-bold text-slate-600">Transaction ID</th>
                    <th className="px-6 py-4 text-sm font-bold text-slate-600">Type</th>
                    <th className="px-6 py-4 text-sm font-bold text-slate-600">From / To</th>
                    <th className="px-6 py-4 text-sm font-bold text-slate-600">Details</th>
                    <th className="px-6 py-4 text-sm font-bold text-slate-600 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-indigo-600 font-medium text-sm">0x{tx.id.slice(-8)}</span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Clock size={10} /> {tx.timestamp}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="bg-slate-100 px-2 py-1 rounded text-[10px] text-slate-600 font-mono">{tx.from.slice(0, 6)}...</span>
                          <ChevronRight size={14} className="text-slate-300" />
                          <span className="bg-slate-100 px-2 py-1 rounded text-[10px] text-slate-600 font-mono">{tx.to.slice(0, 6)}...</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-700">Token ID <span className="font-bold">#{tx.tokenId}</span></span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-green-600">
                          <CheckCircle2 size={14} /> Success
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Persistent Call-to-Action for Mobile (Floating Button) */}
      <div className="md:hidden fixed bottom-6 right-6 z-50">
        <button 
          onClick={() => setView('UNIVERSITY')}
          className="bg-indigo-600 text-white p-4 rounded-full shadow-2xl shadow-indigo-400 hover:scale-110 active:scale-95 transition-all"
        >
          <Plus size={32} />
        </button>
      </div>
    </div>
  );
}
