// Supabase Auth: registration, login, logout, session persistence and account settings.
let currentUser = null;
let authInitializedUserId = null;
let authBusy = false;

const authRoot = () => document.getElementById('authRoot');
const appRoot = () => document.querySelector('.app');

function authMessage(error) {
  const message = (error?.message || '').toLowerCase();
  if (message.includes('invalid login credentials')) return 'The email or password is incorrect.';
  if (message.includes('already registered') || message.includes('user already registered')) return 'An account with this email already exists. Try logging in.';
  if (message.includes('password should be at least')) return 'Your password must contain at least 6 characters.';
  if (message.includes('email not confirmed')) return 'Please confirm your email address before logging in.';
  if (message.includes('rate limit')) return 'Too many attempts. Please wait a little and try again.';
  if (message.includes('failed to fetch') || message.includes('network')) return 'Unable to reach Supabase. Check your internet connection and try again.';
  return error?.message || 'Something went wrong. Please try again.';
}

function renderAuth(mode = 'login', notice = '') {
  if (appRoot()) appRoot().classList.add('hidden');
  authRoot().classList.remove('hidden');
  const isRegister = mode === 'register';
  authRoot().innerHTML = `
    <main class="auth-shell">
      <section class="auth-card">
        <div class="auth-brand"><img src="assets/logo/task-log-logo.svg" alt=""><div><strong>TASK LOG</strong><span>YOUR WORKSPACE</span></div></div>
        <div class="auth-heading"><div class="eyebrow">${isRegister ? 'START ORGANISING' : 'WELCOME BACK'}</div><h1>${isRegister ? 'Create your account.' : 'Sign in to Task Log.'}</h1><p>${isRegister ? 'Set up your personal workspace and get moving.' : 'Your tasks and plans are waiting for you.'}</p></div>
        <div id="authFeedback" class="auth-feedback ${notice ? 'visible' : ''}" role="status">${escapeAuth(notice)}</div>
        <form id="authForm" novalidate>
          ${isRegister ? `<div class="form-group"><label for="authName">Full name</label><input class="field" id="authName" name="fullName" autocomplete="name" maxlength="80" placeholder="Your full name" required></div>` : ''}
          <div class="form-group"><label for="authEmail">Email address</label><input class="field" id="authEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div>
          <div class="form-group"><label for="authPassword">Password</label><input class="field" id="authPassword" name="password" type="password" autocomplete="${isRegister ? 'new-password' : 'current-password'}" minlength="6" placeholder="At least 6 characters" required></div>
          ${isRegister ? `<div class="form-group"><label for="authConfirm">Confirm password</label><input class="field" id="authConfirm" type="password" autocomplete="new-password" placeholder="Enter your password again" required></div>` : ''}
          <button class="primary auth-submit" id="authSubmit" type="submit">${isRegister ? 'Create account' : 'Log in'} <span>→</span></button>
        </form>
        <p class="auth-switch">${isRegister ? 'Already have an account?' : 'New to Task Log?'} <button type="button" id="authSwitch">${isRegister ? 'Log in' : 'Create an account'}</button></p>
        <div class="auth-footnote">Secure sign-in powered by Supabase</div>
      </section>
      <aside class="auth-aside"><div class="auth-aside-mark">✓</div><div class="eyebrow">MAKE ROOM FOR PROGRESS</div><h2>One clear task at a time.</h2><p>Keep your priorities visible, organise the moving pieces, and make steady progress.</p><div class="auth-aside-lines"><span></span><span></span><span></span></div></aside>
    </main>`;
  document.getElementById('authSwitch').onclick = () => renderAuth(isRegister ? 'login' : 'register');
  document.getElementById('authForm').onsubmit = submitAuth;
}

