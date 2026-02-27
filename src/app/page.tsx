import { AuthForm } from "@/components/auth/auth-form";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-start bg-background p-4 sm:p-8">
      {/* Highlight Header */}
      <header className="w-full max-w-4xl py-12 text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-headline font-black tracking-tighter text-primary uppercase">
          Autenticação simulator
        </h1>
        <div className="mt-4 h-1 w-24 bg-accent mx-auto rounded-full" />
      </header>

      {/* Auth Content */}
      <section className="w-full flex-grow flex items-center justify-center -mt-12 md:-mt-24">
        <AuthForm />
      </section>

      {/* Footer / Branding */}
      <footer className="mt-auto py-8 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} AuthFlow. Design moderno e seguro.</p>
      </footer>
    </main>
  );
}
