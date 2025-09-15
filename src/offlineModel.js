// frontend/src/offlineModel.js
import CryptoJS from "crypto-js";

// same demo data here for offline mode:
const demoCertificates = [
  {
    studentName: "EMIMA SWEETY R",
    degree: "Python Course",
    documentId: "3734",
  },
  {
    studentName: "Jane Doe",
    degree: "B.Sc in CS",
    documentId: "DOC123456",
  },
  {
    studentName: "John Smith",
    degree: "MBA",
    documentId: "DOC654321",
  },
].map((record) => ({
  ...record,
  hash: CryptoJS.SHA256(
    record.studentName + record.degree + record.documentId
  ).toString(),
}));

export async function runOfflineCheck(file, { studentName, degree, documentId }) {
  // compute hash based on inputs
  const hashValue = CryptoJS.SHA256(studentName + degree + documentId).toString();

  const found = demoCertificates.find((record) => record.hash === hashValue);

  if (found) {
    return {
      verified: true,
      message: "✅ (OFFLINE DEMO) Certificate matches demo blockchain records",
      studentName: found.studentName,
      degree: found.degree,
      documentId: found.documentId,
      hash: found.hash,
      aiScore: "10",
      extractedText: "Offline Demo Mode: Skipping OCR",
    };
  } else {
    return {
      verified: false,
      message: "❌ (OFFLINE DEMO) Certificate not found in demo records",
      studentName,
      degree,
      documentId,
      hash: hashValue,
      aiScore: "80",
      extractedText: "Offline Demo Mode: Skipping OCR",
    };
  }
}
