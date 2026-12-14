import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  MapPinIcon,
  ClockIcon,
  CurrencyDollarIcon,
  HeartIcon,
  ArrowRightIcon,
  SparklesIcon,
  UsersIcon,
  AcademicCapIcon,
  RocketLaunchIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';

const OPENINGS = [
  { title: 'Senior Frontend Engineer', dept: 'Engineering', location: 'San Francisco, CA', type: 'Full-time', remote: 'Hybrid' },
  { title: 'Django Backend Engineer', dept: 'Engineering', location: 'Remote', type: 'Full-time', remote: 'Fully Remote' },
  { title: 'Product Designer', dept: 'Design', location: 'New York, NY', type: 'Full-time', remote: 'Hybrid' },
  { title: 'Travel Concierge Specialist', dept: 'Customer Experience', location: 'London, UK', type: 'Full-time', remote: 'On-site' },
  { title: 'Data Analyst', dept: 'Data', location: 'Remote', type: 'Full-time', remote: 'Fully Remote' },
  { title: 'Growth Marketing Manager', dept: 'Marketing', location: 'Austin, TX', type: 'Full-time', remote: 'Hybrid' },
  { title: 'DevOps Engineer', dept: 'Engineering', location: 'Remote', type: 'Full-time', remote: 'Fully Remote' },
  { title: 'Partnerships Manager', dept: 'Business Development', location: 'Singapore', type: 'Full-time', remote: 'On-site' },
];

const PERKS = [
  { icon: CurrencyDollarIcon, title: 'Competitive Pay', desc: 'Top-of-market salaries with equity and annual bonuses.' },
  { icon: GlobeAltIcon, title: 'Travel Perks', desc: 'Free flights and hotel stays — explore the world on us.' },
  { icon: ClockIcon, title: 'Flexible Hours', desc: "Work when you're most productive, from wherever you work best." },
  { icon: HeartIcon, title: 'Great Benefits', desc: 'Premium health, dental, vision, and mental-health coverage.' },
  { icon: AcademicCapIcon, title: 'Learning Budget', desc: '$2,500/year for courses, conferences, and certifications.' },
  { icon: RocketLaunchIcon, title: 'Growth', desc: 'Clear career paths, mentorship, and internal mobility.' },
];

const VALUES = [
  { title: 'Customer Obsession', desc: 'We start with the traveler and work backwards.' },
  { title: 'Move Fast, Ship Often', desc: 'Small teams, big ownership, rapid iteration.' },
  { title: 'Be Curious', desc: 'We question assumptions and embrace new ideas.' },
  { title: 'Win Together', desc: 'Collaboration over ego — we succeed as one team.' },
];

const CareersPage = () => {
  return (
    <>
      <Head>
        <title>Careers — TravelHub</title>
        <meta name="description" content="Join the TravelHub team and help build the future of travel. Explore open roles in engineering, design, data, and more." />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero */}
        <section className="bg-gradient-to-br from-slate-900 to-primary-900 text-white py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold uppercase tracking-widest mb-4">
              <SparklesIcon className="h-4 w-4 text-amber-300" />
              We're Hiring
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-3">Help Us Move the World</h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              Join a team of builders, designers, and travelers on a mission to make exploring the planet effortless for everyone.
            </p>
          </div>
        </section>

        {/* Perks */}
        <section className="py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Why TravelHub?</h2>
              <p className="text-gray-500">Perks and benefits that actually matter</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {PERKS.map((p) => (
                <div key={p.title} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg hover:shadow-xl transition-all">
                  <div className="bg-gradient-to-br from-primary-50 to-luxury-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                    <p.icon className="h-6 w-6 text-primary-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{p.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Open roles */}
        <section className="py-14 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Open Positions</h2>
              <p className="text-gray-500">{OPENINGS.length} roles across {new Set(OPENINGS.map((o) => o.dept)).size} teams</p>
            </div>

            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {['All', 'Engineering', 'Design', 'Data', 'Marketing', 'Customer Experience', 'Business Development'].map((dept) => (
                <button key={dept} className="px-4 py-2 rounded-full border-2 border-gray-200 text-sm font-medium text-gray-600 hover:border-primary-400 hover:text-primary-600 transition-all">
                  {dept}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {OPENINGS.map((job) => (
                <Link
                  key={job.title}
                  href="/support"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gray-50 hover:bg-white border border-gray-100 hover:border-primary-300 rounded-xl p-5 transition-all group"
                >
                  <div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">{job.title}</h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><UsersIcon className="h-4 w-4" />{job.dept}</span>
                      <span className="flex items-center gap-1"><MapPinIcon className="h-4 w-4" />{job.location}</span>
                      <span className="flex items-center gap-1"><ClockIcon className="h-4 w-4" />{job.type}</span>
                      <span className="text-emerald-600 font-medium">{job.remote}</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 shrink-0">
                    Apply <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Our Culture</h2>
              <p className="text-gray-500">The principles that guide how we work</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {VALUES.map((v) => (
                <div key={v.title} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-lg text-center hover:shadow-xl transition-all">
                  <h3 className="font-bold text-gray-900 mb-2">{v.title}</h3>
                  <p className="text-sm text-gray-500">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-14 bg-gradient-to-r from-primary-600 to-luxury-600 text-white">
          <div className="max-w-3xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-serif font-bold mb-3">Don't See Your Role?</h2>
            <p className="text-lg text-white/90 mb-7">We're always looking for exceptional people. Send us your resume and we'll keep it on file.</p>
            <button className="btn-luxury">Get in Touch</button>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default CareersPage;
