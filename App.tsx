import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ScriptList from './components/ScriptList';
import ScriptEditor from './components/ScriptEditor';
import ScriptViewer from './components/ScriptViewer';
import { Script, User, UserRole } from './types';
import { INITIAL_SCRIPTS, CURRENT_USER } from './constants';

const App: React.FC = () => {
  // State
  const [user, setUser] = useState<User | null>(null); // Null = not logged in
  const [view, setView] = useState('dashboard');
  const [scripts, setScripts] = useState<Script[]>(INITIAL_SCRIPTS);
  const [currentScript, setCurrentScript] = useState<Script | null>(null);

  // Pseudo-Auth
  useEffect(() => {
    // Simulate login persistence
    const storedUser = localStorage.getItem('dba_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, verify credentials here.
    setUser(CURRENT_USER);
    localStorage.setItem('dba_user', JSON.stringify(CURRENT_USER));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('dba_user');
    setView('dashboard');
  };

  // Actions
  const handleSaveScript = (newScriptData: Partial<Script>) => {
    const newScript: Script = {
      ...newScriptData as any,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setScripts(prev => [newScript, ...prev]);
    setView('search');
    alert("Script sauvegardé avec succès !");
  };

  const handleDeleteScript = (id: string) => {
    setScripts(prev => prev.filter(s => s.id !== id));
    setCurrentScript(null);
    setView('search');
  };

  const handleViewScript = (script: Script) => {
    setCurrentScript(script);
    setView('view');
  };

  const handleDownloadAll = () => {
    // Simple JSON dump of all scripts
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(scripts, null, 2)], {type: 'application/json'});
    element.href = URL.createObjectURL(file);
    element.download = `dba_scripts_backup_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Login Screen
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-slate-800">DBA Script Manager</h1>
            <p className="text-slate-500">Portail sécurisé interne</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Identifiant</label>
              <input type="text" defaultValue="admin" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mot de passe</label>
              <input type="password" defaultValue="password" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors">
              Connexion
            </button>
          </form>
          <div className="mt-6 text-center text-xs text-slate-400">
            Accès restreint à l'équipe DBA uniquement.
          </div>
        </div>
      </div>
    );
  }

  // Render View based on state
  const renderContent = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard scripts={scripts} />;
      case 'search':
        return (
          <ScriptList 
            scripts={scripts} 
            onViewScript={handleViewScript} 
            onDownloadAll={handleDownloadAll}
          />
        );
      case 'add':
        return (
          <ScriptEditor 
            currentUser={user} 
            onSave={handleSaveScript} 
            onCancel={() => setView('dashboard')} 
          />
        );
      case 'view':
        if (!currentScript) return <div onClick={() => setView('search')}>Erreur: script non trouvé</div>;
        return (
          <ScriptViewer 
            script={currentScript} 
            onBack={() => setView('search')} 
            onDelete={handleDeleteScript}
            canDelete={user.role === UserRole.ADMIN}
          />
        );
      default:
        return <Dashboard scripts={scripts} />;
    }
  };

  return (
    <Layout 
      currentUser={user} 
      currentView={view} 
      onNavigate={(v) => {
        if(v !== 'view') setCurrentScript(null);
        setView(v);
      }}
      onLogout={handleLogout}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
