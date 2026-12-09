import React, { useState } from "react";
import Admin from "./Admin.jsx";
import {
  ArrowLeft, ArrowRight, BriefcaseBusiness, Mic2, Clapperboard,
  Flower2, Users, Megaphone, Phone, Send, Play, Camera, Upload,
  CheckCircle2, ShieldCheck, ChevronRight, Sparkles
} from "lucide-react";
import { configured, db } from "./supabase";

const cats = [
  {
    id: "careers", ta: "வேலைவாய்ப்புகள்", en: "Careers",
    icon: BriefcaseBusiness,
    desc: "வேலன் OTT தயாரிப்பு மற்றும் உள்ளடக்கக் குழுவில் இணையுங்கள்",
    subs: ["கேமராமேன் / Cameraman","வீடியோ எடிட்டர் / Video Editor","உதவி இயக்குநர் / Assistant Director","தயாரிப்பு உதவியாளர் / Production Assistant","மற்ற தொழில்நுட்பப் பணிகள் / Other Technical Jobs"]
  },
  {
    id: "acting", ta: "நடிப்புத் திறமை", en: "Acting Audition",
    icon: Clapperboard,
    desc: "வேலன் OTT பிரத்யேக படைப்புகளில் நடிக்கும் வாய்ப்புகளுக்குப் பதிவு செய்யுங்கள்",
    subs: []
  },
  {
    id: "anchors", ta: "நிகழ்ச்சித் தொகுப்பாளர்கள்", en: "Anchors",
    icon: Mic2,
    desc: "உங்கள் பேச்சுத் திறமையையும் திரை ஆளுமையையும் வெளிப்படுத்துங்கள்",
    subs: ["தொலைக்காட்சி / OTT தொகுப்பாளர் / TV & OTT Presenter","நிகழ்ச்சித் தொகுப்பாளர் / Programme Anchor","களத் தொகுப்பாளர் / Field Anchor"]
  },
  {
    id: "ott_exclusive", ta: "பிரத்யேக OTT நிகழ்ச்சிகள்", en: "OTT Exclusive",
    icon: Clapperboard,
    desc: "பிற சமூக வலைத்தளங்களில் இல்லாத பிரத்யேக நிகழ்ச்சிகள் மற்றும் உள்ளடக்கங்கள்",
    subs: ["நிகழ்ச்சி முன்மொழிவு / Programme Proposal","உள்ளடக்கக் கூட்டாண்மை / Content Partnership","படைப்பாளர் பதிவு / Creator Submission"]
  },
  {
    id: "pesum_deivangal", ta: "பேசும் தெய்வங்கள்", en: "Pesum Deivangal",
    icon: Flower2,
    desc: "பேசும் தெய்வங்கள் நிகழ்ச்சியில் பங்கேற்க உங்கள் விவரங்களைப் பதிவு செய்யுங்கள்",
    subs: ["நிகழ்ச்சிப் பங்கேற்பாளர் / Programme Participant","அருள்வாக்கு வழங்குபவர் / Spiritual Speaker","நிகழ்ச்சி தொடர்பான முன்மொழிவு / Programme Proposal"]
  },
  {
    id: "spiritual_programs", ta: "ஆன்மீக நிகழ்ச்சிகள்", en: "Spiritual Programs",
    icon: Flower2,
    desc: "ஆன்மீக அனுபவங்கள், சிந்தனைகள் மற்றும் சிறப்பு நிகழ்ச்சிகளுக்கான பதிவு",
    subs: ["ஆன்மீகப் பேச்சாளர்கள் / Spiritual Speakers","ஆன்மீக வழிகாட்டிகள் / Spiritual Guides","கோவில் நிகழ்ச்சிகள் / Temple Programs","ஜோதிட நிகழ்ச்சிகள் / Astrology Programs","மாந்திரீகம் / Mantrikam","வாஸ்து / Vastu","ஆயுர்வேதம் / Ayurveda"]
  }
];

const projects = [
  ["ஆதி சக்தி அங்காளி", "Web Series"],
  ["UNTITLED PROJECT 02", ""],
  ["UNTITLED PROJECT 03", ""]
];

const prefixes = {
  careers: "CAR",
  anchors: "ANC",
  acting: "ACT",
  ott_exclusive: "OTT",
  pesum_deivangal: "PSD",
  spiritual_programs: "SPR"
};

