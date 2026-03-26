export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black border-t border-gray-900 py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-center gap-3 text-center">
          <p className="text-gray-500 text-sm">
            © {currentYear} Sema Veículos. Todos os direitos reservados.
          </p>
          <p className="text-gray-600 text-sm">
            Desenvolvido por{" "}
            <a
              href="https://www.linkedin.com/in/hallyson-nobres/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-500 hover:text-green-400 transition-colors font-medium"
            >
              Nobres Serviços de Tecnologia
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}