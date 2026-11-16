import { Link } from 'react-router-dom';
import { btnPrimary, card, container } from '../lib/ui';

function InfoPage({ eyebrow = 'Fronda', title, intro, children }) {
  return (
    <div className={`${container} py-12 sm:py-16`}>
      <header className="mx-auto mb-10 max-w-3xl text-center">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-emerald-700">{eyebrow}</p>
        <h1 className="text-3xl font-bold text-stone-900 sm:text-4xl">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-stone-600">{intro}</p>
      </header>
      <div className="mx-auto max-w-3xl space-y-6">{children}</div>
    </div>
  );
}

function InfoSection({ title, children }) {
  return (
    <section className={`${card} p-6 sm:p-8`}>
      <h2 className="text-xl font-bold text-stone-900">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-stone-600">{children}</div>
    </section>
  );
}

export function About() {
  return (
    <InfoPage
      eyebrow="Nuestra historia"
      title="Sobre Fronda"
      intro="Fronda es un proyecto de portfolio sobre una tienda de plantas: puedes explorar el catálogo y probar la web, pero los pedidos no son reales."
    >
      <InfoSection title="Plantas para la vida real">
        <p>
          Reúne plantas de interior y exterior, semillas, macetas y herramientas para cuidar tus espacios.
        </p>
        <p>
          Puedes filtrar por luz, riego, dificultad y convivencia con mascotas para encontrar la planta adecuada.
        </p>
      </InfoSection>
      <Link to="/tienda" className={btnPrimary}>Descubrir la tienda</Link>
    </InfoPage>
  );
}

export function Contact() {
  return (
    <InfoPage
      eyebrow="Estamos aquí"
      title="Contacto"
      intro="¿Tienes dudas sobre una planta o quieres contarnos qué te gustaría ver en Fronda?"
    >
      <InfoSection title="Datos de contacto de ejemplo">
        <p>
          Email: <span className="font-semibold text-stone-800">hola@fronda.example</span>
        </p>
        <p className="text-sm text-stone-500">
          Esta dirección y los datos de contacto de Fronda son ficticios y no reciben mensajes. La tienda es una demo.
        </p>
      </InfoSection>
      <InfoSection title="Ubicación ilustrativa">
        <p>
          El mapa está centrado en Barcelona solo como referencia visual; no señala la ubicación de una tienda Fronda.
        </p>
        <div className="aspect-video overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
          <iframe
            title="Mapa de Barcelona, ubicación ilustrativa"
            src="https://maps.google.com/maps?hl=es&q=Barcelona%2C%20Spain&z=12&output=embed"
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
        <a
          href="https://www.google.com/maps/search/?api=1&query=viveros%20en%20Barcelona"
          target="_blank"
          rel="noreferrer"
          className="inline-flex text-sm font-semibold text-emerald-700 hover:underline"
        >
          Abrir la búsqueda en Google Maps
        </a>
      </InfoSection>
      <InfoSection title="¿Necesitas ayuda con un pedido?">
        <p>
          Los pedidos de esta web son simulados. No se procesan pagos ni se preparan envíos reales.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

export function Hours() {
  return (
    <InfoPage
      eyebrow="Cuándo encontrarnos"
      title="Horario"
      intro="Este es el horario de atención de ejemplo que tendría nuestra tienda."
    >
      <InfoSection title="Horario de atención simulado">
        <dl className="divide-y divide-stone-100">
          {[
            ['Lunes a viernes', '9:00–18:00'],
            ['Sábado', '10:00–14:00'],
            ['Domingo y festivos', 'Cerrado'],
          ].map(([day, hours]) => (
            <div key={day} className="flex justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <dt className="font-medium text-stone-800">{day}</dt>
              <dd>{hours}</dd>
            </div>
          ))}
        </dl>
        <p className="pt-2 text-sm text-stone-500">
          Horario ficticio de la demo; no corresponde a un establecimiento abierto al público.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

export function FAQ() {
  const questions = [
    ['¿La tienda acepta pedidos reales?', 'No. Fronda es una demo de portfolio: los pedidos son solo de prueba y no se cobra nada.'],
    ['¿Cómo encuentro una planta adecuada?', 'En la tienda puedes filtrar por luz, riego, dificultad, ubicación y si es segura para mascotas.'],
    ['¿Puedo crear una cuenta?', 'Sí. El registro y el inicio de sesión forman parte de la demostración.'],
    ['¿Puedo modificar el catálogo?', 'La cuenta de administración de la demo permite gestionar productos, variantes, imágenes y stock.'],
  ];

  return (
    <InfoPage
      eyebrow="Ayuda"
      title="Preguntas frecuentes"
      intro="Respuestas rápidas para sacar el máximo partido a la demostración de Fronda."
    >
      <div className={`${card} divide-y divide-stone-200 px-6`}>
        {questions.map(([question, answer]) => (
          <details key={question} className="py-5">
            <summary className="cursor-pointer font-semibold text-stone-900">{question}</summary>
            <p className="mt-3 leading-relaxed text-stone-600">{answer}</p>
          </details>
        ))}
      </div>
    </InfoPage>
  );
}

export function Shipping() {
  return (
    <InfoPage
      eyebrow="Información de compra"
      title="Envíos"
      intro="La información de esta página explica cómo funcionaría la tienda; no se tramitan compras reales."
    >
      <InfoSection title="Envíos">
        <p>
          En esta demostración se muestra una tarifa fija de envío de 3,99 € por pedido, independientemente de los
          productos o de la cantidad. No se preparan ni se envían productos reales.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
