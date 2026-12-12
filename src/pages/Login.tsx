import React, { useState } from 'react';
import { Lock, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useI18n } from '../i18n/I18nProvider';
import { isAppLocale, LOCALE_STORAGE_KEY } from '../i18n/translate';
import { supabase } from '../lib/supabase';

const Login = () => {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      // Check if user exists by email
      const { data: users, error: userCheckError } = await supabase
        .from('users')
        .select('id, email')
        .eq('email', email)
        .limit(1);

      if (userCheckError) throw userCheckError;

      if (users && users.length > 0) {
        // User exists, ensure ID matches
        if (users[0].id !== authData.user!.id) {
          // Update user ID to match auth ID
          const { error: updateError } = await supabase
            .from('users')
            .update({ id: authData.user!.id })
            .eq('email', email);
          
          if (updateError) throw updateError;
        }
      } else {
        // User doesn't exist, create new user
        const { error: createError } = await supabase
          .from('users')
          .insert({
            id: authData.user!.id,
            email: authData.user!.email
          });

        if (createError) throw createError;
      }

      const storedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isAppLocale(storedLocale)) {
        await supabase
          .from('users')
          .update({ preferred_language: storedLocale })
          .eq('id', authData.user!.id);
      }

      // Force a page reload to ensure all states are updated
      window.location.href = '/';
    } catch (error: any) {
      setError(error.message || t('login.invalidCredentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen h-full flex-col bg-secondary">
      <header className="absolute right-0 top-0 z-10 flex items-center px-4 py-3 md:px-8">
        <LanguageSwitcher />
      </header>
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
      <div className="c3-card w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <Lock className="h-10 w-10 text-accent" aria-hidden />
        </div>
        <h2 className="text-center text-xl font-semibold text-primary mb-6">{t('login.title')}</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              <span className="flex items-center">
                <User className="w-4 h-4 mr-2 text-secondary" />
                {t('common.email')}
              </span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-11 border border-weak rounded-sm px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t('login.emailPlaceholder')}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-primary mb-1">
              <span className="flex items-center">
                <Lock className="w-4 h-4 mr-2 text-secondary" />
                {t('login.password')}
              </span>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-11 border border-weak rounded-sm px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t('login.passwordPlaceholder')}
              required
            />
          </div>

          {error ? <div className="text-danger text-sm text-center">{error}</div> : null}

          <button
            type="submit"
            disabled={loading}
            className={`w-full min-h-11 rounded-sm px-4 py-2.5 text-sm font-medium text-inverse bg-accent hover:bg-accent-hover transition-colors ${
              loading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {loading ? t('login.submitting') : t('login.submit')}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-secondary">{t('login.noAccount')}</p>
      </div>
      </div>
    </div>
  );
};

export default Login;