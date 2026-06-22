import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { Alert, AlertDescription } from "../components/ui/alert";
import { AuthProvider, useAuth, MOCK_USERS } from "../contexts/AuthContext";
import { DocumentProvider, useDocuments } from "../contexts/DocumentContext";
import { FileText, AlertCircle } from "lucide-react";

function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, user, isLoading } = useAuth();
  const { seedDemoDocuments } = useDocuments();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && user) {
      navigate(user.role === "admin" ? "/admin" : "/user");
    }
  }, [user, isLoading, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Silakan masukkan username dan password");
      return;
    }

    const success = login(username, password);
    if (success) {
      const loggedInUser = MOCK_USERS.find(u => u.username === username);
      navigate(loggedInUser?.role === "admin" ? "/admin" : "/user");
    } else {
      setError("Username atau password salah");
    }
  };

  const handleDemoLogin = (role: "user" | "admin") => {
    const credentials = role === "admin"
      ? { username: "admin", password: "admin123" }
      : { username: "user", password: "user123" };

    seedDemoDocuments();
    const success = login(credentials.username, credentials.password);
    if (success) {
      navigate(role === "admin" ? "/admin" : "/user");
    } else {
      setError("Gagal login demo. Coba refresh halaman.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="size-16 bg-blue-600 rounded-full flex items-center justify-center">
              <FileText className="size-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl">Sistem Review Dokumen</CardTitle>
          <CardDescription>
            Masuk ke akun Anda untuk melanjutkan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2 mb-4">
            <Button type="button" variant="outline" onClick={() => handleDemoLogin("user")}>Masuk sebagai User Demo</Button>
            <Button type="button" variant="outline" onClick={() => handleDemoLogin("admin")}>Masuk sebagai Admin Demo</Button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Masukkan username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full">
              Masuk
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t">
            <p className="text-sm text-muted-foreground mb-3 text-center">
              Akun Demo:
            </p>
            <div className="space-y-2 text-sm">
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium">User:</p>
                <p className="text-muted-foreground">Username: user</p>
                <p className="text-muted-foreground">Password: user123</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium">Admin:</p>
                <p className="text-muted-foreground">Username: admin</p>
                <p className="text-muted-foreground">Password: admin123</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Login() {
  return (
    <AuthProvider>
      <DocumentProvider>
        <LoginForm />
      </DocumentProvider>
    </AuthProvider>
  );
}