// புகைப்படத்தை சிறிய அளவிலான JPEG-ஆக மாற்றுதல்
function compressPhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const maxSize = 1200;
      const scale = Math.min(
        1,
        maxSize / Math.max(img.width, img.height)
      );

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("புகைப்படத்தை மாற்ற முடியவில்லை"));
        return;
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(blob => {
        URL.revokeObjectURL(url);

        if (!blob) {
          reject(new Error("புகைப்படத்தை சுருக்க முடியவில்லை"));
          return;
        }

        const reader = new FileReader();

        reader.onload = () => {
          resolve({
            fileName: file.name.replace(/\.[^.]+$/, "") + ".jpg",
            mimeType: "image/jpeg",
            base64: String(reader.result).split(",")[1]
          });
        };

        reader.onerror = () => reject(
          new Error("புகைப்படத்தைப் படிக்க முடியவில்லை")
        );

        reader.readAsDataURL(blob);
      }, "image/jpeg", 0.72);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("புகைப்படத்தைத் திறக்க முடியவில்லை"));
    };

    img.src = url;
  });
}

export default function App() {
  const [page, P] = useState("home");
  const [cat, C] = useState(null);
  const [sub, S] = useState("");
  const [proj, J] = useState("");
  const [msg, M] = useState("");
  const [done, D] = useState("");

  const back = () => {
    P("home");
    C(null);
    S("");
    J("");
    M("");
  };

  // /admin route: show the protected Admin App instead of the public website.
  if (window.location.pathname.replace(/\/+$/, "") === "/admin") {
    return <Admin />;
  }

  return (
    <div className="app">
      <header>
        <button className="brand" onClick={back}>
          <span className="brand-stack">
            <small>வேலன் TV</small>
            <b>VELAN <i>OTT</i></b>
          </span>
        </button>
        <nav className="top-nav">
          <a href="#programmes">நிகழ்ச்சிகள் / Programmes</a>
          <button className="outline" onClick={() => P("track")}>விண்ணப்ப நிலை / Track Application</button>
        </nav>
      </header>

      {page === "home" && (
        <>
          <section className="hero">
            <div className="hero-copy">
              <div className="kicker">A NEW DIGITAL ENTERTAINMENT EXPERIENCE</div>
              <div className="hero-logo">VELAN <i>OTT</i></div>
              <h1>டிஜிட்டலைத் தாண்டி இனி உங்களுக்காக<br /><em>OTT சேவைகள்!</em></h1>
              <p>யூடியூப், இன்ஸ்டாகிராம் மற்றும் பிற சமூக வலைத்தளங்களில் இல்லாத பிரத்யேக ஆன்மீகக் கண்டென்டுகள், தனித்துவமான நிகழ்ச்சிகள் மற்றும் சிறப்புப் படைப்புகள்.</p>
              <p className="hero-invite">இதில் நீங்களும் பங்குபெறலாம்.</p>
              <button className="gold" onClick={() => document.getElementById("programmes").scrollIntoView({behavior:"smooth"})}>
                EXPLORE VELAN OTT <ArrowRight size={16} />
              </button>
            </div>
            <div className="hero-foot">
              <span>வேலன் TV வழங்கும் பிரத்யேக OTT அனுபவம்</span>
              <span>EXCLUSIVE • ORIGINAL • SPIRITUAL</span>
            </div>
          </section>

          <section className="intro">
            <div>
              <b>உள்ளடக்கத்தைத் தாண்டி — உங்களுக்கான ஒரு புதிய மேடை</b>
              <p>பிரத்யேக நிகழ்ச்சிகளைப் பாருங்கள். உங்கள் திறமையைப் பகிருங்கள். வேலன் OTT-யின் அடுத்த படைப்பில் நீங்களும் இடம்பெறுங்கள்.</p>
            </div>
          </section>

          <section className="categories" id="programmes">
            <div className="heading">
              <small>DISCOVER • PARTICIPATE • EXPERIENCE</small>
              <h2>VELAN <em>OTT</em></h2>
              <p>உங்களுக்கான பிரிவைத் தேர்ந்தெடுத்து மேலும் அறியவும் அல்லது பங்கேற்பதற்குப் பதிவு செய்யவும்.</p>
            </div>
            <div className="cards">
              {cats.map((c, i) => (
                <button className="card" key={c.id} onClick={() => { C(c); P("subs"); }}>
                  <small className="num">0{i + 1}</small>
                  <b>{c.ta}</b>
                  <label>{c.en}</label>
                  <p>{c.desc}</p>
                  <strong>EXPLORE <ArrowRight size={14} /></strong>
                </button>
              ))}
            </div>
          </section>

          <section className="journey">
            <div>
              <small>YOUR PLACE ON VELAN OTT</small>
              <h2>பார்வையாளராக மட்டும் அல்ல.<br /><em>படைப்பின் ஒரு பகுதியாகுங்கள்.</em></h2>
            </div>
            <p>01 — உங்களுக்கான பிரிவைத் தேர்வு செய்யுங்கள்<br />02 — விவரங்களைப் பதிவு செய்யுங்கள்<br />03 — வேலன் OTT குழுவுடன் இணையுங்கள்</p>
          </section>
        </>
      )}

      {page === "subs" && (
        <main className="inner">
          <button className="back" onClick={back}>
            <ArrowLeft size={16} /> முகப்புக்குத் திரும்ப / Back
          </button>

          <small className="eyebrow">
            VELAN OTT • {cat.en}
          </small>

          <h1>
            {cat.ta}
            <label>{cat.en}</label>
          </h1>

          <p>{cat.desc}</p>

          {cat.id === "acting" ? (
            <div className="project-grid">
              {projects.map((p, i) => (
                <article className="project" key={p[0]}>
                  <div className="temple">ॐ</div>
                  <small>
                    {i === 0 ? "CASTING OPEN" : "COMING SOON"}
                  </small>
                  <h3>{p[0]}</h3>
                  {p[1] && <p>{p[1]}</p>}

                  {i === 0 ? (
                    <button
                      className="gold"
                      onClick={() => {
                        S("Acting & Auditions");
                        J(p[0]);
                        P("form");
                      }}
                    >
                      APPLY NOW <ArrowRight size={15} />
                    </button>
                  ) : (
                    <p>Auditions not open yet</p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="subs">
              {cat.subs.map((s, i) => (
                <button
                  key={s}
                  onClick={() => {
                    S(s);
                    P("form");
                  }}
                >
                  <small>0{i + 1}</small>
                  <b>{s}</b>
                  <ChevronRight />
                </button>
              ))}
            </div>
          )}
        </main>
      )}

      {page === "form" && (
        <ApplicationForm
          cat={cat}
          sub={sub}
          project={proj}
          onBack={() => P("subs")}
          onDone={D}
          done={done}
        />
      )}

      {page === "track" && <Track />}

      <footer>
        <div>
          <b>VELAN <em>OTT</em></b>
          <p>டிஜிட்டலைத் தாண்டி இனி உங்களுக்காக OTT சேவைகள்!<br />பிரத்யேக ஆன்மீகக் கண்டென்டுகள் மற்றும் சிறப்பு நிகழ்ச்சிகள்.</p>
        </div>
        <div>
          <b>CONTACT</b>
          <a href="tel:9345746068">+91 93457 46068</a>
          <a href="https://wa.me/918807400167">WhatsApp: +91 88074 00167</a>
        </div>
        <div>
          <b>VELAN OTT</b>
          <a href="https://www.velantv.online">வேலன் TV</a>
          <a href="#programmes">நிகழ்ச்சிகளைப் பார்க்க / Explore Programmes</a>
        </div>
      </footer>

      <div className="mobile">
        <a href="tel:9345746068">
          <Phone size={16} /> CALL NOW
        </a>
        <a href="https://wa.me/918807400167">
          <Send size={16} /> WHATSAPP
        </a>
      </div>
    </div>
  );
}

function ApplicationForm({
  cat, sub, project, onBack, onDone, done
}) {
  const [d, U] = useState({
    name: "",
    age: "",
    location: "",
    phone: "",
    email: "",
    experience: "",
    details: "",
    purpose: "",
    budget: "",
    target: ""
  });

  const [photos, F] = useState([]);
  const [resume, R] = useState(null);
  const [error, E] = useState("");
  const [loading, L] = useState(false);

  const acting = cat.id === "acting";
  const needsResume = ["careers", "anchors"].includes(cat.id);
  const photoMin = 1;

  const field = (label, key, required = true, type = "text") => (
    <label>
      {label}{required && <i>*</i>}
      <input
        required={required}
        type={type}
        value={d[key]}
        onChange={e => U({ ...d, [key]: e.target.value })}
      />
    </label>
  );

  const submit = async e => {
    e.preventDefault();
    E("");

    if (photos.length < photoMin) {
      E(`குறைந்தது ${photoMin} புகைப்படங்கள் தேவை / Minimum ${photoMin} photos required.`);
      return;
    }

    if (needsResume && !resume) {
      E("Resume கட்டாயம் / Resume is required.");
      return;
    }

    if (!configured) {
      E("Supabase இணைப்பு அமைக்கப்படவில்லை. Netlify Environment Variables சரிபார்க்கவும்.");
      return;
    }

    L(true);

    let id = "";

    try {
      id = `VELAN-${prefixes[cat.id]}-${Math.floor(100000 + Math.random() * 900000)}`;

      // முதலில் Supabase-ல் விண்ணப்ப விவரங்களைச் சேமிக்கவும்
      const { error: dbError } = await db
        .from("applications")
        .insert({
          application_id: id,
          category: cat.id,
          subcategory: sub,
          project_title: project || null,
          full_name: d.name,
          age: +d.age,
          location: d.location,
          phone: d.phone,
          email: d.email || null,
          form_data: d,
          photo_count: photos.length,
          status: "received",
          status_published: true
        });

      if (dbError) throw dbError;

      // புகைப்படங்களைச் சுருக்கி Base64-ஆக மாற்றவும்
      const drivePhotos = await Promise.all(
        photos.map(file => compressPhoto(file))
      );

      // Netlify Function Request அளவு பாதுகாப்பு
      const totalSize = drivePhotos.reduce(
        (total, photo) => total + photo.base64.length,
        0
      );

      if (totalSize > 4500000) {
        throw new Error(
          `விண்ணப்பம் சேமிக்கப்பட்டது. ஆனால் புகைப்படங்களின் மொத்த அளவு அதிகமாக உள்ளது. Application ID: ${id}. குறைவான புகைப்படங்களுடன் நிர்வாகியைத் தொடர்புகொள்ளவும்.`
        );
      }

      // Google Drive-க்கு புகைப்படங்கள் மற்றும் விவரங்களை அனுப்பவும்
      const driveResponse = await fetch(
        "/.netlify/functions/drive-upload",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            application_id: id,
            full_name: d.name,
            age: d.age,
            location: d.location,
            phone: d.phone,
            email: d.email,
            category: cat.id,
            subcategory: sub,
            project_title: project,
            photos: drivePhotos
          })
        }
      );

      const driveResult = await driveResponse.json();

      if (!driveResponse.ok || !driveResult.success) {
        throw new Error(
          `விண்ணப்பம் Supabase-ல் சேமிக்கப்பட்டது. Google Drive Upload தோல்வியடைந்தது. Application ID: ${id}. காரணம்: ${driveResult.error || "தெரியாத பிழை"}`
        );
      }

      onDone(id);

    } catch (x) {
      E(
        (id && x?.message?.includes(id)
          ? x.message
          : `சமர்ப்பிக்க முடியவில்லை: ${x?.message || "தெரியாத பிழை"}`)
      );
    } finally {
      L(false);
    }
  };

  if (done) {
    return (
      <main className="inner success">
        <CheckCircle2 size={48} />
        <h1>உங்கள் விண்ணப்பம் பெறப்பட்டது!</h1>
        <p>Your application has been submitted successfully.</p>
        <div className="appid">
          APPLICATION ID / விண்ணப்ப எண்
          <b>{done}</b>
        </div>
        <button
          className="gold"
          onClick={() => location.reload()}
        >
          முகப்புக்குச் செல்ல / Back Home
        </button>
      </main>
    );
  }

  return (
    <main className="inner">
      <button className="back" onClick={onBack}>
        <ArrowLeft size={16} /> பின்செல்ல / Back
      </button>

      <small className="eyebrow">
        VELAN OTT • APPLICATION FORM
      </small>

      <h1>
        {sub || cat.ta}
        <label>Application Form</label>
      </h1>

      {project && <div className="project-name">{project}</div>}

      <p>* குறியிட்ட விவரங்கள் கட்டாயம் / Fields marked * are required.</p>

      <form onSubmit={submit}>
        <h3>01 — தனிப்பட்ட விவரங்கள் / Personal Details</h3>

        <div className="fields">
          {field("பெயர் / Full Name", "name")}
          {field("வயது / Age", "age", true, "number")}
          {field("ஊர், மாவட்டம், மாநிலம் / Location", "location")}
          {field("தொலைபேசி எண் / Phone Number", "phone", true, "tel")}
          {field("மின்னஞ்சல் / Email ID", "email", false, "email")}
        </div>

        {cat.id === "acting" && (
          <>
            <h3>02 — ஆடிஷன் விவரங்கள் / Audition Details</h3>
            <div className="fields">
              {field("விரும்பும் கதாபாத்திரங்கள் / Preferred Roles", "purpose")}
              {field("நடிப்பு அனுபவ விவரம் / Acting Experience", "experience", false)}
            </div>
          </>
        )}

        {["pesum_deivangal", "spiritual_programs"].includes(cat.id) && (
          <>
            <h3>02 — நிகழ்ச்சி விவரங்கள் / Programme Details</h3>
            <div className="fields">
              {field("அனுபவம் / Years of Experience", "experience", false)}
              {field("கோவில் / நிறுவனம் / Temple or Organisation", "purpose", false)}
            </div>
          </>
        )}

        {cat.id === "ott_exclusive" && (
          <>
            <h3>02 — நிகழ்ச்சி முன்மொழிவு / Programme Proposal</h3>
            <div className="fields">
              {field("நிகழ்ச்சி / உள்ளடக்கத் தலைப்பு / Programme or Content Title", "purpose")}
              {field("நிகழ்ச்சியின் சுருக்கம் / Programme Summary", "target")}
              {field("உங்கள் பங்கு / Proposed Contribution", "budget")}
            </div>
          </>
        )}

        <h3>03 — புகைப்படங்கள் மற்றும் கோப்புகள் / Photos & Files</h3>

        <label className="upload">
          <Camera />
          புகைப்படங்கள் / Photos * — {photos.length} / 15
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={e =>
              F(Array.from(e.target.files || []).slice(0, 15))
            }
          />
        </label>

        {needsResume && (
          <label className="upload">
            <Upload />
            ரெஸ்யூம் / Resume *
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={e => R(e.target.files[0])}
            />
          </label>
        )}

        <label className="consent">
          <input type="checkbox" required />
          எனது தகவல்களை விண்ணப்பப் பரிசீலனைக்காக வேலன் டிவி பயன்படுத்த ஒப்புக்கொள்கிறேன்.
          / I consent to VELAN OTT processing my application.
        </label>

        {error && <p className="error">{error}</p>}

        <button className="gold submit" disabled={loading}>
          {loading
            ? "சமர்ப்பிக்கப்படுகிறது..."
            : "விண்ணப்பத்தைச் சமர்ப்பிக்க / SUBMIT APPLICATION"}
          <ArrowRight size={16} />
        </button>

        <p className="privacy">
          <ShieldCheck size={14} />
          உங்கள் தகவல்கள் பாதுகாப்பாகக் கையாளப்படும் / Your information is handled securely.
        </p>
      </form>
    </main>
  );
}

function Track() {
  const [d, U] = useState({
    name: "",
    age: "",
    location: "",
    id: ""
  });

  const [res, R] = useState(null);
  const [err, E] = useState("");

  const go = async e => {
    e.preventDefault();
    E("");

    if (!configured) {
      E("Supabase இணைப்பு இன்னும் அமைக்கப்படவில்லை.");
      return;
    }

    const { data, error } = await db.rpc(
      "track_application",
      {
        p_name: d.name,
        p_age: +d.age,
        p_location: d.id
      }
    );

    if (error || !data?.length) {
      E("விவரங்கள் பொருந்தவில்லை. மீண்டும் சரிபார்க்கவும்.");
    } else {
      R(data[0]);
    }
  };

  return(
  <main className="inner">
    <small className="eyebrow">APPLICATION TRACKING</small>

    <h1>
      விண்ணப்ப நிலை
      <label>Track Your Application</label>
    </h1>

    <p>
      பதிவு செய்த அதே விவரங்களை உள்ளிடுங்கள் / Enter the exact registration details.
    </p>

    <form onSubmit={go}>
      <div className="fields">
        {[
          ["பெயர் / Name", "name"],
          ["வயது / Age", "age"],
          ["ஊர் / Location", "location"],
          ["விண்ணப்ப எண் / Application ID", "id"]
        ].map(([l, k]) => (
          <label key={k}>
            {l} *
            <input
              required
              value={d[k]}
              onChange={e =>
                U({ ...d, [k]: e.target.value })
              }
            />
          </label>
        ))}
      </div>

      {err && <p className="error">{err}</p>}

      <button className="gold submit">
        நிலையைக் பார்க்க / CHECK STATUS
      </button>
    </form>

    {res && (
      <div className="appid">
        APPLICATION STATUS
        <b>{res.status}</b>
        {res.public_note}
      </div>
    )}
  </main>
);
}
