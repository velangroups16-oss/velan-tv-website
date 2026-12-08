import React, { useState } from "react";
import Admin from "./Admin.jsx";
import FontPreview from "./FontPreview.jsx";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Mic2, Clapperboard, Flower2, Users, Megaphone, Phone, Send, CheckCircle2, ShieldCheck, Facebook, Instagram, Youtube, Music2, Menu, X, MoveUpRight, Camera, Upload, ChevronRight } from "lucide-react";
import { configured, db } from "./supabase";

const cats=[
{id:"careers",ta:"தொழில்நுட்பக் குழு",en:"Production & Technical Team",icon:BriefcaseBusiness,desc:"பக்தி நிகழ்ச்சிகளின் தயாரிப்பில் உங்கள் திறமையுடன் இணையுங்கள்",subs:["கேமராமேன் / Cameraman","வீடியோ எடிட்டர் / Video Editor","உதவி இயக்குநர் / Assistant Director","தயாரிப்பு உதவியாளர் / Production Assistant","மற்ற தொழில்நுட்பப் பணிகள் / Other Technical Jobs"]},
{id:"anchors",ta:"நிகழ்ச்சித் தொகுப்பாளர்கள்",en:"Anchors & Presenters",icon:Mic2,desc:"ஆன்மீக நிகழ்ச்சிகளை உங்கள் குரலாலும் ஆளுமையாலும் மக்களிடம் கொண்டு செல்லுங்கள்",subs:["நிகழ்ச்சித் தொகுப்பாளர் / TV Anchor","களத் தொகுப்பாளர் / Field Anchor"]},
{id:"acting",ta:"நடிப்பு மற்றும் ஆடிஷன்",en:"Actors & Auditions",icon:Clapperboard,desc:"பக்தி மற்றும் ஆன்மீகத் திரைப்படங்கள், தொடர்களில் பங்கேற்க விண்ணப்பியுங்கள்",subs:[]},
{id:"spirituality",ta:"ஆன்மீக ஆளுமைகள்",en:"Spiritual Voices & Temple Stories",icon:Flower2,desc:"திருக்கோயில்கள், அருள்வாக்கு, ஜோதிடம் மற்றும் ஆன்மீக அனுபவங்களைப் பகிருங்கள்",subs:["கோவில்கள் / Temples","ஜோதிடம் / Astrology","அருள்வாக்கு / Arulvaakku","குறி மேடை / Kuri Medai","மாந்திரீகம் / Mantrikam","பேசும் தெய்வங்கள் / Pesum Deivangal","வாஸ்து / Vastu","ஆன்மீகப் பேச்சாளர்கள் / Spiritual Speakers","ஆன்மீக நிகழ்ச்சிகள் / Spiritual Programs","ஆயுர்வேத மருத்துவம் / Ayurveda"]},
{id:"freelancers",ta:"சுயாதீனக் கலைஞர்கள்",en:"Freelance Creators",icon:Users,desc:"திட்ட அடிப்படையில் வேலன் டிவியின் பக்தி தயாரிப்புகளுடன் இணையுங்கள்",subs:["ஃப்ரீலான்ஸ் தொகுப்பாளர் / Freelance Anchor","ஃப்ரீலான்ஸ் எடிட்டர் / Freelance Editor","ஃப்ரீலான்ஸ் கேமராமேன் / Freelance Cameraman"]},
{id:"advertisement",ta:"விளம்பரக் கூட்டாண்மை",en:"Advertising & Brand Partnerships",icon:Megaphone,desc:"ஆன்மீக பார்வையாளர்களைச் சென்றடைய உங்கள் பிராண்டை வேலன் டிவியுடன் இணைக்கவும்",subs:["YouTube Video Advertisement","YouTube Shorts Promotion","Instagram Reels Promotion","Instagram / Facebook Paid Ads","Sponsored Video","Brand Promotion","Product Promotion","Influencer / Creator Promotion","Interview / Business Feature","Event Promotion","Website / App Promotion","OTT Advertisement (Velan OTT)","Paid Social Media Campaign","Other"]}
];
const projects=[["பக்தித் திரைப்படம்","Devotional Film — Casting Registration"],["ஆன்மீகத் தொடர்","Coming Soon"]];
const prefixes={careers:"CAR",anchors:"ANC",acting:"ACT",spirituality:"SPR",freelancers:"FRE",advertisement:"ADV"};
function compressPhoto(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{const max=1200,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);const ctx=canvas.getContext("2d");if(!ctx){URL.revokeObjectURL(url);reject(new Error("புகைப்படத்தை மாற்ற முடியவில்லை"));return;}ctx.drawImage(img,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{URL.revokeObjectURL(url);if(!blob){reject(new Error("புகைப்படத்தைச் சுருக்க முடியவில்லை"));return;}const reader=new FileReader();reader.onload=()=>resolve({fileName:file.name.replace(/\\.[^.]+$/,"")+".jpg",mimeType:"image/jpeg",base64:String(reader.result).split(",")[1]});reader.onerror=()=>reject(new Error("புகைப்படத்தைப் படிக்க முடியவில்லை"));reader.readAsDataURL(blob);},"image/jpeg",.72);};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("புகைப்படத்தைத் திறக்க முடியவில்லை"));};img.src=url;});}

