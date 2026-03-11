import Link from 'next/link';

export function PublicFooter() {
  return (
    <footer className="bg-white border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold text-primary mb-4">Kinesis</h3>
            <p className="text-content-subtle text-sm">
              Plataforma de gestão de eventos moderna e intuitiva.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-content mb-3">Plataforma</h4>
            <ul className="space-y-2 text-sm text-content-subtle">
              <li><Link href="/eventos" className="hover:text-primary transition-colors">Eventos</Link></li>
              <li><Link href="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-content mb-3">Conta</h4>
            <ul className="space-y-2 text-sm text-content-subtle">
              <li><Link href="/login" className="hover:text-primary transition-colors">Iniciar Sessão</Link></li>
              <li><Link href="/registar" className="hover:text-primary transition-colors">Registar</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-content mb-3">Contacto</h4>
            <ul className="space-y-2 text-sm text-content-subtle">
              <li>info@kinesis.pt</li>
              <li>Lisboa, Portugal</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-content-subtle">
          © {new Date().getFullYear()} Kinesis. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}
