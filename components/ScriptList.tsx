import React, { useState, useMemo } from 'react';
import { Script, DbmsType, ScriptCategory } from '../types';
import { Search, Filter, ChevronRight, Download, Eye, FileText } from 'lucide-react';

interface ScriptListProps {
  scripts: Script[];
  onViewScript: (script: Script) => void;
  onDownloadAll: () => void;
}

const ScriptList: React.FC<ScriptListProps> = ({ scripts, onViewScript, onDownloadAll }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDbms, setSelectedDbms] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filteredScripts = useMemo(() => {
    return scripts.filter(script => {
      const matchesSearch = 
        script.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        script.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        script.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
        script.code.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDbms = selectedDbms === 'All' || script.dbms === selectedDbms;
      const matchesCategory = selectedCategory === 'All' || script.category === selectedCategory;

      return matchesSearch && matchesDbms && matchesCategory;
    });
  }, [scripts, searchTerm, selectedDbms, selectedCategory]);

  const handleExportList = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
        + "ID,Titre,Description,SGBD,Categorie,Auteur,Date\n"
        + filteredScripts.map(e => `${e.id},"${e.title}","${e.description}",${e.dbms},${e.category},${e.author},${e.updatedAt}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "scripts_list.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher (titre, code, tags)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <select 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedDbms}
            onChange={(e) => setSelectedDbms(e.target.value)}
          >
            <option value="All">Tous SGBD</option>
            {Object.values(DbmsType).map(t => <option key={t} value={t}>{t}</option>)}
          </select>

          <select 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">Toutes Catégories</option>
            {Object.values(ScriptCategory).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">
          <strong>{filteredScripts.length}</strong> scripts trouvés
        </p>
        <div className="flex gap-3">
          <button 
            onClick={handleExportList}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <FileText size={16} />
            <span>Export CSV</span>
          </button>
          <button 
            onClick={onDownloadAll}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-100 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Download size={16} />
            <span>Tout télécharger (ZIP)</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredScripts.map(script => (
          <div key={script.id} className="bg-white rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-200 flex flex-col">
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-2 py-1 rounded-md text-xs font-semibold 
                  ${script.dbms === DbmsType.ORACLE ? 'bg-red-100 text-red-700' : 
                    script.dbms === DbmsType.SQL_SERVER ? 'bg-blue-100 text-blue-700' :
                    script.dbms === DbmsType.POSTGRESQL ? 'bg-indigo-100 text-indigo-700' :
                    'bg-slate-100 text-slate-700'}`}>
                  {script.dbms}
                </span>
                <span className="text-xs text-slate-400">{new Date(script.updatedAt).toLocaleDateString()}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2 line-clamp-1">{script.title}</h3>
              <p className="text-slate-500 text-sm mb-4 line-clamp-3 h-15">{script.description}</p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {script.tags.slice(0, 3).map(tag => (
                  <span key={tag} className="text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded border border-slate-100">#{tag}</span>
                ))}
                {script.tags.length > 3 && <span className="text-xs text-slate-400 px-1">+{script.tags.length - 3}</span>}
              </div>
            </div>
            
            <div className="border-t border-slate-100 p-4 bg-slate-50/50 rounded-b-xl flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs text-blue-600 font-bold">
                  {script.author.charAt(0)}
                </div>
                <span className="text-xs text-slate-500 truncate max-w-[100px]">{script.author}</span>
              </div>
              <button 
                onClick={() => onViewScript(script)}
                className="flex items-center space-x-1 text-blue-600 text-sm font-medium hover:text-blue-700"
              >
                <span>Voir</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {filteredScripts.length === 0 && (
        <div className="text-center py-20 text-slate-400">
          <Filter className="mx-auto h-12 w-12 text-slate-300 mb-4" />
          <p className="text-lg font-medium">Aucun script trouvé</p>
          <p className="text-sm">Essayez de modifier vos filtres ou termes de recherche.</p>
        </div>
      )}
    </div>
  );
};

export default ScriptList;
