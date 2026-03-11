
"use client";

import { useState, useEffect } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup,
  AuthError,
  GoogleAuthProvider,
  sendEmailVerification
} from "firebase/auth";
import { useAuth } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import { GoogleButton } from "./google-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

const LAST_EMAIL_KEY = "authflow_last_email";
const LAST_PASSWORD_KEY = "authflow_last_password";
const DEFAULT_EMAIL = "admin@gmail.com";
const DEFAULT_PASSWORD = "123456";

export function AuthForm() {
  const auth = useAuth();
  const { toast } = useToast();
  const googleProvider = new GoogleAuthProvider();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Carrega as últimas credenciais salvas após a hidratação do cliente
  useEffect(() => {
    const savedEmail = localStorage.getItem(LAST_EMAIL_KEY);
    const savedPassword = localStorage.getItem(LAST_PASSWORD_KEY);
    
    setEmail(savedEmail || DEFAULT_EMAIL);
    setPassword(savedPassword || DEFAULT_PASSWORD);
  }, []);

  const handleAuthError = (err: AuthError) => {
    switch (err.code) {
      case "auth/invalid-credential":
        return "E-mail ou senha incorretos. Por favor, verifique seus dados.";
      case "auth/email-already-in-use":
        return "Este e-mail já está em uso. Tente fazer login.";
      case "auth/weak-password":
        return "A senha deve ter pelo menos 6 caracteres.";
      case "auth/popup-closed-by-user":
        return "A janela de login do Google foi fechada.";
      default:
        return "Ocorreu um erro inesperado. Tente novamente mais tarde.";
    }
  };

  const handleEmailAuth = async (mode: "login" | "signup") => {
    setLoading(true);
    setError(null);
    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Envia e-mail de verificação imediatamente após o cadastro
        await sendEmailVerification(userCredential.user);
        toast({
          title: "Conta criada!",
          description: "Enviamos um link de verificação para o seu e-mail.",
        });
      }
      
      // Salva as credenciais se o login/cadastro for bem-sucedido
      localStorage.setItem(LAST_EMAIL_KEY, email);
      localStorage.setItem(LAST_PASSWORD_KEY, password);
    } catch (err) {
      setError(handleAuthError(err as AuthError));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      // Salva o e-mail do Google se o login for bem-sucedido
      if (result.user.email) {
        localStorage.setItem(LAST_EMAIL_KEY, result.user.email);
      }
    } catch (err) {
      setError(handleAuthError(err as AuthError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Tabs defaultValue="login" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6 p-1 bg-neutral-200/50">
          <TabsTrigger value="login" className="data-[state=active]:bg-white data-[state=active]:text-primary transition-all">Login</TabsTrigger>
          <TabsTrigger value="signup" className="data-[state=active]:bg-white data-[state=active]:text-primary transition-all">Cadastro</TabsTrigger>
        </TabsList>

        {["login", "signup"].map((mode) => (
          <TabsContent key={mode} value={mode}>
            <Card className="border-none shadow-xl bg-white/80 backdrop-blur-sm overflow-hidden">
              <CardHeader className="space-y-1 pb-6 text-center">
                <CardTitle className="text-2xl font-headline font-bold text-primary">
                  {mode === "login" ? "Bem-vindo de volta" : "Criar sua conta"}
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  {mode === "login" 
                    ? "Insira suas credenciais para acessar sua conta" 
                    : "Após o cadastro, verifique seu e-mail para entrar"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && (
                  <Alert variant="destructive" className="bg-destructive/5 border-destructive/20 animate-in zoom-in-95">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Erro</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <div className="space-y-2">
                  <Label htmlFor={`${mode}-email`}>E-mail</Label>
                  <Input 
                    id={`${mode}-email`} 
                    type="email" 
                    placeholder="exemplo@email.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 focus:ring-primary focus:border-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`${mode}-password`}>Senha</Label>
                  <div className="relative">
                    <Input 
                      id={`${mode}-password`} 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-11 focus:ring-primary focus:border-primary pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                      aria-label={showPassword ? "Ocultar senha" : "Ver senha"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <Button 
                  className="w-full h-11 text-base font-medium shadow-lg hover:shadow-primary/20 transition-all"
                  disabled={loading}
                  onClick={() => handleEmailAuth(mode as "login" | "signup")}
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {mode === "login" ? "Entrar" : "Criar Conta"}
                </Button>
              </CardContent>
              <div className="relative my-4 px-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-neutral-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground">Ou continue com</span>
                </div>
              </div>
              <CardFooter className="pb-8">
                <GoogleButton isLoading={loading} onClick={handleGoogleSignIn} />
              </CardFooter>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
