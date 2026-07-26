import { useNavigate } from 'react-router-dom';
import { UserCircle2, Stethoscope, Building2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from '../../hooks/useTranslation';

function Logo({ size = 18, fill = 'rgb(84, 84, 84)' }: { size?: number; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" aria-hidden="true">
      <path
        fill={fill}
        d="M 160 88 L 194 34 L 216 0 L 256 0 L 256 40 L 221.5 93.5 L 200 128 L 256 128 L 256 256 L 96 256 L 96 168 L 64.246 220 L 40 256 L 0 256 L 0 216 L 34 162 L 56 128 L 0 128 L 0 0 L 160 0 Z"
      />
    </svg>
  );
}

export default function RoleSelection() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSelectRole = (role: string) => {
    navigate(`/login?role=${role}`);
  };

  const roles = [
    {
      key: 'beneficiary',
      icon: <UserCircle2 size={28} />,
      title: t('auth.beneficiary'),
      desc: t('auth.beneficiary_desc'),
      well: 'bg-rose-50 text-rose-500',
      arrow: 'bg-rose-500',
      glow: 'group-hover:shadow-rose-100',
    },
    {
      key: 'asha_worker',
      icon: <Stethoscope size={28} />,
      title: t('auth.asha'),
      desc: t('auth.asha_desc'),
      well: 'bg-emerald-50 text-emerald-600',
      arrow: 'bg-emerald-500',
      glow: 'group-hover:shadow-emerald-100',
    },
    {
      key: 'partner',
      icon: <Building2 size={28} />,
      title: t('auth.partner'),
      desc: t('auth.partner_desc'),
      well: 'bg-indigo-50 text-indigo-600',
      arrow: 'bg-indigo-500',
      glow: 'group-hover:shadow-indigo-100',
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f0f0ee] text-gray-900 font-sans p-6 flex flex-col items-center justify-center">
      {/* Ambient blobs */}
      <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-rose-200/40 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-indigo-200/40 blur-3xl animate-blob animation-delay-2000" />

      <div className="relative max-w-4xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#EDEDED] mb-6">
            <Logo size={22} />
          </div>
          <h1 className="text-3xl md:text-5xl font-semibold mb-3 tracking-tight text-gray-900">
            {t('auth.who_are_you')}
          </h1>
          <p className="text-base md:text-lg text-gray-500">{t('auth.select_role')}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {roles.map((r, i) => (
            <motion.button
              key={r.key}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -8 }}
              onClick={() => handleSelectRole(r.key)}
              className={`bg-white border border-black/5 p-7 rounded-3xl text-left h-72 flex flex-col justify-between group shadow-sm hover:shadow-xl transition-shadow ${r.glow}`}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${r.well}`}>
                {r.icon}
              </div>
              <div>
                <h3 className="text-xl font-semibold tracking-tight mb-1.5 text-gray-900">{r.title}</h3>
                <p className="text-[13px] text-gray-500 leading-relaxed">{r.desc}</p>
              </div>
              <div className="flex justify-end">
                <div
                  className={`w-11 h-11 rounded-full ${r.arrow} text-white flex items-center justify-center translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300`}
                >
                  <ArrowRight size={20} />
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        <button
          onClick={() => navigate('/')}
          className="mt-10 mx-auto block text-gray-400 font-medium hover:text-gray-900 transition-colors"
        >
          {t('common.back')}
        </button>
      </div>
    </div>
  );
}
