export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4"
      style={{
        background: "radial-gradient(circle at 20% 30%, rgba(124,58,237,0.18) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(6,182,212,0.12) 0%, transparent 45%), #0F172A"
      }}>
      {children}
    </div>
  );
}
