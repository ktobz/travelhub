"""Seed editorial content: real blog articles and versioned legal documents.

Usage: ``python manage.py seed_content`` (idempotent).
"""

from datetime import date, datetime, timezone as dt_timezone

from django.core.management.base import BaseCommand
from django.db import transaction

from content.models import BlogPost, LegalDocument

BLOG_POSTS = [
    {
        'slug': 'how-to-find-cheaper-flights',
        'title': 'How to Find Cheaper Flights (Without Sacrificing Comfort)',
        'category': 'Guides',
        'tags': ['flights', 'savings', 'planning'],
        'reading_minutes': 7,
        'excerpt': 'Flexible dates, hidden-city routings and fare buckets explained — practical tactics that reliably cut airfare.',
        'content': (
            "Airfare is not a fixed number; it is a set of fare buckets that an airline opens and closes "
            "based on demand. Understanding that single idea changes how you shop.\n\n"
            "## 1. Be flexible by a day or two\n"
            "Fares are priced per departure date and per cabin bucket. Shifting a trip by 24-48 hours can "
            "move you into a cheaper bucket. Use a calendar view rather than a single-date search.\n\n"
            "## 2. Book the right lead time\n"
            "Domestic fares tend to bottom out between three and seven weeks out. Long-haul premium cabins "
            "often reward earlier booking because award and upgrade space is released further ahead.\n\n"
            "## 3. Consider positioning\n"
            "A short positioning flight or train to a hub can unlock a far cheaper long-haul fare. Always "
            "leave a generous buffer between separate tickets — they are not protected connections.\n\n"
            "## 4. Watch the fare, not the seat\n"
            "Set alerts on the route rather than checking daily. Prices move in steps, and an alert tells you "
            "when the bucket actually changes.\n\n"
            "## 5. Weigh the total cost\n"
            "Baggage, seat selection and change fees can erase a headline saving. Compare the all-in price for "
            "the fare family you actually need."
        ),
    },
    {
        'slug': 'choosing-the-right-hotel-neighbourhood',
        'title': 'Choosing the Right Neighbourhood, Not Just the Right Hotel',
        'category': 'Hotels',
        'tags': ['hotels', 'cities', 'tips'],
        'reading_minutes': 6,
        'excerpt': 'The same hotel can be a delight or a mistake depending on where it sits. A framework for picking location first.',
        'content': (
            "The single biggest determinant of a good city stay is location, yet it is the last thing most "
            "travellers filter on. Pick the neighbourhood, then the property.\n\n"
            "## Start from your itinerary\n"
            "List the two or three things you will actually do. If they cluster downtown, a suburban resort "
            "means hours in transit. If you are there to rest, a quiet district beats a party street.\n\n"
            "## Check the last mile\n"
            "A hotel 'near the station' can still be a twenty-minute walk with luggage. Verify the final "
            "segment on a map, including late-night safety.\n\n"
            "## Read the noise, not the stars\n"
            "Star ratings describe facilities, not the experience. Recent reviews that mention noise, "
            "air-conditioning or lifts are more predictive than a 2020 renovation award.\n\n"
            "## Prefer a walkable core\n"
            "Walkability compounds: cafes, transit and pharmacies within ten minutes make a trip feel easy "
            "regardless of what else goes wrong."
        ),
    },
    {
        'slug': 'rail-vs-air-in-europe',
        'title': 'Rail vs Air in Europe: When the Train Actually Wins',
        'category': 'Rail',
        'tags': ['trains', 'europe', 'sustainability'],
        'reading_minutes': 8,
        'excerpt': 'Door-to-door, not airport-to-airport. How to compare rail and air honestly and pick the faster trip.',
        'content': (
            "Airline marketing quotes flight time; the traveller experiences door-to-door time. Once you "
            "include transfers, security and baggage reclaim, rail wins more often than people expect.\n\n"
            "## Count the whole journey\n"
            "Add city-centre to airport transfer, check-in, security, boarding, and arrival transfer. For "
            "many intra-European routes under 800 km, that total favours high-speed rail.\n\n"
            "## Rail's hidden advantages\n"
            "City-centre to city-centre, generous luggage, no liquid limits, and the ability to work with "
            "reliable connectivity. These matter on business trips.\n\n"
            "## When to fly\n"
            "Cross-water routes, distances beyond roughly four hours by rail, and destinations poorly served "
            "by the network. Night trains are the elegant middle ground.\n\n"
            "## Book early, but not too early\n"
            "European rail releases tickets roughly three to six months ahead with the cheapest quotas. "
            "Reserve then, but check disruption policies before locking in."
        ),
    },
    {
        'slug': 'travel-insurance-what-it-actually-covers',
        'title': 'Travel Insurance: What It Actually Covers',
        'category': 'Insurance',
        'tags': ['insurance', 'safety', 'planning'],
        'reading_minutes': 6,
        'excerpt': 'Trip cancellation, medical, baggage and delay — the four pillars, and the exclusions that surprise people.',
        'content': (
            "Travel insurance is a bundle of distinct coverages sold under one policy. Knowing which pillar "
            "you actually need prevents both overpaying and being under-covered.\n\n"
            "## The four pillars\n"
            "Trip cancellation/interruption, emergency medical and evacuation, baggage, and travel delay. "
            "Medical and evacuation are the ones that matter most financially.\n\n"
            "## Exclusions to read\n"
            "Pre-existing conditions, extreme sports, undeclared trips against government advice, and "
            "cancel-for-any-reason riders that reimburse only a percentage.\n\n"
            "## Document everything\n"
            "Claims live or die on evidence: receipts, police reports for theft, and airside delay "
            "confirmations from the carrier.\n\n"
            "## Match cover to the trip\n"
            "A weekend city break and a remote trekking holiday need very different limits. Buy for the "
            "trip you are taking, not the cheapest headline premium."
        ),
    },
    {
        'slug': 'packing-light-without-compromise',
        'title': 'Packing Light Without Compromise',
        'category': 'Tips',
        'tags': ['packing', 'tips'],
        'reading_minutes': 5,
        'excerpt': 'A carry-on-only system built around layers, a laundry rhythm and one bag that fits every airline.',
        'content': (
            "Carry-on-only travel is a system, not a sacrifice. The goal is a bag small enough to never be "
            "checked and organised enough to live out of.\n\n"
            "## Build around layers\n"
            "Three lightweight tops, two bottoms and one insulating layer cover a week. Fabrics that dry "
            "overnight let you re-wear confidently.\n\n"
            "## Adopt a laundry rhythm\n"
            "Wash every second evening and you need roughly four days of clothing for any trip length.\n\n"
            "## Choose the bag last\n"
            "Fit the bag to the cabin rules of the strictest airline you will fly, then to your back, not "
            "the other way around.\n\n"
            "## The one-in-one-out rule\n"
            "Anything you did not use on the previous trip comes out. The list shrinks trip by trip."
        ),
    },
    {
        'slug': 'booking-direct-vs-third-party',
        'title': 'Booking Direct vs Third-Party: The Real Trade-offs',
        'category': 'Guides',
        'tags': ['booking', 'tips'],
        'reading_minutes': 6,
        'excerpt': 'Price is only one variable. Control, disruption handling and loyalty are the others.',
        'content': (
            "Third-party sites can be cheaper and genuinely useful for discovery. The trade-off appears when "
            "something goes wrong.\n\n"
            "## Who owns the booking\n"
            "When a third party is the merchant of record, changes and refunds route through them. At an "
            "airport counter under time pressure, that extra hop matters.\n\n"
            "## Loyalty and status\n"
            "Direct bookings reliably earn points, status credits and upgrade eligibility. Some OTA rates do not.\n\n"
            "## Use both, deliberately\n"
            "Research on aggregators, then price-check direct. If direct is close, book direct for control. "
            "If the gap is large and the trip is simple, the third party can be the rational choice.\n\n"
            "## Always confirm\n"
            "Regardless of channel, verify the booking directly with the supplier within 24 hours."
        ),
    },
]

