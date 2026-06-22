import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { DocumentProvider, useDocuments, Document } from "../contexts/DocumentContext";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Separator } from "../components/ui/separator";
import { FileText, LogOut, CheckCircle, XCircle, Clock, Menu, X, Archive } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { id } from "date-fns/locale";

function AdminDashboardContent() {
  const { user, logout, isLoading } = useAuth();
  const { getPendingDocuments, getStoredDocuments, updateDocumentStatus, documents } = useDocuments();
  const navigate = useNavigate();
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [selectedDocForView, setSelectedDocForView] = useState<Document | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<"approve" | "revision">("approve");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      navigate("/");
    }
  }, [user, isLoading, navigate]);

  const pendingDocs = getPendingDocuments();
  const storedDocs = getStoredDocuments();
  const revisionDocs = documents.filter(d => d.status === "revision");

  const handleReview = (doc: Document, action: "approve" | "revision") => {
    setSelectedDoc(doc);
    setReviewAction(action);
    setReviewNote("");
    setIsDialogOpen(true);
  };

  const handleViewDocument = (doc: Document) => {
    setSelectedDocForView(doc);
  };

  const closeViewModal = () => setSelectedDocForView(null);

  const decodeTextDataUrl = (dataUrl: string) => {
    const parts = dataUrl.split(",");
    if (parts.length < 2) return "";
    const [, data] = parts;
    return dataUrl.startsWith("data:text") ? decodeURIComponent(data) : atob(data);
  };

  const renderFilePreview = (doc: Document) => {
    if (!doc.fileDataUrl) {
      return (
        <div className="rounded-lg border border-muted p-4">
          <p className="font-medium">Preview tidak tersedia.</p>
          <p className="text-sm text-muted-foreground">Dokumen hanya dapat dilihat berdasarkan metadata.</p>
        </div>
      );
    }

    if (doc.fileType?.includes("pdf")) {
      return (
        <iframe
          src={doc.fileDataUrl}
          className="w-full min-h-[420px] rounded-lg border"
          title="Preview Dokumen"
        />
      );
    }

    if (doc.fileType?.startsWith("text")) {
      return (
        <pre className="max-h-[420px] overflow-y-auto rounded-lg border border-muted p-4 text-sm whitespace-pre-wrap bg-slate-50">
          {decodeTextDataUrl(doc.fileDataUrl)}
        </pre>
      );
    }

    return (
      <div className="rounded-lg border border-muted p-4">
        <p className="font-medium">Preview terbatas.</p>
        <p className="text-sm text-muted-foreground">Tipe file {doc.fileType ?? "tidak terdeteksi"} belum didukung untuk preview.</p>
      </div>
    );
  };

  const handleSubmitReview = () => {
    if (!selectedDoc) return;

    if (reviewAction === "revision" && !reviewNote.trim()) {
      toast.error("Catatan revisi harus diisi!");
      return;
    }

    updateDocumentStatus(
      selectedDoc.id,
      reviewAction === "approve" ? "stored" : "revision",
      reviewNote || undefined
    );

    toast.success(
      reviewAction === "approve"
        ? "Dokumen berhasil disetujui dan masuk penyimpanan!"
        : "Dokumen dikembalikan ke user untuk revisi"
    );

    setIsDialogOpen(false);
    setSelectedDoc(null);
    setReviewNote("");
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const stats = {
    pending: pendingDocs.length,
    stored: storedDocs.length,
    revision: revisionDocs.length,
    total: documents.length,
  };

  if (!user) return null;

  const DocumentCard = ({ doc }: { doc: Document }) => (
    <div className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-start gap-3">
            <div className="size-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText className="size-5 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium mb-1">{doc.title}</h3>
              <p className="text-sm text-muted-foreground mb-2">{doc.description}</p>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-2">
                <span className="font-medium text-foreground">{doc.userName}</span>
                <span>•</span>
                <span className="truncate">{doc.fileName}</span>
              </div>
              <div className="text-sm text-muted-foreground">
                Dikirim: {format(new Date(doc.submittedAt), "dd MMM yyyy HH:mm", { locale: id })}
              </div>
              {doc.reviewedAt && (
                <div className="text-sm text-muted-foreground">
                  Direview: {format(new Date(doc.reviewedAt), "dd MMM yyyy HH:mm", { locale: id })}
                </div>
              )}
              {doc.reviewNote && (
                <>
                  <Separator className="my-3" />
                  <div className="bg-muted rounded-lg p-3">
                    <p className="text-sm font-medium mb-1">Catatan Review:</p>
                    <p className="text-sm text-muted-foreground">{doc.reviewNote}</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2 lg:items-end">
          <Button size="sm" variant="outline" onClick={() => handleViewDocument(doc)}>
            Lihat
          </Button>
          {doc.status === "pending" && (
            <div className="flex flex-row lg:flex-col gap-2">
              <Button
                size="sm"
                variant="outline"
                className="flex-1 lg:flex-none border-green-300 text-green-700 hover:bg-green-50"
                onClick={() => handleReview(doc, "approve")}
              >
                <CheckCircle className="size-4 mr-2" />
                Setujui
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 lg:flex-none border-red-300 text-red-700 hover:bg-red-50"
                onClick={() => handleReview(doc, "revision")}
              >
                <XCircle className="size-4 mr-2" />
                Revisi
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="size-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <FileText className="size-5 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-lg">Dashboard Admin</h1>
                <p className="text-sm text-muted-foreground hidden sm:block">Kelola review dokumen</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="sm:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
              </Button>
              <Button variant="outline" onClick={handleLogout} className="hidden sm:flex">
                <LogOut className="size-4 mr-2" />
                Keluar
              </Button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="sm:hidden border-t bg-white p-4">
            <Button variant="outline" className="w-full" onClick={handleLogout}>
              <LogOut className="size-4 mr-2" />
              Keluar
            </Button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Dokumen</CardDescription>
              <CardTitle className="text-3xl">{stats.total}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Menunggu Review</CardDescription>
              <CardTitle className="text-3xl text-yellow-600">{stats.pending}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Penyimpanan</CardDescription>
              <CardTitle className="text-3xl text-green-600">{stats.stored}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Revisi</CardDescription>
              <CardTitle className="text-3xl text-red-600">{stats.revision}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Documents Tabs */}
        <Card>
          <CardHeader>
            <CardTitle>Manajemen Dokumen</CardTitle>
            <CardDescription>Review dan kelola dokumen yang masuk</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="pending" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pending" className="gap-2">
                  <Clock className="size-4" />
                  <span className="hidden sm:inline">Pending</span>
                  <Badge variant="secondary" className="ml-1">{stats.pending}</Badge>
                </TabsTrigger>
                <TabsTrigger value="stored" className="gap-2">
                  <CheckCircle className="size-4" />
                  <span className="hidden sm:inline">Penyimpanan</span>
                  <Badge variant="secondary" className="ml-1">{stats.stored}</Badge>
                </TabsTrigger>
                <TabsTrigger value="revision" className="gap-2">
                  <XCircle className="size-4" />
                  <span className="hidden sm:inline">Revisi</span>
                  <Badge variant="secondary" className="ml-1">{stats.revision}</Badge>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="mt-6">
                {pendingDocs.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="size-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Tidak ada dokumen yang menunggu review</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingDocs.map((doc) => (
                      <DocumentCard key={doc.id} doc={doc} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="stored" className="mt-6">
                {storedDocs.length === 0 ? (
                  <div className="text-center py-12">
                    <Archive className="size-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Belum ada dokumen di penyimpanan</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {storedDocs.map((doc) => (
                      <DocumentCard key={doc.id} doc={doc} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="revision" className="mt-6">
                {revisionDocs.length === 0 ? (
                  <div className="text-center py-12">
                    <XCircle className="size-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Tidak ada dokumen dalam revisi</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {revisionDocs.map((doc) => (
                      <DocumentCard key={doc.id} doc={doc} />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>

      {/* Review Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {reviewAction === "approve" ? "Setujui Dokumen" : "Kirim untuk Revisi"}
            </DialogTitle>
            <DialogDescription>
              {reviewAction === "approve"
                ? "Dokumen yang disetujui akan masuk ke penyimpanan"
                : "Dokumen akan dikembalikan ke user dengan catatan revisi"}
            </DialogDescription>
          </DialogHeader>

          {selectedDoc && (
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm font-medium mb-1">Dokumen:</p>
                <p className="font-medium">{selectedDoc.title}</p>
                <p className="text-sm text-muted-foreground mt-1">{selectedDoc.fileName}</p>
                <p className="text-sm text-muted-foreground">Dari: {selectedDoc.userName}</p>
              </div>

              {reviewAction === "revision" && (
                <div className="space-y-2">
                  <Label htmlFor="reviewNote">Catatan Revisi *</Label>
                  <Textarea
                    id="reviewNote"
                    placeholder="Jelaskan apa yang perlu diperbaiki..."
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    rows={4}
                  />
                </div>
              )}

              {reviewAction === "approve" && (
                <div className="space-y-2">
                  <Label htmlFor="reviewNote">Catatan (Opsional)</Label>
                  <Textarea
                    id="reviewNote"
                    placeholder="Tambahkan catatan jika diperlukan..."
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    rows={3}
                  />
                </div>
              )}

              <div className="flex gap-2 justify-end pt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Batal
                </Button>
                <Button
                  onClick={handleSubmitReview}
                  className={reviewAction === "approve" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}
                >
                  {reviewAction === "approve" ? (
                    <>
                      <CheckCircle className="size-4 mr-2" />
                      Setujui
                    </>
                  ) : (
                    <>
                      <XCircle className="size-4 mr-2" />
                      Kirim Revisi
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {selectedDocForView && (
        <Dialog open onOpenChange={closeViewModal}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Lihat Dokumen</DialogTitle>
              <DialogDescription>
                Melihat metadata dan preview dokumen tanpa harus mengunduh.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="rounded-lg border border-muted p-4 bg-white">
                <p className="text-sm text-muted-foreground">Nama file</p>
                <p className="font-medium">{selectedDocForView.fileName}</p>
                <p className="text-sm text-muted-foreground mt-2">Judul: {selectedDocForView.title}</p>
                <p className="text-sm text-muted-foreground">Deskripsi: {selectedDocForView.description}</p>
                <p className="text-sm text-muted-foreground">Status: {selectedDocForView.status}</p>
              </div>
              {renderFilePreview(selectedDocForView)}
              <div className="flex justify-end">
                <Button variant="outline" onClick={closeViewModal}>
                  Tutup
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <AuthProvider>
      <DocumentProvider>
        <AdminDashboardContent />
      </DocumentProvider>
    </AuthProvider>
  );
}
