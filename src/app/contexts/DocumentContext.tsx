import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type DocumentStatus = "pending" | "revision" | "stored";

export interface Document {
  id: string;
  title: string;
  description: string;
  fileName: string;
  fileType?: string;
  fileDataUrl?: string;
  userId: string;
  userName: string;
  status: DocumentStatus;
  submittedAt: Date;
  reviewedAt?: Date;
  reviewNote?: string;
}

const DEMO_DOCUMENTS: Document[] = [
  {
    id: "1001",
    title: "Proposal Proyek UX/UI",
    description: "Proposal lengkap untuk pembaruan antarmuka review dokumen.",
    fileName: "proposal-uxui.pdf",
    userId: "1",
    userName: "John Doe",
    status: "pending",
    submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1),
  },
  {
    id: "1002",
    title: "Laporan Evaluasi Sistem",
    description: "Laporan yang perlu direvisi berdasarkan komentar reviewer.",
    fileName: "laporan-evaluasi.docx",
    userId: "1",
    userName: "John Doe",
    status: "revision",
    submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    reviewNote: "Mohon perbaiki layout tabel dan judul bab 2",
  },
  {
    id: "1003",
    title: "Rencana Anggaran 2026",
    description: "Dokumen anggaran yang sudah masuk penyimpanan untuk kuartal berikutnya.",
    fileName: "rencana-anggaran.xlsx",
    userId: "1",
    userName: "John Doe",
    status: "stored",
    submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6),
  },
  {
    id: "1004",
    title: "Draft Kebijakan Privasi",
    description: "Draft awal yang belum direview admin.",
    fileName: "privasi-draft.pdf",
    userId: "3",
    userName: "Jane Smith",
    status: "pending",
    submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 10),
  },
];

interface DocumentContextType {
  documents: Document[];
  addDocument: (doc: Omit<Document, "id" | "submittedAt" | "status">) => void;
  updateDocument: (id: string, updates: Partial<Omit<Document, "id" | "userId" | "userName" | "submittedAt" | "status">>) => void;
  deleteDocument: (id: string) => void;
  updateDocumentStatus: (id: string, status: DocumentStatus, reviewNote?: string) => void;
  getUserDocuments: (userId: string) => Document[];
  getPendingDocuments: () => Document[];
  getStoredDocuments: () => Document[];
  seedDemoDocuments: () => void;
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [documents, setDocuments] = useState<Document[]>([]);

  useEffect(() => {
    const storedDocs = localStorage.getItem("documents");
    if (storedDocs) {
      const parsedDocs = JSON.parse(storedDocs);
      // Convert date strings back to Date objects
      const docsWithDates = parsedDocs.map((doc: any) => ({
        ...doc,
        submittedAt: new Date(doc.submittedAt),
        reviewedAt: doc.reviewedAt ? new Date(doc.reviewedAt) : undefined,
      }));
      setDocuments(docsWithDates);
    } else {
      setDocuments(DEMO_DOCUMENTS);
      localStorage.setItem("documents", JSON.stringify(DEMO_DOCUMENTS));
    }
  }, []);

  useEffect(() => {
    if (documents.length > 0) {
      localStorage.setItem("documents", JSON.stringify(documents));
    }
  }, [documents]);

  const addDocument = (doc: Omit<Document, "id" | "submittedAt" | "status">) => {
    const newDoc: Document = {
      ...doc,
      id: Date.now().toString(),
      submittedAt: new Date(),
      status: "pending",
    };
    setDocuments((prev) => [newDoc, ...prev]);
  };

  const updateDocument = (
    id: string,
    updates: Partial<Omit<Document, "id" | "userId" | "userName" | "submittedAt" | "status">>
  ) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === id
          ? {
              ...doc,
              ...updates,
            }
          : doc
      )
    );
  };

  const deleteDocument = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const updateDocumentStatus = (id: string, status: DocumentStatus, reviewNote?: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === id
          ? {
              ...doc,
              status,
              reviewedAt: new Date(),
              reviewNote,
            }
          : doc
      )
    );
  };

  const seedDemoDocuments = () => {
    setDocuments(DEMO_DOCUMENTS);
    localStorage.setItem("documents", JSON.stringify(DEMO_DOCUMENTS));
  };

  const getUserDocuments = (userId: string) => {
    return documents.filter((doc) => doc.userId === userId);
  };

  const getPendingDocuments = () => {
    return documents.filter((doc) => doc.status === "pending");
  };

  const getStoredDocuments = () => {
    return documents.filter((doc) => doc.status === "stored");
  };

  return (
    <DocumentContext.Provider
      value={{
        documents,
        addDocument,
        updateDocument,
        deleteDocument,
        updateDocumentStatus,
        getUserDocuments,
        getPendingDocuments,
        getStoredDocuments,
        seedDemoDocuments,
      }}
    >
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocuments() {
  const context = useContext(DocumentContext);
  if (!context) {
    throw new Error("useDocuments must be used within DocumentProvider");
  }
  return context;
}
