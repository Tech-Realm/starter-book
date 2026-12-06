/*
 * content.js: the ONE file that describes your book.
 * Everything on every page (title, author, dates, prices, links, chapters, events, reviews, FAQ)
 * comes from here. After editing, run `npm run build` (or just `./dev.sh`, which builds first).
 *
 * Every name, title, imprint, place and retailer below is invented placeholder text.
 */
(function (root) {
  var BOOK = {
    // ---- site ---------------------------------------------------------------
    site: {
      // Public address of the finished site. Used for Open Graph and JSON-LD. Keep the trailing slash.
      url: 'https://example.com/the-salt-ledger/',
      lang: 'en',
      themeColor: '#0b2527'
    },

    // ---- the book -----------------------------------------------------------
    title: 'The Salt Ledger',
    // How the title breaks on the cover and in the hero (one string per line).
    titleLines: ['The Salt', 'Ledger'],
    subtitle: 'A novel',
    hook: 'Forty-one ledgers record every tide for forty-one years. The last one is dated tomorrow.',
    genre: 'Literary mystery',
    language: 'English',

    // Launch moment. Before it: countdown + "Pre-order". After it: "Out now" + "Buy", automatically.
    launch: {
      date: '2027-04-14T09:00:00Z',
      label: '14 April 2027'
    },

    // ---- author -------------------------------------------------------------
    author: {
      name: 'Mara Eskelund',
      initials: 'ME',
      tagline: 'Writes about tides, clerks and the small honest work of paying attention.',
      // Exactly the lengths the press kit promises (about 50 and about 100 words).
      bio50:
        'Mara Eskelund writes novels about people who keep careful records of an unreliable world. She grew up on a ferry route, trained as a hydrographic surveyor, and now writes in a rented room above a chandlery. The Salt Ledger is her first novel.',
      bio100:
        'Mara Eskelund writes novels about people who keep careful records of an unreliable world. She grew up on a ferry route, trained as a hydrographic surveyor, and spent nine years charting estuaries before she began to write fiction. Her stories have appeared in small magazines and, once, on the side of a tide gauge. She lives on the coast with a retired lighthouse keeper\'s barometer that she insists is still correct. The Salt Ledger is her first novel. She is at work on a second, about a map that is slightly too kind to the places it shows.',
      long: [
        'Mara Eskelund grew up on a ferry route where the timetable was a suggestion and the tide table was law. She trained as a hydrographic surveyor and spent nine years charting estuaries, an education in the difference between what a coast is and what the chart says it is.',
        'She began writing fiction on the night shifts, in the margins of field books. Her stories have appeared in small magazines and, once, on the side of a tide gauge.',
        'She lives on the coast with a retired lighthouse keeper\'s barometer that she insists is still correct. The Salt Ledger is her first novel.'
      ],
      links: [
        // { label: 'Website', url: 'https://example.com/mara' }
      ]
    },

    publisher: {
      name: 'Lowtide Press',
      note: 'Lowtide Press is a fictional imprint used in this template.'
    },

    // ---- text ---------------------------------------------------------------
    blurb: [
      'Ines Marrow has spent eleven years checking the tide tables for a harbour that never asks her to. When a letter calls her to the island of Skerrin, she inherits a narrow house, a locked back room and forty-one grey ledgers in her late aunt\'s hand.',
      'Every page agrees with the sea. Every high water, every low, every wind that held the flood back twenty minutes. Then she opens the last ledger and finds tomorrow written down, in ink, with the care of a woman who never rounded a figure in her life.',
      'The Salt Ledger is a quiet, exact and increasingly uncanny novel about attention, inheritance and what we owe the things we measure.'
    ],
    press: {
      short: 'A tide clerk inherits forty-one ledgers recording every tide on a remote island, and the last one is dated tomorrow.',
      medium:
        'The Salt Ledger is a literary mystery about Ines Marrow, a tide clerk who inherits her aunt\'s house on the island of Skerrin and with it forty-one ledgers recording every tide for forty-one years. Every entry is accurate. The last ledger, however, records tides that have not happened yet, and ends with a line no clerk wants to read.',
      long:
        'Ines Marrow has spent eleven years checking the tide tables for a harbour that never asks her to. When a letter calls her to the island of Skerrin, she inherits a narrow house, a locked back room and forty-one grey ledgers in her late aunt\'s hand. Every page agrees with the sea. Then she opens the last ledger and finds tomorrow written down, in ink, with the care of a woman who never rounded a figure in her life.\n\nThe Salt Ledger is a quiet, exact and increasingly uncanny first novel about attention, inheritance and what we owe the things we measure. It will appeal to readers of slow-burn literary mysteries and of fiction in which landscape does as much work as plot.',
      contactName: 'Press and events enquiries',
      contactEmail: 'press@example.com'
    },

    // ---- what is inside -----------------------------------------------------
    chapters: [
      { title: 'The Low Water Clerk', line: 'A letter arrives in March.' },
      { title: 'Cutter\'s Row', line: 'A house the colour of old tea.' },
      { title: 'Forty-one Years', line: 'The ledgers, read in order.' },
      { title: 'The Ferry Timetable', line: 'Skerrin keeps its own hours.' },
      { title: 'A Correction in the Margin', line: 'Someone else has used the pen.' },
      { title: 'Spring Tides', line: 'The quay stones go bare.' },
      { title: 'What the Girl on Thursdays Knew', line: 'Neighbours, and what they leave unsaid.' },
      { title: 'The Good Ruler', line: 'A measurement that will not close.' },
      { title: 'Neap', line: 'The week the water stands still.' },
      { title: 'Ahead', line: 'The last ledger, read again.' },
      { title: 'Low Water, 03:07', line: 'A Thursday in autumn.' },
      { title: 'Slack', line: 'What comes after the turn.' }
    ],

    // Chapter reader. src is an HTML fragment (h2, p, em, hr). Swap the file to swap the chapter.
    sample: {
      src: 'content/chapter-1.html',
      label: 'Chapter one',
      teaserWords: 70
    },

    // ---- facts --------------------------------------------------------------
    facts: [
      { k: 'Publisher', v: 'Lowtide Press (fictional)' },
      { k: 'Publication date', v: '14 April 2027' },
      { k: 'Pages', v: '336' },
      { k: 'Trim size', v: '5.5 x 8.5 in (hardcover)' },
      { k: 'Formats', v: 'Hardcover, paperback, ebook' },
      { k: 'Genre', v: 'Literary mystery' },
      { k: 'ISBN (hardcover)', v: '000-0-0000-0000-0', placeholder: true },
      { k: 'ISBN (paperback)', v: '000-0-0000-0001-7', placeholder: true }
    ],

    // ---- buying -------------------------------------------------------------
    currency: 'USD',
    locale: 'en-US',
    formats: [
      { id: 'hardcover', label: 'Hardcover', note: '336 pages, cloth-effect jacket', price: 24.0, shipping: 4.5 },
      { id: 'paperback', label: 'Paperback', note: '336 pages, flapped cover', price: 17.0, shipping: 3.5 },
      { id: 'ebook', label: 'Ebook', note: 'EPUB and PDF, no DRM', price: 9.99, shipping: 0 }
    ],

    /*
     * SEAM: real payment or retailer links. One constant per format.
     * Paste a retailer page or a payment link (Stripe Payment Link, Gumroad, Shopify, a bookshop page).
     * When a format has a link, every buy button for that format goes straight there and the mock
     * checkout is skipped. Leave '' to keep the test checkout.
     */
    paymentLinks: {
      hardcover: '',
      paperback: '',
      ebook: ''
    },

    // Placeholder shops. Add a url to turn a name into a real link; empty urls render as "link coming".
    retailers: [
      { name: 'Your bookstore', url: '' },
      { name: 'Indie shop', url: '' },
      { name: 'Audio platform', url: '' },
      { name: 'Library supplier', url: '' }
    ],

    // ---- reviews ------------------------------------------------------------
    /*
     * Reviews stay an empty state until you have real ones. To show them:
     *   1. set real: true  (the page and the tests refuse reviews while real is false)
     *   2. add items, quoting only reviews you are allowed to quote:
     *      { quote: 'Exact words.', source: 'Reviewer name', outlet: 'Publication', url: 'https://...' }
     */
    reviews: {
      real: false,
      items: []
    },

    // ---- events -------------------------------------------------------------
    // Replace the samples with real dates, or delete them all to show the empty state.
    events: [
      { date: '2027-04-14', title: 'Launch evening', place: 'Your bookstore, Anytown', sample: true },
      { date: '2027-04-22', title: 'In conversation about tides and fiction', place: 'Indie shop, Harbourtown', sample: true },
      { date: '2027-05-06', title: 'Reading and signing', place: 'Library hall, Skerrin', sample: true }
    ],

    // ---- newsletter ---------------------------------------------------------
    newsletter: {
      heading: 'News when the book is out',
      text: 'One short note at launch and one when the paperback lands. Nothing else.',
      /*
       * SEAM: put your form service URL here (https://...). While it is empty the sign-up runs as a demo:
       * it validates and shows the payload it would send. If you set a URL, also add its origin to
       * connect-src in the CSP meta of every page and in _headers (npm run build does this for you).
       */
      endpoint: ''
    },

    // ---- FAQ ----------------------------------------------------------------
    faq: [
      { q: 'When does the book come out?', a: 'On 14 April 2027. Pre-orders ship in the week before.' },
      { q: 'Is there a signed edition?', a: 'Hardcover pre-orders from the publisher can be signed. Add a note at checkout.' },
      { q: 'Can I read some before I buy?', a: 'Yes. The whole first chapter is free to read on this site, in a reader you can adjust.' },
      { q: 'Will there be an audiobook?', a: 'An audiobook is planned for the autumn. The newsletter will say when.' },
      { q: 'I run a bookclub or a shop. Who do I contact?', a: 'Write to the press contact on the press page. Discussion questions are sent on request.' }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = BOOK;
  root.BOOK = BOOK;
})(typeof window !== 'undefined' ? window : globalThis);
