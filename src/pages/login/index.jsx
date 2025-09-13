import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginLocal, resetStateStatus } from "../../redux/slices/authSlice";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styles from "./styles.module.css";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error } = useSelector((s) => s.auth);

  const emailFromRegister = location.state?.email || "";

  const [form, setForm] = useState({
    email: emailFromRegister,
    password: "",
    remember: true,
  });
  const [showPwd, setShowPwd] = useState(false);
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (emailFromRegister) {
      setForm((f) => ({ ...f, email: emailFromRegister }));
    }
    dispatch(resetStateStatus());
  }, [dispatch, emailFromRegister]);

  const errors = useMemo(() => {
    const e = {};
    if (!form.email.trim()) e.email = "E-Mail ist erforderlich";
    else if (!emailRe.test(form.email)) e.email = "Ungültige E-Mail";
    if (!form.password) e.password = "Passwort ist erforderlich";
    else if (form.password.length < 6) e.password = "Mind. 6 Zeichen";
    return e;
  }, [form]);

  const hasErrors = Object.keys(errors).length > 0;
  const submitting = status === "loading";

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };

  const onBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (hasErrors) return;


    const res = await dispatch(loginLocal({ email: form.email }));
    if (loginLocal.fulfilled.match(res)) {
      navigate("/profile", { replace: true });
    }
  };

  const justRegistered = location.state?.justRegistered;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Einloggen</h1>

        {justRegistered && (
          <div className={styles.info}>Registrierung erfolgreich. Bitte jetzt einloggen.</div>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.group}>
            <label htmlFor="email">E-Mail*</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={onChange}
              onBlur={onBlur}
              className={errors.email && touched.email ? styles.invalid : ""}
              autoComplete="email"
            />
            {errors.email && touched.email && <div className={styles.err}>{errors.email}</div>}
          </div>

          <div className={styles.group}>
            <label htmlFor="password">Passwort*</label>
            <div className={styles.passRow}>
              <input
                id="password"
                name="password"
                type={showPwd ? "text" : "password"}
                placeholder="••••••"
                value={form.password}
                onChange={onChange}
                onBlur={onBlur}
                className={errors.password && touched.password ? styles.invalid : ""}
                autoComplete="current-password"
              />
              <button
                type="button"
                className={styles.toggle}
                onClick={() => setShowPwd((v) => !v)}
                aria-label={showPwd ? "Passwort verbergen" : "Passwort anzeigen"}
              >
                {showPwd ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && touched.password && <div className={styles.err}>{errors.password}</div>}
          </div>

          <div className={styles.checkRow}>
            <input
              id="remember"
              name="remember"
              type="checkbox"
              checked={form.remember}
              onChange={onChange}
              onBlur={onBlur}
            />
            <label htmlFor="remember">Angemeldet bleiben</label>
          </div>

          {error && <div className={styles.serverErr}>{String(error)}</div>}

          <button className={styles.submit} type="submit" disabled={submitting}>
            {submitting ? "Bitte warten…" : "Einloggen"}
          </button>
        </form>

        <p className={styles.meta}>
          Noch kein Konto? <Link to="/register">Registrieren</Link>
        </p>
      </div>
    </div>
  );
}