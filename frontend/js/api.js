// Small fetch wrapper — sends the JWT cookie automatically, throws on error.
async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

// Loads the current user (or null) and renders the shared navbar into #navbar.
async function initNav(activePage) {
  const el = document.getElementById('navbar');
  if (!el) return null;
  let user = null;
  try {
    const data = await api('/auth/me');
    user = data.user;
  } catch (e) {
    user = null;
  }

  const links = [];
  if (user) {
    links.push({ href: '/index.html', label: 'Courses', key: 'courses' });
    if (user.role === 'student') links.push({ href: '/dashboard-student.html', label: 'My learning', key: 'dashboard' });
    if (user.role === 'instructor') links.push({ href: '/dashboard-instructor.html', label: 'Teaching', key: 'dashboard' });
    if (user.role === 'admin') links.push({ href: '/dashboard-admin.html', label: 'Admin', key: 'dashboard' });
  }

  el.innerHTML = `
    <a class="brand" href="/index.html">EduSpark</a>
    <nav>
      ${links.map(l => `<a href="${l.href}" class="${activePage === l.key ? 'active' : ''}">${l.label}</a>`).join('')}
    </nav>
    <div class="user-pill">
      ${user
        ? `<span class="role-badge">${user.role}</span><span>${user.name}</span><a href="#" id="logoutLink" class="btn secondary" style="padding:6px 12px;">Log out</a>`
        : `<a href="/login.html" class="btn secondary" style="padding:6px 12px;">Log in</a><a href="/register.html" class="btn" style="padding:6px 12px;">Sign up</a>`
      }
    </div>
  `;

  const logoutLink = document.getElementById('logoutLink');
  if (logoutLink) {
    logoutLink.addEventListener('click', async (e) => {
      e.preventDefault();
      await api('/auth/logout', { method: 'POST' });
      window.location.href = '/login.html';
    });
  }
  return user;
}

// Redirects to login if not authenticated; optionally enforces a role.
async function requireUser(allowedRoles) {
  try {
    const { user } = await api('/auth/me');
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      window.location.href = '/index.html';
      return null;
    }
    return user;
  } catch (e) {
    window.location.href = '/login.html';
    return null;
  }
}