function escapeAuth(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function setAuthFeedback(message, isError = true) {
  const el = document.getElementById('authFeedback');
  if (!el) return;
  el.textContent = message;
  el.className = `auth-feedback visible ${isError ? 'error' : 'success'}`;
}

async function submitAuth(event) {
  event.preventDefault();
  if (authBusy) return;
  const isRegister = !!document.getElementById('authName');
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  const name = isRegister ? document.getElementById('authName').value.trim() : '';
  const confirm = isRegister ? document.getElementById('authConfirm').value : '';
  if (!email || !password || (isRegister && !name)) return setAuthFeedback('Please complete all required fields.');
  if (isRegister && password !== confirm) return setAuthFeedback('Your passwords do not match.');
  if (password.length < 6) return setAuthFeedback('Your password must contain at least 6 characters.');

  const button = document.getElementById('authSubmit');
  authBusy = true; button.disabled = true; button.textContent = isRegister ? 'Creating account…' : 'Signing in…';
  try {
    if (isRegister) {
      const { data, error } = await supabaseClient.auth.signUp({
        email, password,
        options: { data: { full_name: name }, emailRedirectTo: window.location.href.split('#')[0] }
      });
      if (error) throw error;
      if (data.session) await activateUser(data.session.user);
      else renderAuth('login', 'Account created. Check your email for a confirmation link, then log in.');
    } else {
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await activateUser(data.user);
    }
  } catch (error) {
    setAuthFeedback(authMessage(error));
    button.disabled = false;
    button.textContent = isRegister ? 'Create account →' : 'Log in →';
  } finally {
    authBusy = false;
  }
}

async function activateUser(user) {
  if (!user) return;
  currentUser = user;
  authInitializedUserId = user.id;
  authRoot().classList.add('hidden');
  appRoot().classList.remove('hidden');
  try {
    await initializeData(user.id);
    updateAccountIdentity();
    if (typeof startTaskLog === 'function') startTaskLog();
  } catch (error) {
    currentUser = null;
    authInitializedUserId = null;
    appRoot().classList.add('hidden');
    renderAuth('login', `We couldn't load your workspace: ${authMessage(error)}`);
  }
}

function updateAccountIdentity() {
  if (!currentUser) return;
  const name = currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || 'My Workspace';
  const avatar = name.split(/\s+/).filter(Boolean).slice(0,2).map(part => part[0]).join('').toUpperCase();
  const profile = document.querySelector('.profile-mini');
  if (profile) profile.innerHTML = `<div class="avatar">${escapeAuth(avatar)}</div><div><strong>${escapeAuth(name)}</strong><small>${escapeAuth(currentUser.email || '')}</small></div>`;
}

async function logout() {
  const { error } = await supabaseClient.auth.signOut();
  if (error) toast(authMessage(error));
}

async function updateAccountName(name) {
  const { data, error } = await supabaseClient.auth.updateUser({ data: { full_name: name } });
  if (error) throw error;
  const { error: profileError } = await supabaseClient.from('profiles').update({ full_name: name }).eq('id', currentUser.id);
  if (profileError) throw profileError;
  currentUser = data.user;
  updateAccountIdentity();
}

async function updateAccountPassword(password) {
  const { error } = await supabaseClient.auth.updateUser({ password });
  if (error) throw error;
}

function bootAuth() {
  renderAuth('login');
  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT' || !session?.user) {
      currentUser = null;
      authInitializedUserId = null;
      if (appRoot()) appRoot().classList.add('hidden');
      if (authRoot()) renderAuth('login');
      return;
    }
    if (session.user.id !== authInitializedUserId) {
      // Defer UI work outside the auth event callback to avoid locking the auth client.
      setTimeout(() => activateUser(session.user).catch(error => renderAuth('login', authMessage(error))), 0);
    }
  });
  supabaseClient.auth.getSession().then(({ data, error }) => {
    if (error) return renderAuth('login', authMessage(error));
    if (data.session?.user) return activateUser(data.session.user);
  }).catch(error => renderAuth('login', authMessage(error)));
}

document.addEventListener('DOMContentLoaded', bootAuth);
