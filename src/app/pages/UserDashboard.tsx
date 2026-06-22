import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { DocumentProvider, useDocuments, Document } from "../contexts/DocumentContext";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Separator } from "../components/ui/separator";
import { FileText, LogOut, Upload, Clock, CheckCircle, AlertCircle, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { id } from "date-fns/locale";

function UserDashboardContent() {
  const { user, logout, isLoading } = useAuth();
  const { addDocument, updateDocument, deleteDocument, getUserDocuments } = useDocuments();
  const navigate = useNavigate();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDocForView, setSelectedDocForView] = useState<Document | null>(null);
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    fileName: "",
    fileType: "",
    fileDataUrl: "",
  });

  const resetForm = () => {
    setEditingDoc(null);
    setFormData({ title: "", description: "", fileName: "", fileType: "", fileDataUrl: "" });
  };

  const handleOpenNewDocument = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const handleEditDocument = (doc: Document) => {
    setEditingDoc(doc);
    setFormData({
      title: doc.title,
      description: doc.description,
      fileName: doc.fileName,
      fileType: doc.fileType || "",
      fileDataUrl: doc.fileDataUrl || "",
    });
    setIsDialogOpen(true);
  };

  const handleDeleteDocument = (id: string) => {
    deleteDocument(id);
    toast.success("Dokumen berhasil dihapus.");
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

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "user")) {
      navigate("/");
    }
  }, [user, isLoading, navigate]);

  const userDocuments = user ? getUserDocuments(user.id) : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.fileName) {
      toast.error("Semua field harus diisi!");
      return;
    }

    if (user) {
      if (editingDoc) {
        updateDocument(editingDoc.id, {
          title: formData.title,
          description: formData.description,
          fileName: formData.fileName,
          fileType: formData.fileType,
          fileDataUrl: formData.fileDataUrl,
        });
        toast.success("Dokumen berhasil diperbarui!");
      } else {
        addDocument({
          ...formData,
          userId: user.id,
          userName: user.name,
        });
        toast.success("Dokumen berhasil dikirim!");
      }

      resetForm();
      setIsDialogOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300"><Clock className="size-3 mr-1" /> Pending</Badge>;
      case "stored":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300"><CheckCircle className="size-3 mr-1" /> Disimpan</Badge>;
      case "revision":
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300"><AlertCircle className="size-3 mr-1" /> Revisi</Badge>;
      default:
        return null;
    }
  };

  const stats = {
    total: userDocuments.length,
    pending: userDocuments.filter(d => d.status === "pending").length,
    stored: userDocuments.filter(d => d.status === "stored").length,
    revision: userDocuments.filter(d => d.status === "revision").length,
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="size-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="size-5 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-lg">Dashboard User</h1>
                <p className="text-sm text-muted-foreground hidden sm:block">Selamat datang, {user.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <Button className="hidden sm:flex" onClick={handleOpenNewDocument}>
                  <Upload className="size-4 mr-2" />
                  Kirim Dokumen
                </Button>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Kirim Dokumen Baru</DialogTitle>
                    <DialogDescription>
                      Isi formulir di bawah untuk mengirim dokumen untuk di-review
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Judul Dokumen</Label>
                      <Input
                        id="title"
                        placeholder="Masukkan judul dokumen"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Deskripsi</Label>
                      <Textarea
                        id="description"
                        placeholder="Masukkan deskripsi dokumen"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fileName">Pilih File</Label>
                      <Input
                        id="fileName"
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = () => {
                              setFormData({
                                ...formData,
                                fileName: file.name,
                                fileType: file.type,
                                fileDataUrl: reader.result as string,
                              });
                            };
                            reader.readAsDataURL(file);
                          } else {
                            setFormData({
                              ...formData,
                              fileName: "",
                              fileType: "",
                              fileDataUrl: "",
                            });
                          }
                        }}
                      />
                      {formData.fileName && (
                        <p className="text-sm text-muted-foreground">File dipilih: {formData.fileName}</p>
                      )}
                    </div>
                    <div className="flex gap-2 justify-end pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Batal
                      </Button>
                      <Button type="submit">
                        Kirim
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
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
          <div className="sm:hidden border-t bg-white p-4 space-y-2">
            <Button className="w-full" onClick={() => { handleOpenNewDocument(); setMobileMenuOpen(false); }}>
              <Upload className="size-4 mr-2" />
              Kirim Dokumen
            </Button>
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
              <CardDescription>Pending</CardDescription>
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

        {/* Documents List */}
        <Card>
          <CardHeader>
            <CardTitle>Dokumen Saya</CardTitle>
            <CardDescription>Daftar semua dokumen yang telah Anda kirim</CardDescription>
          </CardHeader>
          <CardContent>
            {userDocuments.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="size-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">Anda belum mengirim dokumen apapun</p>
                <Button onClick={handleOpenNewDocument}>
                  <Upload className="size-4 mr-2" />
                  Kirim Dokumen Pertama
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {userDocuments.map((doc) => (
                  <div key={doc.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-start gap-3">
                          <div className="size-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <FileText className="size-5 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium mb-1">{doc.title}</h3>
                            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{doc.description}</p>
                            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                              <span className="truncate">{doc.fileName}</span>
                              <span>•</span>
                              <span>{format(new Date(doc.submittedAt), "dd MMM yyyy HH:mm", { locale: id })}</span>
                            </div>
                          </div>
                        </div>
                        {doc.status === "revision" && doc.reviewNote && (
                          <>
                            <Separator className="my-3" />
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3 ml-13">
                              <p className="text-sm font-medium text-red-900 mb-1">Catatan Revisi:</p>
                              <p className="text-sm text-red-700">{doc.reviewNote}</p>
                            </div>
                          </>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                        <Button size="sm" variant="outline" onClick={() => handleViewDocument(doc)}>
                          Lihat
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEditDocument(doc)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-600 border border-red-200 hover:bg-red-50" onClick={() => handleDeleteDocument(doc.id)}>
                          Hapus
                        </Button>
                        {getStatusBadge(doc.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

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

export default function UserDashboard() {
  return (
    <AuthProvider>
      <DocumentProvider>
        <UserDashboardContent />
      </DocumentProvider>
    </AuthProvider>
  );
}