export default function App(){
const [page,P]=useState("home"),[cat,C]=useState(null),[sub,S]=useState(""),[proj,J]=useState(""),[done,D]=useState(""),[menuOpen,setMenuOpen]=useState(false);
const top=()=>window.scrollTo({top:0,behavior:"smooth"}),back=()=>{P("home");C(null);S("");J("");D("");setMenuOpen(false);top();},choose=c=>{C(c);P("subs");setMenuOpen(false);top();},scrollJoin=()=>{document.getElementById("join")?.scrollIntoView({behavior:"smooth"});setMenuOpen(false);},navigate=p=>{P(p);setMenuOpen(false);top();};
if(window.location.pathname.replace(/\\/+$/,"")==="/admin")return <Admin/>;
if(window.location.pathname.replace(/\\/+$/,"")==="/font-preview")return <FontPreview/>;
return <div className="vf-site vf-reimagined">
<div className="v2-announce"><span>தமிழ் பக்தி <i/> ஆன்மீக மரபு <i/> தெய்வீகக் கதைகள்</span><span>VELAN TV — DEVOTIONAL MEDIA</span></div>
<header className="v2-header"><button className="v2-brand" onClick={back}><span className="v2-seal">V<small>TV</small></span><span><b>VELAN <i>TV</i></b><small>DEVOTIONAL MEDIA NETWORK</small></span></button><button className="v2-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label="Menu">{menuOpen?<X/>:<Menu/>}</button><nav className={menuOpen?"v2-nav open":"v2-nav"}><button onClick={back}>முகப்பு <small>HOME</small></button><button onClick={scrollJoin}>பங்கேற்க <small>JOIN US</small></button><button onClick={()=>navigate("track")}>விண்ணப்ப நிலை <small>TRACK</small></button></nav><button className="v2-header-cta" onClick={scrollJoin}>பங்கேற்புப் பதிவு <ArrowRight size={16}/></button></header>
{page==="home"&&<main>
<section className="v2-hero"><div className="v2-temple-scene" aria-hidden="true"><div className="v2-sun-disc"></div><div className="v2-mandala"></div><div className="v2-gopuram"><b/><b/><b/><b/><b/><b/></div><div className="v2-temple-base"></div><div className="v2-lamp">✦</div></div><div className="v2-hero-copy"><div className="v2-kicker"><i/> THE SACRED STORIES OF TAMIL LAND</div><div className="v2-wordmark">VELAN <em>TV</em></div><h1>பக்தியின் பாதையில்<br/><em>ஒன்றிணைவோம்.</em></h1><p>திருக்கோயில்களின் தொன்மை, தெய்வீக மரபுகள், ஆன்மீக ஆளுமைகள், பக்தர்களின் அனுபவங்கள் — அனைத்தையும் தமிழில் உலகெங்கும் கொண்டு செல்லும் ஊடகப் பயணம்.</p><div className="v2-actions"><button className="v2-gold-button" onClick={scrollJoin}>வேலன் டிவியுடன் இணையுங்கள் <ArrowRight size={17}/></button><button className="v2-text-button" onClick={()=>navigate("track")}>விண்ணப்ப நிலையை அறிய <MoveUpRight size={15}/></button></div><div className="v2-hero-tags"><span>திருக்கோயில் மரபுகள்</span><span>ஆன்மீகக் குரல்கள்</span><span>பக்தித் தயாரிப்புகள்</span></div></div><div className="v2-hero-label"><span>01 / DEVOTION</span><span>FAITH · HERITAGE · STORIES</span></div><div className="v2-vertical-label">தமிழ் ஆன்மீகத்தின் குரல்</div></section>
<section className="v2-manifesto"><div className="v2-index">01 <i/> எங்கள் நோக்கம்</div><div className="v2-manifesto-grid"><h2>நம்பிக்கையைப்<br/><em>கதைகளாக்குகிறோம்.</em></h2><div><p>ஒவ்வொரு திருக்கோயிலுக்கும் ஒரு வரலாறு. ஒவ்வொரு பக்தருக்கும் ஒரு அனுபவம். ஒவ்வொரு ஆன்மீக ஆளுமைக்கும் ஒரு பயணம். இவற்றை மரியாதையுடனும் தரமான ஊடகத் தயாரிப்புடனும் மக்களிடம் கொண்டு சேர்ப்பதே வேலன் டிவியின் நோக்கம்.</p><small>ROOTED IN TAMIL CULTURE. CREATED FOR EVERY DEVOTIONAL HEART.</small></div></div></section>
<section className="v2-feature"><div className="v2-feature-art"><div className="v2-feature-frame"><span>ஓம்</span><b>பேசும்<br/>தெய்வங்கள்</b><small>VELAN TV ORIGINAL DEVOTIONAL SERIES</small></div></div><div className="v2-feature-copy"><div className="v2-index">02 <i/> VELAN TV ORIGINALS</div><p className="v2-eyebrow">FEATURED DEVOTIONAL SERIES</p><h2>பேசும் <em>தெய்வங்கள்</em></h2><p>அருள்வாக்கு, இறை அனுபவங்கள், வழிபாட்டு மரபுகள் மற்றும் பக்தர்களின் நம்பிக்கைக் கதைகள் இடம்பெறும் வேலன் டிவியின் சிறப்பு நிகழ்ச்சி.</p><button className="v2-outline-button" onClick={()=>choose(cats.find(x=>x.id==="spirituality"))}>நிகழ்ச்சியில் பங்கேற்க <ArrowRight size={16}/></button></div></section>
<section className="v2-join" id="join"><div className="v2-index">03 <i/> BE PART OF THE JOURNEY</div><div className="v2-join-heading"><h2>உங்கள் பங்களிப்பால்<br/><em>பக்திப் பயணம் தொடரட்டும்.</em></h2><p>நீங்கள் ஒரு கலைஞரா? ஆன்மீக ஆளுமையா? தயாரிப்புக் குழுவில் இணைய விரும்புகிறீர்களா? உங்களுக்கான பிரிவைத் தேர்ந்தெடுங்கள்.</p></div><div className="v2-category-grid">{cats.map((c,i)=>{const Icon=c.icon;return <button className="v2-category" key={c.id} onClick={()=>choose(c)}><span className="v2-number">0{i+1}</span><span className="v2-category-icon"><Icon size={23}/></span><h3>{c.ta}</h3><small>{c.en}</small><p>{c.desc}</p><span className="v2-category-link">பிரிவைப் பார்க்க <ArrowRight size={15}/></span></button>})}</div></section>
<section className="v2-process"><div className="v2-index">04 <i/> HOW TO PARTICIPATE</div><div className="v2-process-grid"><h2>உங்கள் பங்கேற்பு<br/><em>மூன்று படிகளில்.</em></h2><div className="v2-steps"><article><b>01</b><div><h3>பிரிவைத் தேர்ந்தெடுங்கள்</h3><p>உங்களுக்கு ஏற்ற பங்கேற்புப் பிரிவைத் தேர்வு செய்யுங்கள்.</p></div></article><article><b>02</b><div><h3>விண்ணப்பத்தை நிரப்புங்கள்</h3><p>தேவையான விவரங்களையும் புகைப்படங்களையும் சமர்ப்பியுங்கள்.</p></div></article><article><b>03</b><div><h3>விண்ணப்ப எண்ணைப் பெறுங்கள்</h3><p>உங்கள் விண்ணப்ப நிலையை இணையதளத்தில் தொடர்ந்து அறியலாம்.</p></div></article></div></div></section>
<section className="v2-last-call"><div><small>VELAN TV • DEVOTIONAL MEDIA NETWORK</small><h2>பக்தியின் குரலாக<br/><em>நீங்களும் இணையுங்கள்.</em></h2></div><button className="v2-gold-button" onClick={scrollJoin}>இப்போதே பதிவு செய்யுங்கள் <ArrowRight size={17}/></button></section>
</main>}
{page==="subs"&&<main className="v2-inner"><button className="v2-back" onClick={back}><ArrowLeft size={16}/> முகப்புக்குத் திரும்ப</button><div className="v2-index">VELAN TV / PARTICIPATION {String(cats.findIndex(x=>x.id===cat?.id)+1).padStart(2,"0")}</div><div className="v2-inner-heading"><small>பங்கேற்புப் பிரிவு</small><h1>{cat.ta}</h1><p>{cat.desc}</p></div>{cat.id==="acting"?<div className="v2-projects">{projects.map((p,i)=><article key={p[0]}><small>{i===0?"CASTING OPEN":"COMING SOON"}</small><h2>{p[0]}</h2><p>{p[1]}</p>{i===0&&<button className="v2-gold-button" onClick={()=>{S("Acting & Auditions");J(p[0]);P("form");top();}}>விண்ணப்பிக்க <ArrowRight size={16}/></button>}</article>)}</div>:<div className="v2-subcategories">{cat.subs.map((s,i)=><button key={s} onClick={()=>{S(s);P("form");top();}}><span>{String(i+1).padStart(2,"0")}</span><b>{s}</b><ChevronRight size={18}/></button>)}</div>}</main>}
{page==="form"&&<div className="vf-form-shell v2-form"><ApplicationForm cat={cat} sub={sub} project={proj} onBack={()=>P("subs")} onDone={D} done={done}/></div>}
{page==="track"&&<div className="vf-form-shell v2-form"><Track/></div>}
<footer className="v2-footer"><div className="v2-footer-grid"><div><div className="v2-brand footer-brand"><span className="v2-seal">V<small>TV</small></span><span><b>VELAN <i>TV</i></b><small>DEVOTIONAL MEDIA NETWORK</small></span></div><p>தமிழ் ஆன்மீகத்தின் குரல்.<br/>பக்தி மரபுகளின் தளம்.</p></div><div><small>தொடர்புக்கு / CONTACT</small><a href="tel:9345746068">+91 93457 46068</a><a href="https://wa.me/918807400167">WhatsApp: +91 88074 00167</a></div><div><small>FOLLOW VELAN TV</small><a href="https://www.facebook.com/share/1G4YVRyByD/" target="_blank" rel="noreferrer"><Facebook size={15}/> Facebook</a><a href="https://www.instagram.com/velan_tv1?lqvp=cXduN3I1dzZiNHJ5" target="_blank" rel="noreferrer"><Instagram size={15}/> Instagram</a><a href="https://youtube.com/@velantv167?si=tdJCTiUG2geP75nY" target="_blank" rel="noreferrer"><Youtube size={15}/> YouTube</a><a href="https://www.tiktok.com/" target="_blank" rel="noreferrer"><Music2 size={15}/> TikTok</a></div></div><div className="v2-footer-bottom"><span>© {new Date().getFullYear()} VELAN TV. ALL RIGHTS RESERVED.</span><button onClick={()=>navigate("track")}>APPLICATION TRACKING <ArrowRight size={14}/></button><span>FAITH · CULTURE · COMMUNITY</span></div></footer>
<div className="v2-mobile-actions"><a href="tel:9345746068"><Phone size={16}/> CALL</a><a href="https://wa.me/918807400167"><Send size={16}/> WHATSAPP</a></div>
</div>;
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
