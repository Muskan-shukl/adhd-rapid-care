import React from "react";

const floatingWords = [
  { text: "Fast", top: "12%", left: "28%" },
  { text: "Transparent", top: "12%", left: "40%" },
  { text: "Quality", top: "12%", right: "25%" },
  { text: "Friendly", top: "28%", left: "20%" },
  { text: "Financial", bottom: "42%", left: "20%" },
  { text: "Secure", bottom: "55%", left: "20%" },
  { text: "Flexible", bottom: "28%", left: "22%" },
  { text: "Experience", top: "28%", right: "20%" },
  { text: "Convenient", top: "43%", right: "20%" },
  { text: "Private", bottom: "42%", right: "20%" },
  { text: "Online", bottom: "28%", right: "22%" },
  // Added new floating words
  { text: "Supportive", bottom: "15%", left: "30%" },
  { text: "Discreet", top: "12%", left: "55%" },
  { text: "Reliable", bottom: "15%", right: "30%" },
];

function Intro() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%)",
        fontFamily: '"Inter", Arial, sans-serif',
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
        padding: "20px",
        boxSizing: "border-box",
      }}
    >
      {/* Floating Words */}
      {floatingWords.map((word, index) => (
        <span
          key={index}
          style={{
            position: "absolute",
            color: "black",
            fontSize: "clamp(12px, 1.5vw, 16px)",
            opacity: 0.4,
            zIndex: 1,
            pointerEvents: "none",
            ...(word.top && { top: word.top }),
            ...(word.bottom && { bottom: word.bottom }),
            ...(word.left && { left: word.left }),
            ...(word.right && { right: word.right }),
          }}
        >
          {word.text}
        </span>
      ))}

      {/* Main Card */}
      <div
        style={{
          backgroundColor: "white",
          padding: "30px 40px",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          boxShadow: "0 1px 2px 0 rgba(0,0,0,0.05)",
          maxWidth: "420px",
          width: "100%",
          color: "black",
          zIndex: 2,
        }}
      >
        <h2
          style={{
            textAlign: "left",
            fontSize: "20px",
            color: "#111827",
            fontWeight: 600,
            lineHeight: 1.3,
            margin: "0px",
          }}
        >
          Quality care, on your terms
        </h2>
        <p
          style={{
            textAlign: "left",
            color: "#4b5563",
            fontSize: "12px",
            marginTop: "8px",
            marginBottom: "20px",
          }}
        >
          Telehealth · Affordable ($79) · Australia-wide · Secure & Private
        </p>
        <ul
          style={{
            textAlign: "left",
            marginTop: "12px",
            marginBottom: "24px",
            lineHeight: 1.3,
            paddingLeft: 0,
            listStyle: "none",
            fontSize: "12px",
          }}
        >
          <li
            style={{
              display: "flex",
              fontFamily: "'Poppins', sans-serif",
              fontSize: "12px",
              marginBottom: "8px",
              alignItems: "center",
              gap: "4px",
              color: "#111827",
            }}
          >
            <img
              src="/images/direction.svg"
              alt="check"
              style={{ width: "16px", height: "16px" }}
            />
            Weekly check-ins
          </li>
          <li
            style={{
              display: "flex",
              fontFamily: "'Poppins', sans-serif",
              fontSize: "12px",
              marginBottom: "8px",
              color: "#111827",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <img
              src="/images/direction.svg"
              alt="check"
              style={{ width: "16px", height: "16px" }}
            />
            SMS support between visits
          </li>
          <li
            style={{
              display: "flex",
              fontFamily: "'Poppins', sans-serif",
              fontSize: "12px",
              marginBottom: "8px",
              alignItems: "center",
              gap: "4px",
              color: "#111827",
            }}
          >
            <img
              src="/images/direction.svg"
              alt="check"
              style={{ width: "16px", height: "16px" }}
            />
            Experienced clinicians
          </li>
          <li
            style={{
              display: "flex",
              fontFamily: "'Poppins', sans-serif",
              fontSize: "12px",
              marginBottom: "8px",
              alignItems: "center",
              gap: "4px",
              color: "#111827",
            }}
          >
            <img
              src="/images/direction.svg"
              alt="check"
              style={{ width: "16px", height: "16px" }}
            />
            Cancel anytime
          </li>
        </ul>
        <button
          style={{
            backgroundColor: "rgb(30, 95, 116)",
            display: "flex",
            alignItems: "center",
            textAlign: "center",
            justifyContent: "center",
            gap: "10px",
            color: "white",
            border: "none",
            padding: "12px 24px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: 600,
            width: "100%",
          }}
          // onMouseEnter={(e) => (e.target.style.backgroundColor = "#1d4ed8")}
          // onMouseLeave={(e) => (e.target.style.backgroundColor = "#2563eb")}
        >
          See more
          <img
            src="/images/right.svg"
            alt="check"
            style={{ width: "16px", height: "16px", color: "white" }}
          />
        </button>
      </div>

      {/* Footer Box */}
      <div
        style={{
          position: "absolute", // stick to bottom of the container/page
          bottom: "10px",
          left: "50%",
          transform: "translateX(-50%)", // center horizontally
          fontSize: "12px",
          color: "black",
          maxWidth: "420px",
          textAlign: "center",
          width: "100%",
        }}
      >
        © 2025 ARC ·
        <a
          href="#"
          style={{ color: "black", textDecoration: "none", margin: "0 4px" }}
        >
          Privacy
        </a>
        <a
          href="#"
          style={{ color: "black", textDecoration: "none", margin: "0 4px" }}
        >
          Contact
        </a>
      </div>
    </div>
  );
}

export default Intro;
