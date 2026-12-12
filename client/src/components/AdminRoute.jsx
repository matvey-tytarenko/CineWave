import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ADMIN_EMAIL, isAdminUser } from '../utils/admin';
import { Loading } from './States';

export default function AdminRoute({ children }) {
  const { user, loading, resendVerificationEmail, refreshUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const resend = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await resendVerificationEmail();
      setNotice('Письмо отправлено. Проверьте входящие, спам и промоакции.');
    } catch (e) {
      setError(e.code === 'auth/too-many-requests'
        ? 'Слишком много попыток. Подождите немного и попробуйте снова.'
        : e.message || 'Не удалось отправить письмо. Попробуйте позже.');
    } finally {
      setBusy(false);
    }
  };

  const checkVerification = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const verified = await refreshUser();
      setNotice(verified ? 'Почта подтверждена.' : 'Firebase пока не видит подтверждение. Сначала откройте ссылку из письма.');
    } catch (e) {
      setError(e.message || 'Не удалось проверить статус. Попробуйте снова.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loading label="Проверяем доступ…" />;
  if (!user) return <Navigate to={`/auth?returnTo=${encodeURIComponent('/admin')}`} replace />;

  if (user.email?.toLowerCase() === ADMIN_EMAIL && !user.emailVerified) {
    return <main className="page-shell">
      <div className="page-kicker">НУЖНО ПОДТВЕРЖДЕНИЕ</div>
      <h1>Проверьте <em>почту.</em></h1>
      <p className="page-subtitle">Подтвердите адрес {ADMIN_EMAIL} по ссылке из письма Firebase, чтобы открыть панель администратора.</p>
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
      <div className="auth-actions">
        <button className="primary-button" type="button" disabled={busy} onClick={resend}>
          {busy ? 'Подождите…' : 'Отправить письмо ещё раз'}
        </button>
        <button className="outline-button" type="button" disabled={busy} onClick={checkVerification}>
          Я подтвердил — проверить
        </button>
      </div>
      <Link className="outline-button" to="/">На главную</Link>
    </main>;
  }

  if (!isAdminUser(user)) return <main className="page-shell">
    <div className="page-kicker">ДОСТУП ЗАКРЫТ</div>
    <h1>Только для <em>администратора.</em></h1>
    <p className="page-subtitle">У аккаунта {user.email} нет прав администратора.</p>
    <Link className="outline-button" to="/">На главную</Link>
  </main>;

  return children;
}
