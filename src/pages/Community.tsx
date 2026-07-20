import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, MessageSquare, PhoneCall, Send, 
  Heart, Share2, Compass, ShieldAlert, Award
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const Community: React.FC = () => {
  const { 
    volunteers, communityMessages, addCommunityMessage, 
    likeCommunityMessage, locale, t, villages 
  } = useApp();
  
  const [newPost, setNewPost] = useState<string>('');

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    addCommunityMessage(newPost);
    setNewPost('');
  };

  return (
    <div className="w-full max-w-md mx-auto bg-slate-50 dark:bg-slate-950 pb-16 select-none relative">
      
      {/* 1. Header */}
      <div className="mb-6">
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-forest-700 dark:text-emerald-400" />
          <span>{t('communityHub')}</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {locale === 'en' ? 'Collaborate with verified local coordinators and neighbors.' : 'ಪರಿಶೀಲಿಸಿದ ಸ್ವಯಂಸೇವಕರು ಮತ್ತು ನೆರೆಹೊರೆಯವರೊಂದಿಗೆ ಸಂಪರ್ಕದಲ್ಲಿರಿ.'}
        </p>
      </div>

      {/* 2. Volunteers Directory Section */}
      <div className="flex flex-col gap-3 mb-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          {t('verifiedVolunteers')}
        </h3>
        
        {/* Horizontal scroll of volunteers */}
        <div className="flex gap-3.5 overflow-x-auto no-scrollbar py-1">
          {volunteers.map((vol) => (
            <div
              key={vol.id}
              className="flex-shrink-0 w-[180px] bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-2xl shadow-premium flex flex-col items-center text-center gap-2.5"
            >
              <div className="relative">
                <img
                  src={vol.avatarUrl}
                  alt={vol.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                />
                <span className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${
                  vol.isAvailable ? 'bg-emerald-500' : 'bg-slate-350'
                }`} />
              </div>

              <div>
                <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate w-[140px]">
                  {locale === 'en' ? vol.name : vol.kannadaName}
                </h4>
                <span className="text-[9px] font-semibold text-slate-400">
                  📍 {locale === 'en' ? vol.villageName : villages.find(v => v.name === vol.villageName)?.kannadaName || vol.villageName}
                </span>
              </div>

              <div className="flex items-center gap-2 w-full mt-1.5">
                <a
                  href={`tel:${vol.phone}`}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 rounded-xl text-[10px] py-2 font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1 shadow-sm active:scale-95 transition-all"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{t('call')}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Community Success Stories spotlight banner */}
      <div className="bg-gradient-to-tr from-forest-800 to-leafGreen rounded-3xl p-5 text-white shadow-lg mb-6 border border-forest-700">
        <div className="flex items-start justify-between">
          <div className="bg-white/10 px-2.5 py-1 rounded-xl text-[9px] font-extrabold tracking-widest uppercase flex items-center gap-1">
            <Award className="w-3 h-3 text-amber-200" />
            <span>Success Story</span>
          </div>
          <span className="text-[10px] text-emerald-100 font-bold">1d ago</span>
        </div>
        <h4 className="text-sm font-extrabold mt-2.5">
          {locale === 'en' ? 'Conflict Averted in Ragihalli!' : 'ರಾಗಿಹಳ್ಳಿಯಲ್ಲಿ ಯಶಸ್ವಿ ಕಾರ್ಯಾಚರಣೆ!'}
        </h4>
        <p className="text-xs text-emerald-100 mt-1 leading-relaxed">
          {locale === 'en'
            ? 'Early warning alert allowed farmers to deploy battery-powered noise buzzers, redirecting a herd of 4 elephants safely away from crops back into the buffer trench.'
            : 'ಮುನ್ನೆಚ್ಚರಿಕೆ ಆನೆ ಅಲರ್ಟ್‌ನಿಂದಾಗಿ ರೈತರು ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಆನೆಗಳನ್ನು ಗದ್ದೆಗೆ ನುಗ್ಗದಂತೆ ಯಶಸ್ವಿಯಾಗಿ ತಡೆದು ಕಾಡಿನ ಕಡೆಗೆ ಹಿಮ್ಮೆಟ್ಟಿಸಿದ್ದಾರೆ.'}
        </p>
      </div>

      {/* 4. Discussions Feed notice board */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          {t('discussions')}
        </h3>

        {/* Posting box */}
        <form onSubmit={handlePostSubmit} className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-3 shadow-premium flex gap-2.5">
          <input
            type="text"
            placeholder={t('postSomething')}
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            className="flex-grow bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-forest-500 transition-all"
          />
          <button
            type="submit"
            className="w-10 h-10 rounded-xl bg-forest-900 text-white flex items-center justify-center shadow-md active:scale-95 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* List of Messages */}
        <div className="flex flex-col gap-3 mt-1">
          {communityMessages.map((msg) => (
            <motion.div
              key={msg.id}
              className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl p-4 shadow-premium flex gap-3"
            >
              {/* Left Avatar circle */}
              <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-extrabold text-slate-500 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {msg.userName.substring(0, 2).toUpperCase()}
              </div>

              {/* Right content bubble */}
              <div className="flex-grow">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100 leading-none">
                    {msg.userName}
                    <span className="text-[10px] text-slate-400 font-semibold ml-1.5 uppercase">
                      ({locale === 'en' ? msg.userVillage : villages.find(v => v.name === msg.userVillage)?.kannadaName || msg.userVillage})
                    </span>
                  </h4>
                  <span className="text-[9px] font-bold text-slate-400">{msg.time}</span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {msg.content}
                </p>

                {/* Like buttons actions */}
                <div className="flex items-center gap-4 mt-3 border-t border-slate-100 dark:border-slate-800/50 pt-2.5">
                  <button
                    onClick={() => likeCommunityMessage(msg.id)}
                    className={`flex items-center gap-1.5 text-[10px] font-bold transition-all ${
                      msg.isLikedByUser 
                        ? 'text-red-500' 
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${msg.isLikedByUser ? 'fill-red-500 text-red-500' : ''}`} />
                    <span>{msg.likes}</span>
                  </button>
                  
                  <button className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-slate-600">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Reply</span>
                  </button>
                </div>

              </div>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
  );
};
