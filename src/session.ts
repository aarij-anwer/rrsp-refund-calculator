import { emptyForm, type FormValues } from "./components/T4Form";

interface Session {
  form: FormValues;
  target: number;
}

const KEY = "rrsp-form";

/** Restores what was typed in this tab, so visiting the sister site doesn't lose it. */
export function loadSession(): Session {
  const session: Session = { form: { ...emptyForm }, target: 0 };
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    for (const id of Object.keys(emptyForm) as (keyof FormValues)[]) {
      const value = saved.form?.[id];
      if (Number.isFinite(value)) session.form[id] = value;
    }
    if (Number.isFinite(saved.target)) session.target = saved.target;
  } catch {
    // Storage is blocked or unreadable, so start blank.
  }
  return session;
}

export function saveSession(session: Session) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    // Storage is blocked. The page still works, it just won't remember.
  }
}
