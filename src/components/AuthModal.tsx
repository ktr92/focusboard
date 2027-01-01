import { useEffect, useRef, useState } from "react";
import { useBoardStore } from "../store/useBoardStore";
import { supabase } from "../lib/supabaseClient";

export function AuthModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isAuthModalOpen = useBoardStore((state) => state.isAuthModalOpen);
  const closeAuthModal = useBoardStore((state) => state.closeAuthModal);
  const userId = useBoardStore((state) => state.userId);
  const userEmail = useBoardStore((state) => state.userEmail);

  const [inputEmail, setInputEmail] = useState("");
  const [inputPassword, setInputPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleCloseModal(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) {
      closeAuthModal();
    }
  }

  async function handleFormSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    const email = String(formData.get("email")).trim();
    const password = String(formData.get("password")).trim();

    if (!email || !password) return;

    try {
      if (mode === "login") {
        const { error: err } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (err) {
          setError(err.message);
          setLoading(false);
           return;
        }
      }
      if (mode === "register") {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
        });
        if (err) {
          setError(err.message);
          setLoading(false);
           return;
        }
      }

      closeAuthModal();
      setInputEmail("");
      setInputPassword("");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleChangeMode() {
    setError(null);
    setMode(mode === "login" ? "register" : "login");
  }

  useEffect(() => {
    if (isAuthModalOpen) {
      if (!dialogRef.current?.open) {
        dialogRef.current?.showModal();
      }
    } else {
      if (dialogRef.current?.open) {
        dialogRef.current?.close();
      }
    }
  }, [isAuthModalOpen]);

  async function handleRemoveAccount() {
    if (window.confirm("Удалить аккаут безвозвратно?")) {
      const { error: rpcError } = await supabase.rpc("delete_own_account");
      if (rpcError) {
       return;
      }
      await supabase.auth.signOut();
      closeAuthModal();
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    closeAuthModal();
  }

  return (
    <>
      <dialog
        id="authDialog"
        ref={dialogRef}
        onClick={handleCloseModal}
        onClose={closeAuthModal}
      >
        {/* Состояние 1: пользователь не авторизован (userId === null) */}
        {userId === null && (
          <form className="dialog-body" onSubmit={handleFormSubmit}>
            <div className="dialog-head">
              <h2>{mode === "login" ? "Вход в аккаунт" : "Регистрация"}</h2>
              <button
                type="button"
                className="btn btn--sm"
                aria-label="Закрыть"
                onClick={closeAuthModal}
              >
                ✕
              </button>
            </div>

            <div className="field">
              <label htmlFor="authEmail">Email *</label>
              <input
                id="authEmail"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                value={inputEmail}
                onChange={(e) => setInputEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="authPassword">Пароль *</label>
              <input
                id="authPassword"
                name="password"
                type="password"
                required
                minLength={6}
                placeholder="Минимум 6 символов"
                value={inputPassword}
                onChange={(e) => setInputPassword(e.target.value)}
              />
            </div>

            <p className="field-error">{error ?? ""}</p>

            <div className="dialog-foot">
              <button
                type="button"
                className="btn btn--sm"
                onClick={handleChangeMode}
              >
                {mode === "login"
                  ? "Нет аккаунта? Регистрация"
                  : "Уже есть аккаунт? Войти"}
              </button>

              <button
                type="submit"
                className="btn btn--primary"
                disabled={loading}
              >
                {mode === "login" ? "Войти" : "Регистрация"}
              </button>
            </div>
          </form>
        )}

        {/* Состояние 2: пользователь авторизован (userId !== null) */}
        {userId !== null && (
          <div className="dialog-body">
            <div className="dialog-head">
              <h2>Профиль</h2>
              <button
                type="button"
                className="btn btn--sm"
                aria-label="Закрыть"
                onClick={closeAuthModal}
              >
                ✕
              </button>
            </div>

            <div className="field">
              <label>Вы вошли как</label>
              <div>{userEmail}</div>
            </div>

            <div className="dialog-foot">
              <button
                type="button"
                className="btn btn--sm"
                onClick={handleRemoveAccount}
                style={{ color: "var(--danger, #ef4444)" }}
              >
                Удалить аккаунт
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleLogout}
              >
                Выйти
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
