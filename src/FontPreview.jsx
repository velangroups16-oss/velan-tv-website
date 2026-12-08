import React from "react";

const tamilHeading = "உங்கள் திறமைக்கு ஒரு புதிய மேடை.";
const tamilBody = "வேலன் குடும்பத்தில் உங்கள் திறமையையும் கனவுகளையும் பகிர்ந்து கொள்ளுங்கள். உங்கள் பயணத்தின் அடுத்த அத்தியாயம் இங்கிருந்து தொடங்கட்டும்.";
const englishLine = "Bring your talent. Find your people. Build something meaningful.";

export default function FontPreview() {
  return (
    <main className="font-gallery">
      <div className="fg-top"><a href="/">VELAN <i>FAMILY</i></a><span>TYPE DIRECTION / 01</span></div>
      <section className="fg-hero">
        <div className="fg-kicker"><span/> TYPOGRAPHY STUDY · VELAN FAMILY</div>
        <p className="fg-overline">THE NEXT CHAPTER STARTS HERE</p>
        <h1 className="fg-gold-emboss">{tamilHeading}</h1>
        <p className="fg-lead">{tamilBody}</p>
        <div className="fg-en">{englishLine}</div>
        <div className="fg-specimen-mark">Aa <span>அ ஆ இ ஈ</span></div>
        <div className="fg-hero-foot"><span>01 — DISPLAY / ANEK TAMIL</span><span>02 — READING / CATAMARAN</span><span>03 — LATIN / DM SANS</span></div>
      </section>
      <section className="fg-comparison">
        <div className="fg-section-label">01 / THE SELECTED TYPE SYSTEM</div>
        <div className="fg-type-grid">
          <article className="fg-type-card fg-anek"><div className="fg-card-top"><span>DISPLAY TYPEFACE</span><b>01</b></div><h2>அகரம் முதல்<br/>அடையாளம் வரை.</h2><p>{tamilHeading}</p><small>ANEK TAMIL · HEADLINES · 600 / 700 / 800</small></article>
          <article className="fg-type-card fg-catamaran"><div className="fg-card-top"><span>READING TYPEFACE</span><b>02</b></div><h2>ஒவ்வொரு திறமைக்கும்<br/>ஒரு புதிய வாய்ப்பு.</h2><p>{tamilBody}</p><small>CATAMARAN · BODY · 400 / 500 / 600</small></article>
          <article className="fg-type-card fg-dmsans"><div className="fg-card-top"><span>LATIN TYPEFACE</span><b>03</b></div><h2>Make your mark.</h2><p>{englishLine} VELAN FAMILY — A PLACE TO BELONG, A SPACE TO GROW.</p><small>DM SANS · ENGLISH · 400 / 500 / 700</small></article>
        </div>
      </section>
      <section className="fg-lockup">
        <div className="fg-section-label">02 / BRAND IN CONTEXT</div>
        <div className="fg-lockup-grid"><div><span>THE TAMIL HEADLINE</span><h2 className="fg-gold-emboss">திறமைகள்<br/><em>ஒன்றாகும் இடம்.</em></h2></div><div><span>THE SUPPORTING COPY</span><p>{tamilBody}</p><small>{englishLine}</small></div></div>
        <div className="fg-footer-line"><span>VELAN FAMILY</span><span>FONT SPECIMEN · CONCEPT PREVIEW</span></div>
      </section>
      <footer className="fg-bottom"><span>VELAN FAMILY — TYPE STUDY</span><a href="/">RETURN TO WEBSITE ↗</a></footer>
    </main>
  );
}
