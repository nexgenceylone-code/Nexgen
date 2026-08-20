import { auth } from './firebase';

export async function authFetch(url: string, options: RequestInit = {}) {
  const user = auth.currentUser;
  options.headers = {
    ...options.headers,
    'X-Workspace-Mode': localStorage.getItem('workspaceMode') || 'DEMO'
  };
  if (user) {
    const token = await user.getIdToken();
    options.headers = {
      ...options.headers,
      'Authorization': `Bearer ${token}`
    };
  }
  return fetch(url, options);
}

export async function safeParseJson(res: Response): Promise<any> {
  if (!res) return null;
  const contentType = res.headers.get("content-type");
  if (!res.ok || (contentType && !contentType.includes("application/json") && !contentType.includes("text/json"))) {
    return null;
  }
  try {
    const text = await res.text();
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
}

