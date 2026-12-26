import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-24">
      <div className="wrap max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-[#e8c39e] px-4 py-1.5 font-mono text-xs font-extrabold uppercase tracking-wider text-[#261810]">
          Error 404 · Casilla fuera del tablero
        </span>
        <h1 className="mt-5 font-display text-4xl font-black tracking-tight text-[#261810] sm:text-5xl">
          Esta jugada no está disponible
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#563d2d]">
          La página que buscas no existe o se movió de casilla. Puedes volver a la portada, practicar en nuestro tablero interactivo o elegir el ajedrez ideal con el selector.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-[#261810] px-6 py-3 text-xs font-extrabold text-[#faf3ec] hover:bg-[#3d281c]"
          >
            Volver al Inicio
          </Link>
          <Link
            href="/entrenador/"
            className="rounded-full border border-[#261810]/20 bg-white px-6 py-3 text-xs font-extrabold text-[#261810] hover:border-[#261810]"
          >
            Abrir Tablero Interactivo
          </Link>
          <Link
            href="/selector-de-tableros/"
            className="rounded-full bg-[#e8c39e] px-6 py-3 text-xs font-extrabold text-[#261810] hover:bg-[#dcaf83]"
          >
            Selector de Tableros
          </Link>
        </div>
      </div>
    </section>
  );
}
