import React, { useEffect, useMemo, useState } from "react";
import { db, configured } from "./supabase";
import {
  LogIn,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  FileText,
  Image,
  Layers,
  Settings,
  Users,
  Save,
  Plus,
  X,
  ExternalLink,
  KeyRound,
  Mail
} from "lucide-react";

const TABLES = [
  { id: "applications", label: "விண்ணப்பங்கள்", icon: Users, fixed: true },
  { id: "velan_site_categories", label: "பிரிவுகள்", icon: Layers },
  { id: "velan_site_pages", label: "பக்கங்கள்", icon: FileText },
  { id: "velan_site_media", label: "புகைப்படங்கள் / வீடியோக்கள்", icon: Image },
  { id: "velan_site_settings", label: "Website Settings", icon: Settings }
];

const STATUSES = [
  "received",
  "processing",
  "waiting",
  "shortlisted",
  "online_audition",
  "live_audition",
  "selected",
  "rejected",
  "on_hold"
];

const STATUS_LABELS = {
  received: "பெறப்பட்டது",
  processing: "பரிசீலனையில்",
  waiting: "காத்திருப்பு",
  shortlisted: "Shortlisted",
  online_audition: "Online Audition",
  live_audition: "Live Audition",
  selected: "தேர்வு",
  rejected: "நிராகரிப்பு",
  on_hold: "On Hold"
};

