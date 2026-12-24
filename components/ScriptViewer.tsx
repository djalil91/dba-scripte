import React from 'react';
import { Script } from '../types';
import { Copy, Download, Tag, ArrowLeft, Trash2 } from 'lucide-react';

interface ScriptViewerProps {
  script: Script;
  onBack: () => void;
  onDelete?: (id: string) => void;
  canDelete: boolean;
}

// Simple highlighter to avoid heavy dependencies
const SimpleCodeBlock: React.FC<{ code: string }> = ({ code }) => {
  const highlight = (text: string) => {
    // Basic SQL keywords
    const keywords = /\b(SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|JOIN|INNER|LEFT|RIGHT|OUTER|GROUP|BY|ORDER|HAVING|LIMIT|Create|TABLE|DROP|ALTER|INDEX|VIEW|AND|OR|NOT|IN|IS|NULL|AS|ON|DISTINCT|UNION|VALUES|SET|TOP)\b/gi;
    // Comments
    const comments = /(--.*$|#.*$|\/\*[\s\S]*?\*\/)/gm;
    // Strings
    const strings = /(['"].*?['"])/g;

    const parts = text.split(/(\n)/);

    return parts.map((line, i) => {
      // Very basic highlighting logic for visual effect
      let html = line
        .replace(strings, '<span class="text-amber-300">$1</span>')
        .replace(keywords, '<span class="text-blue-400 font-bold">$1</span>')
        .replace(comments, '<span class="text-slate-500 italic">$1</span>');

      return (
        <div key={i} className="table-row">
           <span className="table-cell select-none text-slate-600 pr-4 text-right w-8 text-xs">{i + 1}</span>
           <span className="table-cell" dangerouslySetInnerHTML={{ __html: html || ' ' }} />
        </div>
      );
    });
  };

  return (
    <pre className="font-mono text-sm bg-slate-900 text-slate-200 p-6 rounded-lg overflow-x-auto custom-scrollbar">
       <div className="table w-full">
         {highlight(code)}
       </div>
    </pre>
  );
};

const ScriptViewer: React.FC<ScriptViewerProps> = ({ script, onBack, onDelete, canDelete }) => {
  
  const handleCopy = () => {
    navigator.clipboard.writeText(script.code);
    alert("Code copié dans le presse-papier !");
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([script.code], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${script.title.replace(/\s+/g, '_')}.sql`;
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <button 
        onClick={onBack}
        className="flex items-center text-slate-500 hover:text-blue-600 transition-colors mb-4"
      >
        <ArrowLeft size={18} className="mr-1" />
        Retour à la liste
      </button>

      <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="p-8 border-b border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-3xl font-bold text-slate-900">{script.title}</h1>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold uppercase tracking-wider">
                  {script.dbms}
                </span>
              </div>
              <p className="text-slate-500 max-w-2xl">{script.description}</p>
            </div>
            
            <div className="flex space-x-2">
               {canDelete && (
                <button 
                  onClick={() => {
                    if(confirm("Êtes-vous sûr de vouloir supprimer ce script ?")) {
                      onDelete?.(script.id);
                    }
                  }}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" 
                  title="Supprimer"
                >
                  <Trash2 size={20} />
                </button>
               )}
            </div>
          </div>

          <div className="flex items-center space-x-6 mt-6 text-sm text-slate-500">
            <div className="flex items-center">
              <span className="font-semibold mr-2 text-slate-700">Auteur:</span>
              {script.author}
            </div>
            <div className="flex items-center">
               <span className="font-semibold mr-2 text-slate-700">Catégorie:</span>
               {script.category}
            </div>
            <div className="flex items-center">
               <span className="font-semibold mr-2 text-slate-700">Version:</span>
               v{script.version}
            </div>
             <div className="flex items-center">
               <span className="font-semibold mr-2 text-slate-700">Mis à jour:</span>
               {new Date(script.updatedAt).toLocaleDateString()}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {script.tags.map(tag => (
              <span key={tag} className="flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs">
                <Tag size={12} className="mr-1.5" />
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Code Area */}
        <div className="relative group">
          <div className="absolute right-4 top-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={handleCopy}
              className="bg-white/10 backdrop-blur text-white hover:bg-white/20 p-2 rounded-md transition-colors"
              title="Copier"
            >
              <Copy size={18} />
            </button>
            <button 
              onClick={handleDownload}
              className="bg-white/10 backdrop-blur text-white hover:bg-white/20 p-2 rounded-md transition-colors"
              title="Télécharger"
            >
              <Download size={18} />
            </button>
          </div>
          <SimpleCodeBlock code={script.code} />
        </div>
      </div>
    </div>
  );
};

export default ScriptViewer;
