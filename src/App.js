import React, { useState } from "react";
import "./App.css";
import { runOfflineCheck } from "./offlineModel"; // offline logic

function App() {
  const [file, setFile] = useState(null);
  const [studentName, setStudentName] = useState("");
  const [degree, setDegree] = useState("");
  const [documentId, setDocumentId] = useState("");

  const [documentText, setDocumentText] = useState("");
  const [aiScore, setAiScore] = useState(null);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const [demoMode, setDemoMode] = useState(false); // demo mode toggle

  // Replace with your ngrok URL
  const BACKEND_URL = "https://b37e55da41ae.ngrok-free.app";

  // file upload handler
  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);
    // reset previous results
    setMessage("");
    setDocumentText("");
    setAiScore(null);
    setReason("");
    setIsVerified(false);
  };

  // main verify function
  const verifyDocument = async () => {
    if (!file) {
      setMessage("❌ Please upload a certificate first.");
      setIsVerified(false);
      return;
    }

    setLoading(true);
    setMessage("⏳ Processing document…");
    setIsVerified(false);

    try {
      if (demoMode) {
        // OFFLINE DEMO LOGIC
        const data = await runOfflineCheck(file, {
          studentName,
          degree,
          documentId,
        });

        setMessage(data.message || "");
        setIsVerified(Boolean(data.verified));
        setDocumentText(data.extractedText || "");
        setReason(data.reason || "");
        if (data.aiScore !== undefined && data.aiScore !== null) {
          setAiScore(parseFloat(data.aiScore));
        } else {
          setAiScore(null);
        }
      } else {
        // ONLINE CALL using ngrok
        const formData = new FormData();
        formData.append("certificate", file);
        formData.append("studentName", studentName);
        formData.append("degree", degree);
        formData.append("documentId", documentId);

        const response = await fetch(`${BACKEND_URL}/api/verify`, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) throw new Error("Server returned an error");

        const data = await response.json();

        setMessage(data.message || "");
        setIsVerified(Boolean(data.verified));
        setDocumentText(data.extractedText || "");
        setReason(data.reason || "");
        if (data.aiScore !== undefined && data.aiScore !== null) {
          setAiScore(parseFloat(data.aiScore));
        } else {
          setAiScore(null);
        }
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Verification failed. Please try again.");
      setIsVerified(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="verify-container">
        <h1>VerifyED</h1>
        <p>Blockchain-Powered Academic Certificate Validation</p>

        {/* Demo Mode Toggle */}
        <div className="input-group">
          <label>Demo Mode:</label>
          <input
            type="checkbox"
            checked={demoMode}
            onChange={(e) => setDemoMode(e.target.checked)}
          />{" "}
          <small>(Run offline without internet)</small>
        </div>

        {/* Upload Certificate */}
        <div className="input-group">
          <label>Upload Certificate:</label>
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={handleFileUpload}
          />
        </div>

        {/* Student Info */}
        <div className="input-group">
          <label>Student Name (optional):</label>
          <input
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Jane Doe"
          />
        </div>

        <div className="input-group">
          <label>Degree / Course (optional):</label>
          <input
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            placeholder="B.Sc in CS"
          />
        </div>

        <div className="input-group">
          <label>Certificate / Register Number (optional):</label>
          <input
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
            placeholder="Enter certificate number or roll number"
          />
        </div>

        <button onClick={verifyDocument} disabled={loading}>
          {loading ? "Processing..." : "Verify Document"}
        </button>

        {/* Status Message */}
        {message && (
          <div className={`message ${isVerified ? "success" : "error"}`}>
            {message}
          </div>
        )}

        {/* AI Score */}
        {aiScore !== null && (
          <div className="hash-box">
            <strong>AI Suspicious Score:</strong>
            <p>{aiScore}%</p>
            <p>
              {aiScore < 40
                ? "✅ Likely Genuine"
                : aiScore < 70
                ? "⚠️ Possibly Suspicious"
                : "❌ Likely Fake"}
            </p>
          </div>
        )}

        {/* Reason */}
        {reason && (
          <div className="hash-box">
            <strong>Analysis Reason:</strong>
            <p>{reason}</p>
          </div>
        )}

        {/* Extracted Text */}
        {documentText && (
          <div className="hash-box">
            <strong>Extracted Text (OCR):</strong>
            <p className="hash-text">{documentText}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
