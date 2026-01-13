import { Link } from 'react-router-dom';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-footer border-t border-border py-8 mt-auto">
      <div className="container text-center">
        <Link to="/" className="inline-block mb-4">
          <h2 className="logo-text text-xl font-bold tracking-wide">
            ARHIVA <span className="logo-accent">TIMPULUI</span>
          </h2>
          <p className="text-muted-foreground text-xs mt-1">
            Știri și curiozități din trecut și prezent
          </p>
        </Link>
        
        <p className="text-muted-foreground text-sm">
          © {currentYear} Arhiva Timpului. Toate drepturile rezervate.
        </p>
      </div>
    </footer>
  );
}
