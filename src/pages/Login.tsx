import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from 'konsta/react';
import Button from '@mui/material/Button';
import { neutralCtaButtonClassName } from '../components/form/formFieldStyles';
import { FLAT_NAVBAR_CLASS, FLAT_NAVBAR_COLORS } from '../components/konsta/konstaFlatNavbar';
import { AppFormStack, AppFormTextField } from '../components/mui/AppForm';
import { AddToHomeScreenBanner } from '../components/AddToHomeScreenBanner';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useI18n } from '../i18n/I18nProvider';
import { isAppLocale, LOCALE_STORAGE_KEY } from '../i18n/translate';
import { supabase } from '../lib/supabase';

const Login = () => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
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

      const { data: users, error: userCheckError } = await supabase
        .from('users')
        .select('id, email')
        .eq('email', email)
        .limit(1);

      if (userCheckError) throw userCheckError;

      if (users && users.length > 0) {
        if (users[0].id !== authData.user!.id) {
          const { error: updateError } = await supabase
            .from('users')
            .update({ id: authData.user!.id })
            .eq('email', email);

          if (updateError) throw updateError;
        }
      } else {
        const { error: createError } = await supabase.from('users').insert({
          id: authData.user!.id,
          email: authData.user!.email,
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

      navigate('/', { replace: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('login.invalidCredentials');
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-secondary">
      <AddToHomeScreenBanner />
      <Navbar
        className={FLAT_NAVBAR_CLASS}
        colors={FLAT_NAVBAR_COLORS}
        outline
        centerTitle={false}
        innerClassName="!items-center !min-h-16"
        titleClassName="!opacity-100"
        title={t('login.title')}
        right={<LanguageSwitcher />}
      />
      <main className="px-4 pt-4">
        <form onSubmit={handleSubmit} className="mx-auto max-w-md">
          <AppFormStack>
            <AppFormTextField
              id="login-email"
              name="email"
              type="email"
              label={t('common.email')}
              placeholder={t('login.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <AppFormTextField
              id="login-password"
              name="password"
              type="password"
              label={t('login.password')}
              placeholder={t('login.passwordPlaceholder')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </AppFormStack>
          {error ? <p className="mt-4 text-center text-sm text-danger">{error}</p> : null}
          <Button
            fullWidth
            size="large"
            variant="outlined"
            type="submit"
            disabled={loading}
            className={`!mt-6 !normal-case ${neutralCtaButtonClassName} !min-h-11`}
          >
            {loading ? t('login.submitting') : t('login.submit')}
          </Button>
          <p className="mt-6 text-center text-sm text-secondary">{t('login.noAccount')}</p>
        </form>
      </main>
    </div>
  );
};

export default Login;