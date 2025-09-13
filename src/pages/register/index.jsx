import { useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { register, resetStateStatus } from "../../redux/slices/authSlice";
import { useNavigate, Link } from "react-router-dom";
import styles from "./styles.module.css";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { registerStatus, registerError } = useSelector((s) => s.auth);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    accept: false,
  });
  const [showPwd, setShowPwd] = useState(false);
  const [showPwd2, setShowPwd2] = useState(false);
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => {
    const e = {};
    if (!form.name.trim()) e.name = "Name ist erforderlich";
    if (!form.email.trim()) e.email = "E-Mail ist erforderlich";
    else if (!emailRe.test(form.email)) e.email = "Ungültige E-Mail";

    if (!form.password) e.password = "Passwort ist erforderlich";
    else if (form.password.length < 6) e.password = "Mind. 6 Zeichen";

    if (!form.confirm) e.confirm = "Bitte wiederholen";
    else if (form.confirm !== form.password) e.confirm = "Passwörter stimmen nicht überein";

    if (!form.accept) e.accept = "Bitte AGB/Daten­schutz akzeptieren";
    return e;
  }, [form]);

  const hasErrors = Object.keys(errors).length > 0;
  const submitting = registerStatus === "loading";

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };

  const onBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, confirm: true, accept: true });

    if (hasErrors) return;


    const payload = { name: form.name.trim(), email: form.email.trim(), password: form.password };
    const res = await dispatch(register(payload));

    if (register.fulfilled.match(res)) {
      dispatch(resetStateStatus());
      navigate("/login", { replace: true, state: { justRegistered: true, email: form.email } });
    }
  };


  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Registrieren</h1>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.group}>
            <label htmlFor="name">Name*</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Dein Name"
              value={form.name}
              onChange={onChange}
              onBlur={onBlur}
              className={errors.name && touched.name ? styles.invalid : ""}
              autoComplete="name"
            />
            {errors.name && touched.name && <div className={styles.err}>{errors.name}</div>}
          </div>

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
                autoComplete="new-password"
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


          <div className={styles.group}>
            <label htmlFor="confirm">Passwort wiederholen*</label>
            <div className={styles.passRow}>
              <input
                id="confirm"
                name="confirm"
                type={showPwd2 ? "text" : "password"}
                placeholder="••••••"
                value={form.confirm}
                onChange={onChange}
                onBlur={onBlur}
                className={errors.confirm && touched.confirm ? styles.invalid : ""}
                autoComplete="new-password"
              />
              <button
                type="button"
                className={styles.toggle}
                onClick={() => setShowPwd2((v) => !v)}
                aria-label={showPwd2 ? "Passwort verbergen" : "Passwort anzeigen"}
              >
                {showPwd2 ? "Hide" : "Show"}
              </button>
            </div>
            {errors.confirm && touched.confirm && <div className={styles.err}>{errors.confirm}</div>}
          </div>


          <div className={styles.checkRow}>
            <input
              id="accept"
              name="accept"
              type="checkbox"
              checked={form.accept}
              onChange={onChange}
              onBlur={onBlur}
            />
            <label htmlFor="accept">
              Ich akzeptiere die Nutzungsbedingungen und die Datenschutzerklärung
            </label>
          </div>
          {errors.accept && touched.accept && <div className={styles.err}>{errors.accept}</div>}


          {registerError && <div className={styles.serverErr}>{registerError}</div>}

          <button className={styles.submit} type="submit" disabled={submitting}>
            {submitting ? "Bitte warten…" : "Konto erstellen"}
          </button>
        </form>

        <p className={styles.meta}>
          Bereits ein Konto? <Link to="/login">Einloggen</Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;