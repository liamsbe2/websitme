'use client';
export default function AgencyPage() {
  const agencyName = process.env.NEXT_PUBLIC_AGENCY_NAME ?? 'Notre Agence';

  return (
    <div className="max-w-4xl mx-auto space-y-20 py-4">

      {/* Hero */}
      <section className="text-center space-y-6">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium">
          🏆 Agence Web — Maroc &amp; Monde Arabe
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
          Votre Site Web Professionnel<br />
          <span className="text-blue-600">en 2 à 4 Semaines</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto">
          Des sites modernes et abordables pour les commerces locaux. Visible sur Google. Livré clé en main.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <a href="#contact" className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 text-lg transition-colors">
            Consultation Gratuite
          </a>
          <a href="#pricing" className="px-8 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 text-lg transition-colors">
            Voir les Tarifs
          </a>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
          {[
            { value: '+50', label: 'Projets livrés' },
            { value: '4.9 ★', label: 'Satisfaction client' },
            { value: '2–4 sem.', label: 'Délai de livraison' },
            { value: '24/7', label: 'Support disponible' },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-bold">{s.value}</p>
              <p className="text-blue-100 text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section id="services">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Ce Que Nous Créons</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: '🌐', title: 'Site Web Professionnel', desc: 'Sites modernes, rapides et adaptés mobile qui donnent confiance à vos clients et vous rendent visible sur Google.' },
            { icon: '📱', title: 'Application Mobile', desc: 'Apps iOS et Android sur mesure — réservations, livraison, fidélité clients, notifications push.' },
            { icon: '📍', title: 'Référencement Local', desc: 'Optimisation Google Maps et SEO pour apparaître en premier quand vos clients cherchent vos services.' },
          ].map((s) => (
            <div key={s.title} className="bg-white rounded-xl border border-gray-200 p-6 space-y-3 shadow-sm hover:shadow-md transition-shadow">
              <div className="text-4xl">{s.icon}</div>
              <h3 className="font-semibold text-gray-900 text-lg">{s.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section>
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Comment Ça Marche</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {[
            { num: '1', title: 'On Discute', desc: 'Vous nous expliquez votre activité et vos besoins. Consultation gratuite, sans engagement.' },
            { num: '2', title: 'On Construit', desc: 'Notre équipe conçoit et développe votre site en 2 à 4 semaines. Vous validez chaque étape.' },
            { num: '3', title: 'Vous Lancez', desc: 'Votre site est en ligne. On vous forme et on reste disponibles pour toute question.' },
          ].map((step) => (
            <div key={step.num} className="bg-white rounded-xl border border-gray-200 p-6 text-center space-y-3 shadow-sm relative">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto">
                {step.num}
              </div>
              <h3 className="font-bold text-gray-900 text-lg">{step.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Us */}
      <section className="bg-blue-50 rounded-2xl p-8 md:p-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Pourquoi Choisir {agencyName} ?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            ['⚡ Livraison Rapide', 'Votre site en ligne en 2–4 semaines, pas en 6 mois.'],
            ['💰 Tarifs Abordables', 'À partir de 800 DH seulement. Pas de frais cachés.'],
            ['📞 Experts Commerces Locaux', 'Nous travaillons avec des commerces comme le vôtre.'],
            ['🔧 Support Continu', 'On ne disparaît pas après la livraison. On reste présents.'],
            ['📈 SEO Inclus', 'Chaque site est optimisé pour apparaître sur Google.'],
            ['✅ Aucune Compétence Requise', 'On gère tout. Vous n\'avez qu\'à valider.'],
          ].map(([title, desc]) => (
            <div key={title} className="flex items-start gap-3">
              <div className="mt-0.5 text-xl">{title.split(' ')[0]}</div>
              <div>
                <p className="font-semibold text-gray-900">{title.replace(/^[^\s]+\s/, '')}</p>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Portfolio */}
      <section>
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Réalisations Récentes</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { type: 'Site Restaurant', desc: 'Menu en ligne, réservation de table, intégration Google Maps' },
            { type: 'App Salon de Beauté', desc: 'Prise de rendez-vous, points fidélité, notifications push' },
            { type: 'Site Immobilier', desc: 'Annonces de biens, visites virtuelles, formulaires de leads' },
          ].map((p, i) => (
            <div key={i} className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl aspect-video flex flex-col items-center justify-center p-6 text-center">
              <p className="font-semibold text-gray-900">{p.type}</p>
              <p className="text-gray-500 text-sm mt-2">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">Tarifs Clairs et Transparents</h2>
        <p className="text-center text-gray-500 mb-8 text-sm">
          Tarifs valables pour le Maroc · <span className="text-blue-600 font-medium">Contactez-nous pour les autres pays (Golfe, France, etc.)</span>
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: 'Essentiel', price: '800 DH', color: 'border-gray-200',
              features: ['Site 5 pages', 'Adapté mobile', 'Formulaire de contact', 'Google Maps', '1 mois de support'],
            },
            {
              name: 'Professionnel', price: '1 500 DH', color: 'border-blue-500', popular: true,
              features: ['Site 10 pages', 'Optimisation SEO', 'Système de réservation', 'Blog', 'Liens réseaux sociaux', '3 mois de support'],
            },
            {
              name: 'Premium', price: '2 800 DH', color: 'border-purple-400',
              features: ['Design personnalisé', 'Boutique en ligne', 'Widget WhatsApp', 'Email marketing', 'Tableau de bord analytics', '6 mois de support'],
            },
          ].map((p) => (
            <div key={p.name} className={`bg-white rounded-xl border-2 ${p.color} p-6 space-y-4 relative shadow-sm`}>
              {p.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs px-3 py-1 rounded-full font-medium">Le Plus Populaire</div>
              )}
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{p.name}</h3>
                <p className="text-3xl font-bold text-blue-600 mt-1">{p.price}</p>
              </div>
              <ul className="space-y-2">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="text-green-500">✓</span> {f}
                  </li>
                ))}
              </ul>
              <a href="#contact" className={`block text-center py-2.5 rounded-xl font-medium text-sm transition-colors ${p.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                Commencer
              </a>
            </div>
          ))}
        </div>
        <p className="text-center text-gray-400 text-xs mt-4">
          💡 Vous êtes aux Émirats, en Arabie Saoudite, en France ? Contactez-nous pour un devis adapté à votre pays.
        </p>
      </section>

      {/* Testimonials */}
      <section>
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Ce Que Disent Nos Clients</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              quote: "Grâce à leur site, nos réservations ont doublé en 2 mois. Très professionnel et rapide !",
              name: 'Youssef Benali',
              business: "Restaurant O'Zitoun",
              city: 'Casablanca',
            },
            {
              quote: "Un service impeccable. Le site est magnifique et mes clients adorent le système de rendez-vous.",
              name: 'Fatima Zahra Idrissi',
              business: 'Salon Lina Beauty',
              city: 'Rabat',
            },
            {
              quote: "Prix raisonnable, résultat excellent. Je recommande à tous les commerçants !",
              name: 'Karim Tazi',
              business: 'Auto-École Tazi',
              city: 'Marrakech',
            },
          ].map((t) => (
            <div key={t.name} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4 shadow-sm">
              <div className="text-yellow-400 text-lg">★★★★★</div>
              <p className="text-gray-700 text-sm leading-relaxed italic">&ldquo;{t.quote}&rdquo;</p>
              <div>
                <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                <p className="text-gray-400 text-xs">{t.business} · {t.city}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-white rounded-2xl border border-gray-200 p-8 md:p-12 shadow-sm">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Consultation Gratuite</h2>
        <p className="text-gray-500 mb-8">Remplissez le formulaire et nous vous répondons dans les 24h.</p>
        <form className="space-y-4 max-w-md" onSubmit={(e) => e.preventDefault()}>
          <input placeholder="Votre Nom" className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input placeholder="Nom de votre commerce" className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input type="tel" placeholder="WhatsApp / Téléphone" className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input type="email" placeholder="Email (optionnel)" className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <textarea placeholder="Parlez-nous de votre activité..." rows={3} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 text-lg transition-colors">
            Envoyer — C&apos;est Gratuit !
          </button>
        </form>
      </section>

    </div>
  );
}
