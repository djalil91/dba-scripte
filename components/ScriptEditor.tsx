import React, { useState } from 'react';
import { DbmsType, Script, ScriptCategory, User } from '../types';
import { analyzeScriptWithGemini } from '../services/geminiService';
import { Save, Sparkles, X, Loader2 } from 'lucide-react';

interface ScriptEditorProps {
  currentUser: User;
  onSave: (script: Partial<Script>) => void;
  onCancel: () => void;
}

const ScriptEditor: React.FC<ScriptEditorProps> = ({ currentUser, onSave, onCancel }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [dbms, setDbms] = useState<DbmsType>(DbmsType.ORACLE);
  const [category, setCategory] = useState<ScriptCategory>(ScriptCategory.OTHER);
  const [tags, setTags] = useState('');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleGeminiAnalysis = async () => {
    if (!code || code.length < 10) {
      alert("Veuillez entrer le code du script avant de lancer l'analyse.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeScriptWithGemini(code);
      setDescription(result.summary);
      setDbms(result.detectedDbms);
      setCategory(result.suggestedCategory);
      setTags(result.suggestedTags.join(', '));
    } catch (error) {
      alert("Erreur lors de l'analyse IA. Vérifiez la console ou la clé API.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tagArray = tags.split(',').map(t => t.trim()).filter(t => t !== '');
    
    onSave({
      title,
      description,
      code,
      dbms,
      category,
      tags: tagArray,
      author: currentUser.username,
      version: 1
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 max-w-4xl mx-auto overflow-hidden">
      <div className="bg-slate-50 border-b border-slate-100 px-8 py-5 flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Ajouter un nouveau script</h2>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        
        {/* Code Editor Section */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">Code du Script</label>
          <div className="relative">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-64 p-4 font-mono text-sm bg-slate-900 text-slate-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 custom-scrollbar"
              placeholder="Collez votre script SQL, Bash ou PowerShell ici..."
              required
            />
            <button
              type="button"
              onClick={handleGeminiAnalysis}
              disabled={isAnalyzing}
              className="absolute top-4 right-4 flex items-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-3 py-1.5 rounded-md text-sm font-medium shadow-md hover:from-violet-700 hover:to-indigo-700 disabled:opacity-70 transition-all"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Analyse...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Auto-compléter (IA)</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Utilisez l'assistant IA pour remplir automatiquement la description, le SGBD et les tags.
          </p>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">Titre</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="Ex: Check Tablespace Usage"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">Type de SGBD</label>
            <select
              value={dbms}
              onChange={(e) => setDbms(e.target.value as DbmsType)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
            >
              {Object.values(DbmsType).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">Catégorie</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ScriptCategory)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
            >
              {Object.values(ScriptCategory).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">Tags (séparés par virgule)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Ex: backup, urgent, weekly"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full h-24 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
            placeholder="Décrivez l'objectif et l'utilisation du script..."
            required
          />
        </div>

        <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 rounded-lg text-slate-600 hover:bg-slate-100 font-medium transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-medium shadow-md transition-colors flex items-center space-x-2"
          >
            <Save size={18} />
            <span>Enregistrer le script</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ScriptEditor;
