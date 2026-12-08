import React, { useEffect, useMemo, useState } from "react";
import { db, configured } from "./supabase";
import {
  LogIn, LogOut, RefreshCw, Search, ShieldCheck, FileText, Image,
  Layers, Settings, Users, Plus, X, ExternalLink, KeyRound, Mail,
  Save, Trash2, Edit3
} from "lucide-react";

const TABLES = [
  { id: "applications", label: "விண்ணப்பங்கள்", icon: Users, fixed: true },
  { id: "velan_site_categories", label: "பிரிவுகள்", icon: Layers },
  { id: "velan_site_pages", label: "பக்கங்கள்", icon: FileText },
  { id: "velan_site_media", label: "புகைப்படங்கள் / வீடியோக்கள்", icon: Image },
  { id: "velan_site_settings", label: "Website Settings", icon: Settings }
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

const STATUSES = Object.keys(STATUS_LABELS);

export default function Admin() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState("applications");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [jsonText, setJsonText] = useState("{}");
  const [creating, setCreating] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const verifyAdmin = async (user) => {
    if (!user || !db) {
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
      setError(
        checkError?.message ||
        "இந்தக் கணக்கிற்கு Admin அனுமதி இல்லை."
      );
      return false;
    }

    setSession(user);
    setError("");
    return true;
  };

  useEffect(() => {
    if (!configured || !db) {
      setError("Supabase இணைப்பு அமைக்கப்படவில்லை.");
      setChecking(false);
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
      (event, nextSession) => {
        if (!alive) return;

        if (event === "PASSWORD_RECOVERY") {
          setRecoveryMode(true);
          setForgotMode(false);
          setSession(null);
          setChecking(false);
        } else if (event === "SIGNED_OUT") {
          setSession(null);
        } else if (
          event === "SIGNED_IN" &&
          !isRecovery &&
          nextSession?.user
        ) {
          setTimeout(() => {
            if (alive) verifyAdmin(nextSession.user);
          }, 0);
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
    if (!session || !db) return;

    setLoading(true);
    setError("");

    let request = db.from(tab).select("*").limit(250);

    if (tab === "applications") {
      request = request.order("created_at", {
        ascending: false
      });
    }

    if (tab === "velan_site_media") {
      request = request.order("sort_order", {
        ascending: true
      });
    }

    const { data, error: loadError } = await request;

    if (loadError) {
      setRows([]);
      setError(`${tab}: ${loadError.message}`);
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

  const login = async (event) => {
    event.preventDefault();

    if (!db) return;

    setBusy(true);
    setError("");
    setNotice("");

    const { data, error: loginError } =
      await db.auth.signInWithPassword({
        email: email.trim(),
        password
      });

    if (loginError) {
      setError(
        "Login விவரங்கள் சரியில்லை. மீண்டும் சரிபார்க்கவும்."
      );
    } else {
      await verifyAdmin(data.user);
    }

    setBusy(false);
  };

  const sendPasswordReset = async (event) => {
    event.preventDefault();

    if (!db) return;

    setBusy(true);
    setError("");
    setNotice("");

    const { error: resetError } =
      await db.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/admin`
      });

    if (resetError) {
      setError(resetError.message);
    } else {
      setNotice(
        "Password Reset Link உங்கள் Email-க்கு அனுப்பப்பட்டுள்ளது."
      );
    }

    setBusy(false);
  };

  const updatePassword = async (event) => {
    event.preventDefault();

    if (newPassword.length < 8) {
      return setError(
        "Password குறைந்தது 8 எழுத்துகள் இருக்க வேண்டும்."
      );
    }

    if (newPassword !== confirmPassword) {
      return setError(
        "இரண்டு Password-களும் பொருந்தவில்லை."
      );
    }

    setBusy(true);
    setError("");
    setNotice("");

    const { error: updateError } =
      await db.auth.updateUser({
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
      setNewPassword("");
      setConfirmPassword("");

      setNotice(
        "Password மாற்றப்பட்டது. Admin Login செய்யலாம்."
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
        old.map(row =>
          row.application_id === selected.application_id
            ? { ...row, ...selected }
            : row
        )
      );

      setSelected(null);
      setNotice("விண்ணப்ப விவரம் புதுப்பிக்கப்பட்டது.");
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
        "JSON வடிவம் சரியில்லை. மீண்டும் சரிபார்க்கவும்."
      );
      return;
    }

    if (
      !value ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
      setError("ஒரு JSON object மட்டும் உள்ளிடவும்.");
      return;
    }

    setBusy(true);
    setError("");

    let result;

    if (creating) {
      result = await db
        .from(tab)
        .insert(value)
        .select()
        .single();
    } else {
      const key =
        tab === "velan_site_settings" ? "key" : "id";

      if (value[key] == null) {
        setError(`இந்தப் பதிவில் ${key} இல்லை.`);
        setBusy(false);
        return;
      }

      result = await db
        .from(tab)
        .update(value)
        .eq(key, value[key])
        .select()
        .single();
    }

    if (result.error) {
      setError(result.error.message);
    } else {
      setSelected(null);
      setCreating(false);
      setNotice("பதிவு சேமிக்கப்பட்டது.");
      await loadRows();
    }

    setBusy(false);
  };

  const deleteJson = async (row) => {
    if (
      !window.confirm(
        "இந்தப் பதிவை நிரந்தரமாக நீக்க வேண்டுமா?"
      )
    ) {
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
      setNotice("பதிவு நீக்கப்பட்டது.");
      await loadRows();
    }
  };

  if (checking) {
    return (
      <div className="admin-screen">
        <div className="admin-loading">
          VELAN ADMIN
          <br />
          சரிபார்க்கப்படுகிறது...
        </div>
      </div>
    );
  }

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
            VELAN <em>ADMIN</em>
          </h1>

          <p>புதிய Password அமைக்கவும்</p>

          <label>
            New Password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
            />
          </label>

          <label>
            Confirm Password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={e =>
                setConfirmPassword(e.target.value)
              }
            />
          </label>

          {error && (
            <div className="admin-error">{error}</div>
          )}

          {notice && (
            <div className="admin-success">{notice}</div>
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
            ← Admin Login
          </a>
        </form>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="admin-screen">
        <form
          className="admin-login"
          onSubmit={
            forgotMode ? sendPasswordReset : login
          }
        >
          <div className="admin-mark">V</div>

          <small className="admin-kicker">
            SECURE ADMIN ACCESS
          </small>

          <h1>
            VELAN <em>ADMIN</em>
          </h1>

          <p>
            {forgotMode
              ? "Admin Email ID-ஐ உள்ளிடவும்."
              : "நிர்வாகி கணக்கில் உள்நுழையவும்"}
          </p>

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

          {!forgotMode && (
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
          )}

          {error && (
            <div className="admin-error">{error}</div>
          )}

          {notice && (
            <div className="admin-success">{notice}</div>
          )}

          <button
            className="admin-primary"
            disabled={busy}
          >
            <LogIn size={17} />
            {busy
              ? "செயல்படுகிறது..."
              : forgotMode
                ? "SEND RESET LINK"
                : "ADMIN LOGIN"}
          </button>

          <button
            type="button"
            className="admin-forgot-link"
            onClick={() => {
              setForgotMode(v => !v);
              setError("");
              setNotice("");
            }}
          >
            {forgotMode
              ? "← Login-க்குத் திரும்ப"
              : (
                <>
                  <KeyRound size={14} />
                  Forgot Password?
                </>
              )}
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

  return (
    <div className="admin-screen admin-dashboard">
      <header className="admin-top">
        <div className="admin-brand">
          <span>V</span>

          <div>
            <b>VELAN</b>
            <small>ADMIN CONTROL PANEL</small>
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

          {TABLES.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={
                  tab === item.id ? "active" : ""
                }
                onClick={() => {
                  setTab(item.id);
                  setQuery("");
                  setSelected(null);
                  setError("");
                  setNotice("");
                }}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={16} />
            Website பார்க்க
          </a>
        </aside>

        <main className="admin-main">
          <div className="admin-page-heading">
            <div>
              <small>VELAN / ADMIN</small>

              <h1>
                {TABLES.find(
                  item => item.id === tab
                )?.label}
              </h1>

              <p>
                Website நிர்வாகம் மற்றும்
                உள்ளடக்கக் கட்டுப்பாடு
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

          {notice && (
            <div className="admin-success">
              {notice}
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
                  setError("");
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
                      {STATUS_LABELS[row.status] ||
                        row.status}
                    </span>
                  </div>

                  <div className="admin-app-meta">
                    <span>
                      {row.category} /{" "}
                      {row.subcategory || "-"}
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
                        ? new Date(
                            row.created_at
                          ).toLocaleString("ta-IN")
                        : ""}
                      {" · "}
                      {row.photo_count || 0}
                      {" புகைப்படங்கள்"}
                    </small>

                    <button
                      onClick={() =>
                        setSelected({ ...row })
                      }
                    >
                      விவரங்கள் / Update
                      <span>→</span>
                    </button>
                  </div>
                </article>
              ))}

              {!filtered.length && (
                <div className="admin-empty">
                  விண்ணப்பங்கள் எதுவும் இல்லை.
                </div>
              )}
            </div>
          ) : (
            <div className="admin-data-list">
              {filtered.map((row, index) => (
                <article
                  className="admin-data-card"
                  key={row.id ?? row.key ?? index}
                >
                  <div>
                    <b>
                      {row.title ||
                        row.name ||
                        row.label ||
                        row.key ||
                        `பதிவு ${index + 1}`}
                    </b>

                    <small>
                      {row.slug ||
                        row.type ||
                        row.value ||
                        ""}
                    </small>
                  </div>

                  <div className="admin-card-actions">
                    <button onClick={() => openJson(row)}>
                      <Edit3 size={15} />
                      Edit
                    </button>

                    <button
                      onClick={() => deleteJson(row)}
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </article>
              ))}

              {!filtered.length && (
                <div className="admin-empty">
                  பதிவுகள் எதுவும் இல்லை.
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {selected && tab === "applications" && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <section
            className="admin-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <div>
                <small>{selected.application_id}</small>
                <h2>விண்ணப்ப விவரங்கள்</h2>
              </div>

              <button
                onClick={() => setSelected(null)}
              >
                <X />
              </button>
            </div>

            <div className="admin-detail-grid">
              {[
                "full_name",
                "age",
                "location",
                "phone",
                "email",
                "category",
                "subcategory",
                "project_title"
              ].map(key =>
                selected[key] != null && (
                  <div key={key}>
                    <small>
                      {key.replaceAll("_", " ")}
                    </small>

                    <b>{String(selected[key])}</b>
                  </div>
                )
              )}
            </div>

            <label>
              Status

              <select
                value={selected.status || "received"}
                onChange={e =>
                  setSelected(old => ({
                    ...old,
                    status: e.target.value
                  }))
                }
              >
                {STATUSES.map(status => (
                  <option
                    key={status}
                    value={status}
                  >
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={!!selected.status_published}
                onChange={e =>
                  setSelected(old => ({
                    ...old,
                    status_published: e.target.checked
                  }))
                }
              />

              Applicant-க்கு Status காட்டவும்
            </label>

            <label>
              Public Note

              <textarea
                rows={3}
                value={selected.public_note || ""}
                onChange={e =>
                  setSelected(old => ({
                    ...old,
                    public_note: e.target.value
                  }))
                }
              />
            </label>

            {error && (
              <div className="admin-error">{error}</div>
            )}

            <div className="admin-modal-actions">
              <button
                onClick={() => setSelected(null)}
              >
                மூடு
              </button>

              <button
                className="admin-primary"
                disabled={busy}
                onClick={saveApplication}
              >
                <Save size={16} />
                {busy ? "சேமிக்கிறது..." : "Update"}
              </button>
            </div>
          </section>
        </div>
      )}

      {selected && tab !== "applications" && (
        <div
          className="admin-modal-backdrop"
          onClick={() => {
            setSelected(null);
            setCreating(false);
          }}
        >
          <section
            className="admin-modal admin-json-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <div>
                <small>
                  {creating
                    ? "NEW RECORD"
                    : "EDIT RECORD"}
                </small>

                <h2>
                  {creating
                    ? "புதிய பதிவு"
                    : "பதிவைத் திருத்து"}
                </h2>
              </div>

              <button
                onClick={() => {
                  setSelected(null);
                  setCreating(false);
                }}
              >
                <X />
              </button>
            </div>

            <p>JSON வடிவில் பதிவைத் திருத்தவும்.</p>

            <textarea
              className="admin-json-editor"
              rows={18}
              spellCheck="false"
              value={jsonText}
              onChange={e => setJsonText(e.target.value)}
            />

            {error && (
              <div className="admin-error">{error}</div>
            )}

            <div className="admin-modal-actions">
              <button
                onClick={() => {
                  setSelected(null);
                  setCreating(false);
                }}
              >
                Cancel
              </button>

              <button
                className="admin-primary"
                disabled={busy}
                onClick={saveJson}
              >
                <Save size={16} />
                {busy ? "சேமிக்கிறது..." : "Save"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
