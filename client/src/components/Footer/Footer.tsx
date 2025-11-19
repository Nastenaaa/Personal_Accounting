export const Footer = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="mt-3 mb-3 text-center text-lg-start">
      <div className="text-center p-3">© {currentYear} Всі права захищено. Особиста бухгалтерія</div>
    </footer>
  );
};
