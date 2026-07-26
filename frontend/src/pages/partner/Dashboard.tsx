import { useStore } from '../../store/useStore';
import { useNavigate } from 'react-router-dom';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { Plus, Users, FileText, ArrowUpRight, Baby } from 'lucide-react';
import { RoleLayout } from '../../components/layout/RoleLayout';
import { GlassCard } from '../../components/ui/GlassCard';
import { useTranslation } from '../../hooks/useTranslation';

export default function PartnerDashboard() {
  const navigate = useNavigate();
  const { beneficiaries, schemes, children } = useStore();
  const { t } = useTranslation();

  // Risk Data
  const riskData = [
    { name: 'High Risk', value: beneficiaries.filter(b => b.riskLevel === 'high').length },
    { name: 'Medium Risk', value: beneficiaries.filter(b => b.riskLevel === 'medium').length },
    { name: 'Low Risk', value: beneficiaries.filter(b => b.riskLevel === 'low').length },
  ];
  const RISK_COLORS = ['#ef4444', '#f97316', '#22c55e'];

  // Anemia Data
  const anemiaData = [
    { name: 'Severe', value: beneficiaries.filter(b => b.anemiaStatus === 'severe').length },
    { name: 'Moderate', value: beneficiaries.filter(b => b.anemiaStatus === 'moderate').length },
    { name: 'Mild', value: beneficiaries.filter(b => b.anemiaStatus === 'mild').length },
    { name: 'Normal', value: beneficiaries.filter(b => !b.anemiaStatus || b.anemiaStatus === 'normal').length },
  ];
  const ANEMIA_COLORS = ['#b91c1c', '#ea580c', '#facc15', '#22c55e'];

  const totalEnrolled = schemes.reduce((acc, s) => {
    const count = Number(s.enrolledCount);
    return acc + (isNaN(count) ? 0 : count);
  }, 0);

  const StatBlock = ({ label, value, well, accent, icon: Icon }: any) => (
    <div className="p-6 rounded-3xl bg-white border border-black/5 shadow-sm hover:shadow-lg transition-shadow h-full flex flex-col justify-between gap-6">
      <div className="flex justify-between items-start">
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${well}`}>
          <Icon size={20} />
        </div>
      </div>
      <div>
        <h3 className={`text-4xl font-bold mb-1 tracking-tight ${accent}`}>{value}</h3>
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{label}</p>
      </div>
    </div>
  );

  return (
    <RoleLayout role="partner" title={t('partner.dashboard')}>
      <div className="space-y-8">

        <div className="bg-gradient-to-br from-indigo-500 to-violet-600 p-10 rounded-3xl text-white relative overflow-hidden shadow-lg">
          <div className="relative z-10">
            <p className="text-[11px] font-bold tracking-widest opacity-80 mb-4 uppercase">{t('partner.campaigns')}</p>
            <h2 className="text-4xl font-semibold mb-6 leading-tight tracking-tight">{t('partner.launch_monitor')}</h2>
            <button
              onClick={() => navigate('/partner/schemes/create')}
              className="px-6 py-3 bg-white text-indigo-600 rounded-full font-semibold flex items-center gap-2 hover:bg-indigo-50 transition-colors group"
            >
              <Plus className="w-5 h-5" /> {t('partner.launch_scheme')}
            </button>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatBlock label={t('nav.patients')} value={beneficiaries.length} well="bg-indigo-50 text-indigo-600" accent="text-indigo-600" icon={Users} />
          <StatBlock label={t('partner.active_schemes')} value={schemes.filter(s => s.status === 'active').length} well="bg-emerald-50 text-emerald-600" accent="text-emerald-600" icon={FileText} />
          <StatBlock label={t('partner.total_enrolled')} value={totalEnrolled} well="bg-amber-50 text-amber-600" accent="text-amber-600" icon={Users} />
          <StatBlock label={t('partner.child_stats')} value={children.length} well="bg-rose-50 text-rose-500" accent="text-rose-500" icon={Baby} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Risk Chart */}
          <GlassCard className="p-8 h-[450px]">
            <h3 className="font-bold text-xl text-gray-900 mb-8">{t('partner.pop_risk')}</h3>
            <ResponsiveContainer width="100%" height="75%">
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={RISK_COLORS[index % RISK_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 'bold', color: '#1e293b' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 text-sm font-medium text-gray-600">
              {riskData.map((entry, index) => (
                 <span key={entry.name} className="flex items-center gap-2">
                   <div className="w-3 h-3 rounded-full" style={{ backgroundColor: RISK_COLORS[index] }}></div> 
                   {entry.name}
                 </span>
              ))}
            </div>
          </GlassCard>

          {/* Anemia Chart */}
          <GlassCard className="p-8 h-[450px]">
            <h3 className="font-bold text-xl text-gray-900 mb-8">{t('partner.anemia_stats')}</h3>
            <ResponsiveContainer width="100%" height="75%">
              <BarChart data={anemiaData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={80} tick={{fontSize: 12, fontWeight: 'bold'}} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px' }} />
                <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={30}>
                  {anemiaData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={ANEMIA_COLORS[index % ANEMIA_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="text-center text-sm text-gray-500 mt-4">
              Distribution of Anemia Severity among Beneficiaries
            </div>
          </GlassCard>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <GlassCard className="p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="font-bold text-xl text-gray-900">{t('partner.top_schemes')}</h3>
              <button onClick={() => navigate('/partner/schemes')} className="text-sm text-indigo-600 font-bold uppercase tracking-wide">{t('common.view_all')}</button>
            </div>
            <div className="space-y-4">
              {schemes.sort((a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0)).slice(0, 4).map(scheme => (
                <div key={scheme.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors cursor-pointer" onClick={() => navigate(`/partner/schemes/${scheme.id}`)}>
                  <img src={scheme.heroImage} alt={scheme.title} className="w-16 h-16 object-cover rounded-xl" />
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 text-base">{scheme.title}</h4>
                    <p className="text-xs text-gray-500 font-medium line-clamp-1 mt-1">{scheme.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-indigo-600 text-lg">{isNaN(Number(scheme.enrolledCount)) ? 0 : scheme.enrolledCount}</p>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">{t('schemes.enrolled')}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </RoleLayout>
  );
}