export default function Admin() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [tab, setTab] = useState("applications");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  const [selected, setSelected] = useState(null);
  const [jsonText, setJsonText] = useState("");
  const [creating, setCreating] = useState(false);

  // Password recovery states
  const [recoveryMode, setRecoveryMode] = useState(
    window.location.hash.includes("type=recovery") ||
    new URLSearchParams(window.location.search).get("type") === "recovery"
  );

  const [forgotMode, setForgotMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  const [recoveryEmailSent, setRecoveryEmailSent] = useState(false);

  const verifyAdmin = async (user) => {
    if (!user) {
      setSession(null);
      return false;
    }

    const { data, error: checkError } = await db
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (checkError || !data) {
      await db.auth.signOut();
      setSession(null);
      setError("இந்தக் கணக்கிற்கு Admin அனுமதி இல்லை.");
      return false;
    }

    setSession(user);
    setError("");
    return true;
  };

  // Authentication and recovery session handling
  useEffect(() => {
    if (!configured) {
      setChecking(false);
      setError("Supabase இணைப்பு அமைக்கப்படவில்லை.");
      return;
    }

    let alive = true;

    const isRecovery =
      window.location.hash.includes("type=recovery") ||
      new URLSearchParams(window.location.search).get("type") === "recovery";

    if (isRecovery) {
      setRecoveryMode(true);
    }

    const { data: listener } = db.auth.onAuthStateChange(
      async (event, nextSession) => {
        if (!alive) return;

        if (event === "PASSWORD_RECOVERY") {
          setRecoveryMode(true);
          setForgotMode(false);
          setChecking(false);
          setSession(null);
          setError("");
          return;
        }

        if (event === "SIGNED_OUT") {
          setSession(null);
          return;
        }

        if (
          event === "SIGNED_IN" &&
          !recoveryMode &&
          !isRecovery &&
          nextSession?.user
        ) {
          await verifyAdmin(nextSession.user);
        }
      }
    );

    db.auth.getSession().then(async ({ data, error: sessionError }) => {
      if (!alive) return;

      if (sessionError) {
        setError(sessionError.message);
      }

      if (isRecovery) {
        setRecoveryMode(true);
      } else {
        await verifyAdmin(data.session?.user || null);
      }

      if (alive) {
        setChecking(false);
      }
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadRows = async () => {
    if (!session) return;

    setLoading(true);
    setError("");

    const table = tab;

    let request = db.from(table).select("*").limit(250);

    if (table === "applications") {
      request = request.order("created_at", { ascending: false });
    } else if (table === "velan_site_media") {
      request = request.order("sort_order", { ascending: true });
    }

    const { data, error: loadError } = await request;

    if (loadError) {
      setError(`${table}: ${loadError.message}`);
    } else {
      setRows(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadRows();
  }, [session, tab]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) return rows;

    return rows.filter(row =>
      JSON.stringify(row).toLowerCase().includes(q)
    );
  }, [rows, query]);

  // Admin login
  const login = async (e) => {
    e.preventDefault();

    setBusy(true);
    setError("");

    const { data, error: loginError } =
      await db.auth.signInWithPassword({
        email: email.trim(),
        password
      });

    if (loginError) {
      setError("Login விவரங்கள் சரியில்லை. மீண்டும் சரிபார்க்கவும்.");
    } else {
      await verifyAdmin(data.user);
    }

    setBusy(false);
  };

  // Send password recovery email
  const sendPasswordReset = async (e) => {
    e.preventDefault();

    setBusy(true);
    setError("");
    setResetMessage("");

    if (!email.trim()) {
      setError("உங்கள் Admin Email ID-ஐ உள்ளிடவும்.");
      setBusy(false);
      return;
    }

    const redirectUrl = `${window.location.origin}/admin`;

    const { error: recoveryError } =
      await db.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirectUrl
      });

    if (recoveryError) {
      setError(recoveryError.message);
    } else {
      setRecoveryEmailSent(true);
      setResetMessage(
        "Password Reset Link உங்கள் Email-க்கு அனுப்பப்பட்டுள்ளது. Email Inbox-ஐ சரிபார்க்கவும்."
      );
    }

    setBusy(false);
  };

  // Update new password
  const updatePassword = async (e) => {
    e.preventDefault();

    setError("");
    setResetMessage("");

    if (newPassword.length < 8) {
      setError("புதிய Password குறைந்தது 8 எழுத்துகள் இருக்க வேண்டும்.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("இரண்டு Password-களும் பொருந்தவில்லை.");
      return;
    }

    setBusy(true);

    const { error: updateError } = await db.auth.updateUser({
      password: newPassword
    });

    if (updateError) {
      setError(updateError.message);
    } else {
      await db.auth.signOut();

      window.history.replaceState(
        {},
        document.title,
        "/admin"
      );

      setRecoveryMode(false);
      setForgotMode(false);

      setNewPassword("");
      setConfirmPassword("");
      setPassword("");

      setResetMessage(
        "Password வெற்றிகரமாக மாற்றப்பட்டது. இப்போது Admin Login செய்யலாம்."
      );
    }

    setBusy(false);
  };

  const logout = async () => {
    await db.auth.signOut();

    setSession(null);
    setRows([]);
    setSelected(null);
  };

  const saveApplication = async () => {
    if (!selected) return;

    setBusy(true);
    setError("");

    const { error: saveError } = await db
      .from("applications")
      .update({
        status: selected.status,
        status_published: !!selected.status_published,
        public_note: selected.public_note || ""
      })
      .eq("application_id", selected.application_id);

    if (saveError) {
      setError(saveError.message);
    } else {
      setRows(old =>
        old.map(r =>
          r.application_id === selected.application_id
            ? { ...r, ...selected }
            : r
        )
      );

      setSelected(null);
    }

    setBusy(false);
  };

  const openJson = (row) => {
    setSelected(row);
    setJsonText(JSON.stringify(row, null, 2));
    setCreating(false);
  };

  const saveJson = async () => {
    let value;

    try {
      value = JSON.parse(jsonText);
    } catch {
      setError(
        "JSON வடிவம் சரியில்லை. கமா / quotation marks சரிபார்க்கவும்."
      );
      return;
    }

    setBusy(true);
    setError("");

    const table = tab;
    let result;

    if (creating) {
      result = await db
        .from(table)
        .insert(value)
        .select()
        .single();
    } else {
      const key =
        table === "velan_site_settings" ? "key" : "id";

      if (value[key] == null) {
        setError(`இந்தப் பதிவில் ${key} இல்லை.`);
        setBusy(false);
        return;
      }

      result = await db
        .from(table)
        .update(value)
        .eq(key, value[key])
        .select()
        .single();
    }

    if (result.error) {
      setError(result.error.message);
    } else {
      setSelected(null);
      await loadRows();
    }

    setBusy(false);
  };

  const deleteJson = async (row) => {
    if (!window.confirm("இந்தப் பதிவை நிரந்தரமாக நீக்க வேண்டுமா?")) {
      return;
    }

    const key =
      tab === "velan_site_settings" ? "key" : "id";

    const { error: deleteError } = await db
      .from(tab)
      .delete()
      .eq(key, row[key]);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      await loadRows();
    }
  };

  // Loading screen
  if (checking) {
    return (
      <div className="admin-screen">
        <div className="admin-loading">
          VELAN TV ADMIN
          <br />
          சரிபார்க்கப்படுகிறது...
        </div>
      </div>
    );
  }

  // Password recovery page
  if (recoveryMode) {
    return (
      <div className="admin-screen">
        <form
          className="admin-login"
          onSubmit={updatePassword}
        >
          <div className="admin-mark">V</div>

          <small className="admin-kicker">
            PASSWORD RECOVERY
          </small>

          <h1>
            VELAN TV <em>ADMIN</em>
          </h1>

          <p>புதிய Password அமைக்கவும்</p>

          <label>
            New Password
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
            />
          </label>

          <label>
            Confirm Password
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={e =>
                setConfirmPassword(e.target.value)
              }
            />
          </label>

          {error && (
            <div className="admin-error">{error}</div>
          )}

          {resetMessage && (
            <div className="admin-success">
              {resetMessage}
            </div>
          )}

          <button
            className="admin-primary"
            disabled={busy}
          >
            <KeyRound size={17} />
            {busy
              ? "சேமிக்கப்படுகிறது..."
              : "UPDATE PASSWORD"}
          </button>

          <a className="admin-backlink" href="/admin">
            ← Admin Login-க்குச் செல்ல
          </a>
        </form>
      </div>
    );
  }

  // Forgot password page
  if (!session && forgotMode) {
    return (
      <div className="admin-screen">
        <form
          className="admin-login"
          onSubmit={sendPasswordReset}
        >
          <div className="admin-mark">V</div>

          <small className="admin-kicker">
            PASSWORD RECOVERY
          </small>

          <h1>
            VELAN TV <em>ADMIN</em>
          </h1>

          <p>உங்கள் Admin Email ID-ஐ உள்ளிடவும்.</p>

          <label>
            Email ID
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </label>

          {error && (
            <div className="admin-error">{error}</div>
          )}

          {resetMessage && (
            <div className="admin-success">
              {resetMessage}
            </div>
          )}

          <button
            className="admin-primary"
            disabled={busy || recoveryEmailSent}
          >
            <Mail size={17} />
            {busy
              ? "அனுப்பப்படுகிறது..."
              : recoveryEmailSent
              ? "EMAIL அனுப்பப்பட்டது"
              : "SEND RESET LINK"}
          </button>

          <a
            href="/admin"
            className="admin-backlink"
            onClick={e => {
              e.preventDefault();
              setForgotMode(false);
              setError("");
              setResetMessage("");
              setRecoveryEmailSent(false);
            }}
          >
            ← Login-க்குத் திரும்ப
          </a>
        </form>
      </div>
    );
  }

  // Admin login page
  if (!session) {
    return (
      <div className="admin-screen">
        <form className="admin-login" onSubmit={login}>
          <div className="admin-mark">V</div>

          <small className="admin-kicker">
            SECURE ADMIN ACCESS
          </small>

          <h1>
            VELAN TV <em>ADMIN</em>
          </h1>

          <p>நிர்வாகி கணக்கில் உள்நுழையவும்</p>

          <label>
            Email ID
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </label>

          {error && (
            <div className="admin-error">{error}</div>
          )}

          {resetMessage && (
            <div className="admin-success">
              {resetMessage}
            </div>
          )}

          <button
            className="admin-primary"
            disabled={busy}
          >
            <LogIn size={17} />
            {busy ? "உள்நுழைகிறது..." : "ADMIN LOGIN"}
          </button>

          <button
            type="button"
            className="admin-forgot-link"
            onClick={() => {
              setForgotMode(true);
              setError("");
              setResetMessage("");
            }}
          >
            <KeyRound size={14} />
            Forgot Password?
          </button>

          <div className="admin-secure">
            <ShieldCheck size={15} />
            அங்கீகரிக்கப்பட்ட நிர்வாகிகளுக்கு மட்டும்
          </div>

          <a className="admin-backlink" href="/">
            ← Website முகப்புக்குச் செல்ல
          </a>
        </form>
      </div>
    );
  }

  // Admin dashboard
  return (
    <div className="admin-screen admin-dashboard">
      <header className="admin-top">
        <div>
          <div className="admin-brand">
            <span>V</span>

            <div>
              <b>VELAN TV</b>
              <small>ADMIN CONTROL PANEL</small>
            </div>
          </div>
        </div>

        <div className="admin-top-actions">
          <span>{session.email}</span>

          <button onClick={logout}>
            <LogOut size={16} />
            வெளியேறு
          </button>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <small>MANAGEMENT</small>

          {TABLES.map(t => (
            <button
              key={t.id}
              className={tab === t.id ? "active" : ""}
              onClick={() => {
                setTab(t.id);
                setQuery("");
                setSelected(null);
              }}
            >
              <t.icon size={17} />
              {t.label}
            </button>
          ))}

          <a href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={16} />
            Website பார்க்க
          </a>
        </aside>

        <main className="admin-main">
          <div className="admin-page-heading">
            <div>
              <small>VELAN TV / ADMIN</small>

              <h1>
                {TABLES.find(t => t.id === tab)?.label}
              </h1>

              <p>
                Website நிர்வாகம் மற்றும் உள்ளடக்கக் கட்டுப்பாடு
              </p>
            </div>

            <button
              className="admin-refresh"
              onClick={loadRows}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="admin-error admin-error-wide">
              {error}

              <button onClick={() => setError("")}>
                <X size={15} />
              </button>
            </div>
          )}

          <div className="admin-toolbar">
            <div className="admin-search">
              <Search size={17} />

              <input
                placeholder="தேடுங்கள்..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>

            {tab !== "applications" && (
              <button
                className="admin-primary admin-add"
                onClick={() => {
                  setSelected({});
                  setJsonText("{}");
                  setCreating(true);
                }}
              >
                <Plus size={17} />
                புதிய பதிவு
              </button>
            )}
          </div>

          {loading ? (
            <div className="admin-empty">
              தகவல்கள் ஏற்றப்படுகின்றன...
            </div>
          ) : tab === "applications" ? (
            <div className="admin-app-list">
              {filtered.map(row => (
                <article
                  className="admin-app-card"
                  key={row.application_id}
                >
                  <div className="admin-app-head">
                    <div>
                      <small>{row.application_id}</small>
                      <h3>{row.full_name}</h3>
                    </div>

                    <span
                      className={`admin-status status-${row.status}`}
                    >
                      {STATUS_LABELS[row.status] || row.status}
                    </span>
                  </div>

                  <div className="admin-app-meta">
                    <span>
                      {row.category} / {row.subcategory || "-"}
                    </span>

                    <span>{row.age} வயது</span>

                    <span>{row.location}</span>

                    <a href={`tel:${row.phone}`}>
                      {row.phone}
                    </a>
                  </div>

                  <div className="admin-app-foot">
                    <small>
                      {row.created_at
                        ? new Date(row.created_at).toLocaleString("ta-IN")
                        : ""}
                      {" · "}
                      {row.photo_count || 0} புகைப்படங்கள்
                    </small>

                    <button
                      onClick={() => setSelected({ ...row })}
                    >
                      விவரங்கள் / Update <span>→</span>
                    </button>
                  </div>
                </article>
              ))}

    
