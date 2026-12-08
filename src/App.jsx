import React, { useState } from "react";
import Admin from "./Admin.jsx";
import {
  ArrowLeft, ArrowRight, BriefcaseBusiness, Mic2, Clapperboard,
  Flower2, Users, Megaphone, Phone, Send, Play, Camera, Upload,
  CheckCircle2, ShieldCheck, ChevronRight, Sparkles,
  Facebook, Instagram, Youtube, Music2
} from "lucide-react";
import { configured, db } from "./supabase";

const cats = [
  {
    id: "careers",
    ta: "வேலைவாய்ப்புகள்",
    en: "Join In – Backend Career Opportunities",
    icon: BriefcaseBusiness,
    desc: "வேலன் டிவி குழுவில் இணைந்து பணியாற்றுங்கள்",
    subs: [
      "கேமராமேன் / Cameraman",
      "வீடியோ எடிட்டர் / Video Editor",
      "உதவி இயக்குநர் / Assistant Director",
      "தயாரிப்பு உதவியாளர் / Production Assistant",
      "மற்ற தொழில்நுட்பப் பணிகள் / Other Technical Jobs"
    ]
  },
  {
    id: "anchors",
    ta: "நிகழ்ச்சித் தொகுப்பாளர்கள்",
    en: "Anchor / Video Jockey Registration",
    icon: Mic2,
    desc: "உங்கள் பேச்சுத் திறமையை வெளிப்படுத்துங்கள்",
    subs: [
      "நிகழ்ச்சித் தொகுப்பாளர் / TV Anchor",
      "களத் தொகுப்பாளர் / Field Anchor"
    ]
  },
  {
    id: "acting",
    ta: "நடிப்பு மற்றும் ஆடிஷன்கள்",
    en: "Acting – Audition Registration",
    icon: Clapperboard,
    desc: "புதிய படைப்புகளில் நடிக்கும் வாய்ப்புகளுக்கான பதிவு",
    subs: []
  },
  {
    id: "spirituality",
    ta: "ஆன்மீகம் மற்றும் ஜோதிடம்",
    en: "Spirituality & Astrology",
    icon: Flower2,
    desc: "வேலன் டிவி நிகழ்ச்சிகளில் பங்கேற்க விண்ணப்பிக்கவும்",
    subs: [
      "கோவில்கள் / Temples",
      "ஜோதிடம் / Astrology",
      "அருள்வாக்கு / Arulvaakku",
      "குறி மேடை / Kuri Medai",
      "மாந்திரீகம் / Mantrikam",
      "பேசும் தெய்வங்கள் / Pesum Deivangal",
      "வாஸ்து / Vastu",
      "ஆன்மீகப் பேச்சாளர்கள் / Spiritual Speakers",
      "ஆன்மீக நிகழ்ச்சிகள் / Spiritual Programs",
      "ஆயுர்வேத மருத்துவம் / Ayurveda"
    ]
  },
  {
    id: "freelancers",
    ta: "ஃப்ரீலான்சர் வாய்ப்புகள்",
    en: "Freelancers",
    icon: Users,
    desc: "திட்ட அடிப்படையில் வேலன் டிவியுடன் இணைந்து பணியாற்றுங்கள்",
    subs: [
      "ஃப்ரீலான்ஸ் தொகுப்பாளர் / Freelance Anchor",
      "ஃப்ரீலான்ஸ் எடிட்டர் / Freelance Editor",
      "ஃப்ரீலான்ஸ் கேமராமேன் / Freelance Cameraman"
    ]
  },
  {
    id: "advertisement",
    ta: "விளம்பரம் மற்றும் கட்டண விளம்பரங்கள்",
    en: "Advertisement & Paid Promotions",
    icon: Megaphone,
    desc: "உங்கள் நிறுவனம், தயாரிப்பு அல்லது சேவையை விளம்பரப்படுத்துங்கள்",
    subs: [
      "YouTube Video Advertisement",
      "YouTube Shorts Promotion",
      "Instagram Reels Promotion",
      "Instagram / Facebook Paid Ads",
      "Sponsored Video",
      "Brand Promotion",
      "Product Promotion",
      "Influencer / Creator Promotion",
      "Interview / Business Feature",
      "Event Promotion",
      "Website / App Promotion",
      "OTT Advertisement (Velan OTT)",
      "Paid Social Media Campaign",
      "Other"
    ]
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
  spirituality: "SPR",
  freelancers: "FRE",
  advertisement: "ADV"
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
          <span className="play">
            <Play fill="currentColor" size={16} />
          </span>
          <span>
            <b>VELAN TV</b>
            <small>YOUR TALENT. YOUR FAMILY.</small>
          </span>
        </button>
        <a href="tel:9345746068">
          <Phone size={15} /> 93457 46068
        </a>
      </header>

      {page === "home" && (
        <>
          <section className="hero">
            <div className="shade"></div>
            <div className="hero-copy">
              <div className="kicker">✦ VELAN TV PRESENTS ✦</div>
              <div className="hero-logo">VELAN <i>TV</i></div>
              <h1>
                உங்கள் திறமைக்கு ஒரு மேடை.<br />
                <em>உங்கள் கனவுகளுக்கு ஒரு குடும்பம்.</em>
              </h1>
              <p>
                A Platform for Your Talent.
                A Family for Your Dreams.
              </p>
              <button
                className="gold"
                onClick={() =>
                  document.getElementById("join").scrollIntoView({
                    behavior: "smooth"
                  })
                }
              >
                JOIN THE VELAN FAMILY <ArrowRight size={16} />
              </button>
              <button
                className="outline"
                onClick={() => P("track")}
              >
                விண்ணப்ப நிலை / Track Application
              </button>
            </div>
            <div className="hero-foot">
              <span>வேலனுடன் இணைந்து வளருங்கள்!</span>
              <span>CHENNAI • TAMIL NADU • WORLDWIDE</span>
            </div>
          </section>

          <section className="intro">
            <Sparkles />
            <div>
              <b>உங்கள் திறமையை எங்களுடன் பகிருங்கள்</b>
              <p>
                Share your talent. Explore opportunities.
                Become part of the Velan family.
              </p>
            </div>
          </section>

          <section className="categories" id="join">
            <div className="heading">
              <small>FIND YOUR PLACE WITH US</small>
              <h2>வேலன் குடும்பத்தில் <em>இணையுங்கள்</em></h2>
              <p>
                உங்களுக்கான பிரிவைத் தேர்ந்தெடுத்து விண்ணப்பத்தைப் பதிவு செய்யுங்கள்.
              </p>
            </div>

            <div className="cards">
              {cats.map((c, i) => (
                <button
                  className="card"
                  key={c.id}
                  onClick={() => {
                    C(c);
                    P("subs");
                  }}
                >
                  <small className="num">0{i + 1}</small>
                  <span className="ico">
                    <c.icon size={24} />
                  </span>
                  <b>{c.ta}</b>
                  <label>{c.en}</label>
                  <p>{c.desc}</p>
                  <strong>
                    EXPLORE <ArrowRight size={14} />
                  </strong>
                </button>
              ))}
            </div>
          </section>

          <section className="journey">
            <div>
              <small>YOUR JOURNEY STARTS HERE</small>
              <h2>
                ஒரு விண்ணப்பம்.
                <em>புதிய வாய்ப்புகள்.</em>
              </h2>
            </div>
            <p>
              01 — பிரிவைத் தேர்வு செய்யுங்கள்<br />
              02 — விவரங்களைப் பதிவு செய்யுங்கள்<br />
              03 — விண்ணப்ப எண்ணைப் பெறுங்கள்
            </p>
          </section>
        </>
      )}

      {page === "subs" && (
        <main className="inner">
          <button className="back" onClick={back}>
            <ArrowLeft size={16} /> முகப்புக்குத் திரும்ப / Back
          </button>

          <small className="eyebrow">
            VELAN FAMILY • {cat.en}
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
          <b>VELAN <em>TV</em></b>
          <p>
            உங்கள் திறமைக்கு ஒரு மேடை.<br />
            உங்கள் கனவுகளுக்கு ஒரு குடும்பம்.
          </p>
        </div>
        <div>
          <b>CONTACT</b>
          <a href="tel:9345746068">+91 93457 46068</a>
          <a href="https://wa.me/918807400167">
            WhatsApp: +91 88074 00167
          </a>
        </div>
        <div className="social-links">
          <b>FOLLOW VELAN TV</b>
          <a href="https://www.facebook.com/share/1G4YVRyByD/" target="_blank" rel="noreferrer">
            <Facebook size={16} /> Facebook
          </a>
          <a href="https://www.instagram.com/velan_tv1?lqvp=cXduN3I1dzZiNHJ5" target="_blank" rel="noreferrer">
            <Instagram size={16} /> Instagram
          </a>
          <a href="https://youtube.com/@velantv167?si=tdJCTiUG2geP75nY" target="_blank" rel="noreferrer">
            <Youtube size={16} /> YouTube
          </a>
          <a href="https://www.tiktok.com/" target="_blank" rel="noreferrer">
            <Music2 size={16} /> tiktok.com
          </a>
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
  const needsResume = ["careers", "anchors", "freelancers"].includes(cat.id);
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
        VELAN FAMILY • APPLICATION FORM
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
              {field("கூடுதல் தகவல் / Additional Information", "details", false)}
            </div>
          </>
        )}

        {cat.id === "spirituality" && (
          <>
            <h3>02 — நிகழ்ச்சி விவரங்கள் / Programme Details</h3>
            <div className="fields">
              {field("அனுபவம் / Years of Experience", "experience", false)}
              {field("கோவில் / நிறுவனம் / Temple or Organisation", "purpose", false)}
              {field("கூடுதல் தகவல் / Additional Information", "details", false)}
            </div>
          </>
        )}

        {cat.id === "advertisement" && (
          <>
            <h3>02 — விளம்பரத் தேவைகள் / Advertising Requirements</h3>
            <div className="fields">
              {field("நிறுவனம் / பிராண்ட் / Business or Brand", "purpose")}
              {field("இலக்கு நகரம் / Target City", "target")}
              {field("மாதாந்திர பட்ஜெட் / Monthly Budget", "budget")}
              {field("கூடுதல் தகவல் / Additional Information", "details", false)}
            </div>
          </>
        )}

        {["careers","anchors","freelancers"].includes(cat.id) && (<> <h3>02 — கூடுதல் விவரங்கள் / Additional Details</h3><div className="fields">{field("அனுபவம் / Experience", "experience", false)}{field("கூடுதல் தகவல் / Additional Information", "details", false)}</div></>)}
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
          / I consent to VELAN TV processing my application.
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
        p_location: d.location,
        p_application_id: d.id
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
