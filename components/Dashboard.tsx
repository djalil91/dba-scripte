import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { Script } from '../types';
import { FileCode, Activity, Database, Clock } from 'lucide-react';

interface DashboardProps {
  scripts: Script[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4 transition-transform hover:-translate-y-1 duration-200">
    <div className={`p-3 rounded-lg ${color} text-white`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{title}</p>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ scripts }) => {
  const stats = useMemo(() => {
    // Scripts per DBMS
    const dbmsCount: Record<string, number> = {};
    scripts.forEach(s => { dbmsCount[s.dbms] = (dbmsCount[s.dbms] || 0) + 1; });
    const dbmsData = Object.entries(dbmsCount).map(([name, value]) => ({ name, value }));

    // Scripts per Category
    const catCount: Record<string, number> = {};
    scripts.forEach(s => { catCount[s.category] = (catCount[s.category] || 0) + 1; });
    const catData = Object.entries(catCount).map(([name, value]) => ({ name, value }));

    return { dbmsData, catData };
  }, [scripts]);

  const recentScripts = [...scripts].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5);

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Scripts" 
          value={scripts.length} 
          icon={<FileCode size={24} />} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="SGBD Supportés" 
          value={stats.dbmsData.length} 
          icon={<Database size={24} />} 
          color="bg-indigo-500" 
        />
        <StatCard 
          title="Dernière MAJ" 
          value={recentScripts[0] ? new Date(recentScripts[0].updatedAt).toLocaleDateString() : '-'} 
          icon={<Clock size={24} />} 
          color="bg-emerald-500" 
        />
        <StatCard 
          title="Activité (7j)" 
          value="High" 
          icon={<Activity size={24} />} 
          color="bg-amber-500" 
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Répartition par SGBD</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.dbmsData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stats.dbmsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Répartition par Catégorie</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.catData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" name="Nombre de scripts" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800">Derniers scripts modifiés</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-900 font-medium">
              <tr>
                <th className="px-6 py-3">Titre</th>
                <th className="px-6 py-3">SGBD</th>
                <th className="px-6 py-3">Auteur</th>
                <th className="px-6 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentScripts.map((script) => (
                <tr key={script.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-3 font-medium text-slate-800">{script.title}</td>
                  <td className="px-6 py-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {script.dbms}
                    </span>
                  </td>
                  <td className="px-6 py-3">{script.author}</td>
                  <td className="px-6 py-3">{new Date(script.updatedAt).toLocaleDateString('fr-FR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
