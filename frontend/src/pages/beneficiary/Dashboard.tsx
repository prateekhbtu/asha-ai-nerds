import { useStore } from '../../store/useStore';
import SOSButton from '../../components/SOSButton';
import { Pill, Gift, Apple, BookOpen, QrCode, ArrowUpRight, Calendar, AlertCircle, Baby, Syringe, Heart, Stethoscope, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { calculateCycleInsights } from '../../utils/healthCalculators';
import { useState, useEffect } from 'react';
import { RoleLayout } from '../../components/layout/RoleLayout';
import { GlassCard } from '../../components/ui/GlassCard';
import { format, addDays } from 'date-fns';
import { useTranslation } from '../../hooks/useTranslation';

export default function BeneficiaryDashboard() {
  const { currentUser, beneficiaries, ensureBeneficiaryProfile, children, enrollments, schemes } = useStore();
  const navigate = useNavigate();
  const [ifaTaken, setIfaTaken] = useState(false);
  const { t } = useTranslation();
  
  useEffect(() => {
    if (currentUser && currentUser.role === 'beneficiary') {
      const exists = beneficiaries.find(b => b.userId === currentUser.id);
      if (!exists) {
        ensureBeneficiaryProfile(currentUser.id, currentUser.name);
      }
    }
  }, [currentUser, beneficiaries, ensureBeneficiaryProfile]);

  const profile = beneficiaries.find(b => b.userId === currentUser?.id);
  
  if (!profile && currentUser) return <div className="p-10 text-center">{t('common.loading')}</div>;
  if (!profile) return null;

  const insights = profile.lastPeriodDate 
    ? calculateCycleInsights(profile.lastPeriodDate) 
    : null;

  const isProfileIncomplete = !profile.weight || !profile.height || !profile.bloodGroup;
  const myChildren = children.filter(c => c.beneficiaryId === profile.id);

  // Get Active Enrollments
  const myEnrollments = enrollments
    .filter(e => e.beneficiaryId === profile.id && e.status === 'active')
    .map(e => schemes.find(s => s.id === e.schemeId))
    .filter(Boolean);

  const StatusCard = ({ gradient, eyebrow, big, sub, icon: Icon, onClick }: any) => (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} p-7 sm:p-8 text-white shadow-lg cursor-pointer hover:-translate-y-0.5 transition-transform`}
    >
      <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/10" />
      <div className="relative z-10">
        <p className="text-[11px] font-bold tracking-widest uppercase opacity-80 mb-3">{eyebrow}</p>
        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-1.5">{big}</h2>
        <p className="font-medium opacity-90">{sub}</p>
      </div>
      <div className="absolute right-6 bottom-6 w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
        <Icon className="w-7 h-7" />
      </div>
    </div>
  );

  const renderStatusCard = () => {
    if (!insights) {
      return (
        <StatusCard
          gradient="from-rose-400 to-pink-500"
          eyebrow="Get Started"
          big={t('dash.setup')}
          sub={t('dash.setup_desc')}
          icon={Calendar}
          onClick={() => navigate('/beneficiary/tracker')}
        />
      );
    }

    if (profile.userType === 'girl') {
      return (
        <StatusCard
          gradient="from-rose-400 to-pink-500"
          eyebrow="Cycle Status"
          big={`${insights.daysToNextPeriod} Days`}
          sub={`to next period (${insights.nextPeriod})`}
          icon={Heart}
          onClick={() => navigate('/beneficiary/tracker')}
        />
      );
    }

    if (profile.userType === 'pregnant') {
      return (
        <StatusCard
          gradient="from-violet-400 to-fuchsia-500"
          eyebrow="Pregnancy Progress"
          big={`${insights.pregnancyWeek} Weeks`}
          sub={`Due Date: ${insights.edd}`}
          icon={Baby}
          onClick={() => navigate('/beneficiary/tracker')}
        />
      );
    }

    if (profile.userType === 'mother') {
      const nextVaccine = format(addDays(new Date(), 14), 'dd MMM');
      return (
        <StatusCard
          gradient="from-emerald-400 to-teal-500"
          eyebrow="Child Health"
          big="Vaccine Due"
          sub={`Polio Dose 2 on ${nextVaccine}`}
          icon={Syringe}
          onClick={() => navigate('/beneficiary/schemes')}
        />
      );
    }
  };

  const MenuCard = ({ title, icon: Icon, well, onClick, subtext }: any) => (
    <div
      onClick={onClick}
      className="p-6 rounded-3xl bg-white border border-black/5 text-gray-900 cursor-pointer transition-shadow hover:shadow-lg shadow-sm relative overflow-hidden group"
    >
      <div className="flex justify-between items-start mb-8">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${well}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="w-9 h-9 rounded-full bg-rose-500 text-white flex items-center justify-center translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all">
          <ArrowUpRight size={18} />
        </div>
      </div>

      <div>
        <p className="text-[11px] font-bold tracking-widest text-gray-400 uppercase mb-1.5">{subtext}</p>
        <h3 className="text-xl font-semibold leading-tight tracking-tight">{title}</h3>
      </div>
    </div>
  );

  return (
    <RoleLayout role="beneficiary" title={`${t('dash.welcome')}, ${profile.name.split(' ')[0]}`}>
      <div className="space-y-6">
        
        {isProfileIncomplete && (
          <div
            onClick={() => navigate('/beneficiary/card')}
            className="bg-gradient-to-br from-indigo-500 to-violet-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-200 cursor-pointer hover:-translate-y-0.5 transition-transform flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center animate-pulse shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{t('dash.complete_profile')}</h3>
              <p className="text-indigo-100 text-sm">{t('dash.complete_profile_desc')}</p>
            </div>
            <div className="bg-white text-indigo-600 px-4 py-2 rounded-full text-xs font-bold shrink-0">
              {t('dash.update')}
            </div>
          </div>
        )}

        {renderStatusCard()}

        {/* Active Schemes Widget */}
        {myEnrollments.length > 0 && (
          <div
            onClick={() => navigate('/beneficiary/schemes')}
            className="bg-white p-6 rounded-3xl border border-black/5 shadow-sm cursor-pointer hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg text-gray-900 flex items-center gap-2">
                <CheckCircle2 className="text-emerald-600 w-5 h-5" /> Active Benefits
              </h3>
              <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full">
                {myEnrollments.length} Active
              </span>
            </div>
            <div className="space-y-3">
              {myEnrollments.slice(0, 2).map((scheme: any) => (
                <div key={scheme.id} className="flex items-center gap-3 p-3 bg-[#f0f0ee] rounded-2xl">
                  <img src={scheme.heroImage} className="w-10 h-10 rounded-xl object-cover" alt="" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-900 truncate">{scheme.title}</p>
                    <p className="text-xs text-gray-500 truncate">{scheme.provider}</p>
                  </div>
                </div>
              ))}
              {myEnrollments.length > 2 && (
                <p className="text-center text-xs text-gray-400 font-bold">
                  + {myEnrollments.length - 2} more
                </p>
              )}
            </div>
          </div>
        )}

        {/* Children's Health Section (For Mothers) */}
        {profile.userType === 'mother' && myChildren.length > 0 && (
          <section>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 px-1">My Children</h3>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {myChildren.map(child => (
                <GlassCard key={child.id} className="p-4 min-w-[200px] flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-xl">
                    {child.gender === 'female' ? '👧' : '👦'}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{child.name}</h4>
                    <p className="text-xs text-gray-500">Healthy</p>
                  </div>
                </GlassCard>
              ))}
            </div>
          </section>
        )}

        {/* Medications Reminder (If any) */}
        {profile.currentMedications && (
          <GlassCard className="p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center text-amber-600 shrink-0">
                <Stethoscope size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Medications</h3>
                <p className="text-sm text-gray-500 mt-1">{profile.currentMedications}</p>
              </div>
            </div>
          </GlassCard>
        )}

        <GlassCard className="p-6 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-xl text-gray-900 tracking-tight">{t('dash.ifa')}</h3>
            <p className="text-gray-500">{t('dash.ifa_desc')}</p>
          </div>
          <button
            onClick={() => setIfaTaken(!ifaTaken)}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${ifaTaken ? 'bg-emerald-500 text-white' : 'bg-[#EDEDED] text-gray-400'}`}
          >
            <Pill size={24} />
          </button>
        </GlassCard>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MenuCard
            title={t('menu.benefits')}
            subtext={t('menu.benefits_sub')}
            icon={Gift}
            well="bg-indigo-50 text-indigo-600"
            onClick={() => navigate('/beneficiary/schemes')}
          />
          <MenuCard
            title={t('menu.nutrition')}
            subtext={t('menu.nutrition_sub')}
            icon={Apple}
            well="bg-emerald-50 text-emerald-600"
            onClick={() => navigate('/beneficiary/nutrition')}
          />
          <MenuCard
            title={t('menu.education')}
            subtext={t('menu.education_sub')}
            icon={BookOpen}
            well="bg-amber-50 text-amber-600"
            onClick={() => navigate('/beneficiary/education')}
          />
           <MenuCard
            title={t('menu.card')}
            subtext={t('menu.card_sub')}
            icon={QrCode}
            well="bg-rose-50 text-rose-600"
            onClick={() => navigate('/beneficiary/card')}
          />
        </div>

        <section className="pt-4 pb-20">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 text-center tracking-tight">{t('dash.emergency')}</h2>
          <SOSButton beneficiaryId={profile.id} />
        </section>
      </div>
    </RoleLayout>
  );
}