LEGAL_DOCUMENTS = [
    {
        'slug': 'terms',
        'title': 'Terms of Service',
        'summary': 'The agreement governing your use of TravelHub.',
        'version': '1.0',
        'body': (
            "These Terms of Service (\"Terms\") govern your access to and use of the TravelHub website, "
            "applications and services (the \"Service\"). By using the Service you agree to these Terms.\n\n"
            "## 1. Eligibility and accounts\n"
            "You must be at least 18 years old and able to enter binding contracts. You are responsible for "
            "the accuracy of the information you provide and for maintaining the confidentiality of your "
            "account credentials. Notify us immediately of any unauthorised use.\n\n"
            "## 2. Booking and third-party suppliers\n"
            "Travel products are supplied by third-party carriers, hotels and rental partners. Their terms, "
            "conditions and policies apply in addition to these Terms. We act as an intermediary and are not "
            "the provider of the travel service itself.\n\n"
            "## 3. Pricing, fare rules and payment\n"
            "Prices are displayed in the currency shown and include applicable taxes where stated. Taxes, "
            "fees and fare rules are disclosed before payment. You authorise us to charge your selected "
            "payment method for the total shown at checkout.\n\n"
            "## 4. Changes and cancellations\n"
            "Changes and cancellations are subject to the fare rules of the supplier. Where permitted, they "
            "may incur fees. Refunds are governed by our Refund & Cancellation Policy.\n\n"
            "## 5. Acceptable use\n"
            "You must not misuse the Service, including by scraping, automating requests beyond documented "
            "limits, introducing malware, or attempting to circumvent security or rate limits.\n\n"
            "## 6. Intellectual property\n"
            "All content, trademarks and software in the Service are owned by us or our licensors and are "
            "protected by applicable law. You receive a limited, non-exclusive, non-transferable licence to "
            "use the Service for its intended purpose.\n\n"
            "## 7. Disclaimer and limitation of liability\n"
            "The Service is provided on an \"as is\" and \"as available\" basis. To the maximum extent "
            "permitted by law, we disclaim implied warranties and are not liable for indirect, incidental or "
            "consequential damages. Nothing in these Terms excludes liability that cannot lawfully be excluded.\n\n"
            "## 8. Changes to these Terms\n"
            "We may update these Terms from time to time. Material changes will be notified and the effective "
            "date above updated. Continued use after changes constitutes acceptance.\n\n"
            "## 9. Contact\n"
            "Questions about these Terms: support@travelhub.com."
        ),
    },
    {
        'slug': 'privacy',
        'title': 'Privacy Policy',
        'summary': 'How we collect, use and protect your personal data.',
        'version': '1.0',
        'body': (
            "This Privacy Policy explains what personal data TravelHub collects, why, how we use it and the "
            "rights you have.\n\n"
            "## 1. Data we collect\n"
            "Account data (name, email, hashed password, avatar), booking data (travel details, passengers), "
            "payment metadata (provider and status; we do not store full card numbers), and technical data "
            "(IP address, device and usage data).\n\n"
            "## 2. How we use data\n"
            "To create and secure accounts, process and manage bookings, provide support, prevent fraud and "
            "abuse, meet legal obligations, and improve the Service. Where required, we rely on consent; "
            "otherwise on contract performance or legitimate interests.\n\n"
            "## 3. Sharing\n"
            "We share data with suppliers strictly to fulfil your booking, with payment processors to settle "
            "transactions, and with service providers under data-processing agreements. We do not sell "
            "personal data.\n\n"
            "## 4. Security\n"
            "We use encryption in transit, hashed passwords, scoped access, rate limiting and audit logging. "
            "No method of transmission or storage is completely secure; we cannot guarantee absolute security.\n\n"
            "## 5. Retention\n"
            "We retain personal data only as long as necessary for the purposes described and to meet legal, "
            "tax and accounting requirements.\n\n"
            "## 6. Your rights\n"
            "Subject to applicable law, you may request access, correction, deletion, restriction or "
            "portability of your data, and object to certain processing. To exercise these rights, contact "
            "privacy@travelhub.com.\n\n"
            "## 7. Cookies\n"
            "We use cookies and similar technologies as described in our Cookie Policy.\n\n"
            "## 8. International transfers\n"
            "Where data is transferred internationally, we apply appropriate safeguards such as standard "
            "contractual clauses.\n\n"
            "## 9. Contact\n"
            "Data protection enquiries: privacy@travelhub.com."
        ),
    },
    {
        'slug': 'cookies',
        'title': 'Cookie Policy',
        'summary': 'The cookies and similar technologies we use, and how to control them.',
        'version': '1.0',
        'body': (
            "This Cookie Policy explains how TravelHub uses cookies and similar technologies and how you can "
            "control them.\n\n"
            "## 1. What cookies are\n"
            "Small text files stored on your device that allow a site to recognise you and remember your "
            "preferences.\n\n"
            "## 2. Categories we use\n"
            "Strictly necessary (session and security), functional (language, currency and saved searches), "
            "analytics (aggregated usage to improve the Service) and, where consented, marketing.\n\n"
            "## 3. Managing cookies\n"
            "You can control or delete cookies through your browser settings. Blocking strictly necessary "
            "cookies may prevent parts of the Service from working.\n\n"
            "## 4. Third parties\n"
            "Some embedded content and analytics providers may set their own cookies, governed by their "
            "policies.\n\n"
            "## 5. Contact\n"
            "Questions: privacy@travelhub.com."
        ),
    },
    {
        'slug': 'refund',
        'title': 'Refund & Cancellation Policy',
        'summary': 'When and how refunds are issued for cancelled or changed bookings.',
        'version': '1.0',
        'body': (
            "This policy explains how cancellations, changes and refunds work. Because travel is supplied by "
            "third parties, the supplier's fare rules take precedence.\n\n"
            "## 1. Refundable vs non-refundable\n"
            "Each fare or rate is labelled refundable or non-refundable at booking. Non-refundable bookings "
            "may still be cancellable for taxes and certain fees where permitted.\n\n"
            "## 2. Cancellation windows\n"
            "Many hotels allow free cancellation up to 24-48 hours before check-in. Flights follow the "
            "airline's fare rules, which may permit a refundable portion or a credit.\n\n"
            "## 3. How to cancel\n"
            "Cancel from your account dashboard or by contacting support. Cancellation takes effect when we "
            "confirm it.\n\n"
            "## 4. Refund timing\n"
            "Approved refunds are issued to the original payment method, typically within 5-10 business days, "
            "subject to the supplier and your bank.\n\n"
            "## 5. Service fees\n"
            "Where a service fee applies it is shown before you confirm and may be non-refundable.\n\n"
            "## 6. No-shows and partial use\n"
            "No-shows and partially used bookings are generally non-refundable. Contact us promptly if you "
            "anticipate missing a departure.\n\n"
            "## 7. Contact\n"
            "Refund enquiries: support@travelhub.com."
        ),
    },
    {
        'slug': 'acceptable-use',
        'title': 'Acceptable Use Policy',
        'summary': 'Rules that keep TravelHub safe and fair for everyone.',
        'version': '1.0',
        'body': (
            "This Acceptable Use Policy sets out prohibited conduct when using TravelHub.\n\n"
            "## 1. No abuse of infrastructure\n"
            "Do not scrape, harvest, overload or automate requests beyond documented rate limits, or attempt "
            "to bypass authentication or throttling.\n\n"
            "## 2. No unlawful or fraudulent activity\n"
            "Do not use the Service to commit fraud, launder money, or violate sanctions and export controls.\n\n"
            "## 3. No security interference\n"
            "Do not probe, scan or test the vulnerability of the Service or interfere with other users.\n\n"
            "## 4. No harmful content\n"
            "Do not upload malware or content that infringes rights or is unlawful.\n\n"
            "## 5. Enforcement\n"
            "We may suspend or terminate access for violations and report unlawful activity to authorities.\n\n"
            "## 6. Contact\n"
            "Report abuse: security@travelhub.com."
        ),
    },
]


class Command(BaseCommand):
    help = 'Seed blog posts and legal documents (idempotent).'

    @transaction.atomic
    def handle(self, *args, **options):
        now = datetime.now(dt_timezone.utc)
        for post in BLOG_POSTS:
            BlogPost.objects.update_or_create(
                slug=post['slug'],
                defaults={
                    'title': post['title'],
                    'excerpt': post['excerpt'],
                    'content': post['content'],
                    'category': post['category'],
                    'tags': post['tags'],
                    'reading_minutes': post['reading_minutes'],
                    'is_published': True,
                    'published_at': now,
                },
            )
        for doc in LEGAL_DOCUMENTS:
            LegalDocument.objects.update_or_create(
                slug=doc['slug'],
                defaults={
                    'title': doc['title'],
                    'summary': doc['summary'],
                    'body': doc['body'],
                    'version': doc['version'],
                    'effective_date': date.today(),
                    'is_published': True,
                },
            )
        self.stdout.write(self.style.SUCCESS(
            f'Content seeded: {len(BLOG_POSTS)} blog posts, {len(LEGAL_DOCUMENTS)} legal documents.'
        ))
