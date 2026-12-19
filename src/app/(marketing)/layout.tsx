export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 dark:bg-[#06070A] dark:text-slate-100 transition-colors duration-300">
      {children}
    </div>
  );
}
