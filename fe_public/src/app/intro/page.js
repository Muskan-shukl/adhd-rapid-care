"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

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
  { text: "Supportive", bottom: "15%", left: "30%" },
  { text: "Discreet", top: "12%", left: "55%" },
  { text: "Reliable", bottom: "15%", right: "30%" },
];

function Intro() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const handleClick = () => {
    router.push("/care-plan");
  };

  const handleOverlayClick = (e, closeFn) => {
    if (e.target === e.currentTarget) {
      closeFn(false);
    }
  };

  const handelSave = async () => {
    try {
      const body = { name, message };
      const apiResponse = await axios.post(`${baseUrl}/api/contact/new`, body);
      console.log(apiResponse.data);
      setShowContactModal(false);
      setName("");
      setMessage("");
    } catch (err) {
      console.error(err);
    }
  };

  const getModalWidth = () => {
    if (typeof window !== "undefined") {
      const w = window.innerWidth;
      if (w >= 1536) return "800px"; // 2xl
      if (w >= 1280) return "700px"; // xl
      if (w >= 768) return "600px"; // md
    }
    return "90%"; // small screens
  };

  return (
    <div>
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
                alignItems: "center",
                gap: "4px",
                marginBottom: "8px",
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
                alignItems: "center",
                gap: "4px",
                marginBottom: "8px",
                color: "#111827",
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
                alignItems: "center",
                gap: "4px",
                marginBottom: "8px",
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
                alignItems: "center",
                gap: "4px",
                marginBottom: "8px",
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
            onClick={handleClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
              backgroundColor: isHovered
                ? "rgb(20, 70, 90)"
                : "rgb(30, 95, 116)",
              display: "flex",
              alignItems: "center",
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
              transition: "background-color 0.3s ease",
            }}
          >
            See more
            <img
              src="/images/right.svg"
              alt="check"
              style={{ width: "16px", height: "16px" }}
            />
          </button>
        </div>

        {/* Footer Box */}
        <div
          style={{
            position: "absolute",
            bottom: "10px",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: "12px",
            color: "black",
            maxWidth: "420px",
            textAlign: "center",
            width: "100%",
          }}
        >
          © 2025 ARC ·
          <a
            style={{
              color: "black",
              textDecoration: "none",
              margin: "0 4px",
              cursor: "pointer",
            }}
            onClick={(e) => {
              e.preventDefault();
              setShowPrivacyModal(true);
            }}
          >
            Privacy
          </a>
          <a
            style={{
              color: "black",
              textDecoration: "none",
              margin: "0 4px",
              cursor: "pointer",
            }}
            onClick={(e) => {
              e.preventDefault();
              setShowContactModal(true);
            }}
          >
            Contact
          </a>
        </div>
      </div>

      {/* Contact Modal */}
      {showContactModal && (
        <div
          onClick={(e) => handleOverlayClick(e, setShowContactModal)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            padding: "10px",
            boxSizing: "border-box",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "white",
              padding: "20px",
              borderRadius: "8px",
              width: getModalWidth(),
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              fontSize: "clamp(12px, 1.2vw, 14px)",
              lineHeight: 1.4,
            }}
          >
            <h2
              style={{
                marginBottom: "20px",
                textAlign: "left",
                fontSize: "clamp(16px, 2vw, 20px)",
                color: "#111827",
                fontWeight: 600,
              }}
            >
              Contact Us
            </h2>
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "15px",
                borderRadius: "4px",
                border: "1px solid #ccc",
                boxSizing: "border-box",
              }}
            />
            <textarea
              placeholder="Message"
              rows="8"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "15px",
                borderRadius: "4px",
                border: "1px solid #ccc",
                boxSizing: "border-box",
              }}
            />
            <button
              style={{
                backgroundColor: "rgb(30, 95, 116)",
                color: "white",
                border: "none",
                padding: "12px 20px",
                borderRadius: "4px",
                cursor: "pointer",
                width: "100%",
                fontSize: "16px",
                fontWeight: "bold",
              }}
              onClick={() => handelSave()}
            >
              Send
            </button>
          </div>
        </div>
      )}

      {/* Privacy Modal */}
      {showPrivacyModal && (
        <div
          onClick={(e) => handleOverlayClick(e, setShowPrivacyModal)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            padding: "10px",
            boxSizing: "border-box",
            color: "#374151",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "white",
              padding: "20px",
              borderRadius: "8px",
              width: getModalWidth(),
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              fontSize: "clamp(12px, 1.2vw, 14px)",
              lineHeight: 1.4,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <div>
                <h2
                  style={{
                    marginBottom: "16px",
                    color: "#1d4ed8",
                    fontSize: "20px",
                    fontWeight: 600,
                  }}
                >
                  Privacy Notice
                </h2>
              </div>
              <div
                onClick={() => setShowPrivacyModal(false)}
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  color: "#374151",
                  cursor: "pointer",
                }}
              >
                <img
              src="/images/close.svg"
              alt="check"
              style={{ width: "20px", height: "20px" }}
            />
              </div>
            </div>

            <p style={{ fontSize: "14px", marginBottom: "16px" }}>
              <strong>Effective date:</strong> September 2025
            </p>

            <h3
              style={{ fontSize: "16px", marginBottom: "8px", fontWeight: 600 }}
            >
              1) Scope
            </h3>
            <p style={{ fontSize: "14px", marginBottom: "16px" }}>
              This notice explains how this website (“we”, “us”) collects, uses,
              and protects personal information in connection with our online
              services. We aim to comply with applicable privacy laws, including
              the Australian Privacy Principles (APPs).
            </p>

            <h3
              style={{ fontSize: "16px", marginBottom: "8px", fontWeight: 600 }}
            >
              2) Information we collect
            </h3>
            <ul
              style={{
                paddingLeft: "24px",
                listStyleType: "disc",
                marginBottom: "16px",
                fontSize: "14px",
              }}
            >
              <li>
                You provide: name, contact details, account details, messages
                you send us.
              </li>
              <li>
                Payments: payment details are processed by our payment provider;
                we receive limited billing information (no full card numbers).
              </li>
              <li>
                Automatically: device/browser type, IP address, pages viewed,
                and cookie/analytics data.
              </li>
            </ul>

            <h3
              style={{ fontSize: "16px", marginBottom: "8px", fontWeight: 600 }}
            >
              3) How we use information
            </h3>
            <ul
              style={{
                paddingLeft: "24px",
                listStyleType: "disc",
                marginBottom: "16px",
                fontSize: "14px",
              }}
            >
              <li>Provide and operate the site and services.</li>
              <li>Communicate with you and respond to enquiries.</li>
              <li>Improve performance, security, and user experience.</li>
              <li>Comply with legal obligations and enforce our terms.</li>
            </ul>

            <h3
              style={{ fontSize: "16px", marginBottom: "8px", fontWeight: 600 }}
            >
              4) Cookies & analytics
            </h3>
            <p style={{ fontSize: "14px", marginBottom: "16px" }}>
              We use essential cookies and analytics to measure site usage and
              performance. You can control cookies via your browser settings.
            </p>

            <h3
              style={{ fontSize: "16px", marginBottom: "8px", fontWeight: 600 }}
            >
              5) Sharing
            </h3>
            <ul
              style={{
                paddingLeft: "24px",
                listStyleType: "disc",
                marginBottom: "16px",
                fontSize: "14px",
              }}
            >
              <li>
                Service providers (e.g., hosting, payment, analytics) under
                confidentiality obligations;
              </li>
              <li>Authorities where required by law.</li>
            </ul>
            <p>We do not sell personal information.</p>

            <h3
              style={{ fontSize: "16px", marginBottom: "8px", fontWeight: 600 }}
            >
              6) Storage & security
            </h3>
            <p style={{ fontSize: "14px", marginBottom: "16px" }}>
              We use reasonable technical and organisational safeguards. Data
              may be processed in Australia and/or other countries with
              appropriate protections.
            </p>

            <h3
              style={{ fontSize: "16px", marginBottom: "8px", fontWeight: 600 }}
            >
              7) Retention
            </h3>
            <p style={{ fontSize: "14px", marginBottom: "16px" }}>
              We keep information only as long as needed for the purposes above
              or as required by law, then delete or de-identify it.
            </p>

            <h3
              style={{ fontSize: "16px", marginBottom: "8px", fontWeight: 600 }}
            >
              8) Your choices
            </h3>
            <p style={{ fontSize: "14px", marginBottom: "16px" }}>
              You may request access or correction of your personal information,
              and you may object to certain processing subject to legal limits.
            </p>

            <h3
              style={{ fontSize: "16px", marginBottom: "8px", fontWeight: 600 }}
            >
              9) Contact
            </h3>
            <p style={{ fontSize: "14px", marginBottom: "16px" }}>
              For privacy requests or questions, use the Contact link on this
              site.
            </p>

            <h3
              style={{ fontSize: "16px", marginBottom: "8px", fontWeight: 600 }}
            >
              10) Updates
            </h3>
            <p style={{ fontSize: "14px", marginBottom: "16px" }}>
              We may update this notice; the “Effective date” will indicate the
              latest version.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Intro;
