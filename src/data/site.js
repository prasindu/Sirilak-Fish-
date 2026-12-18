// Shop details shown on the welcome page and footer.
// Found in public business listings on 16 Dec 2026 (srilanka-places.com, ikman.lk, zoominfo.com): company name,
// address, phone, map location and the online rating. Check them with the shop before launch.
// WhatsApp and the hours could not be found: they are still PLACEHOLDERS.
export const SITE = {
  company: 'Sirilak Seafood (Pvt) Ltd',
  phone: '011 2 888 000',
  phoneIntl: '+94112888000',
  whatsapp: '077 123 4567',            // PLACEHOLDER, shown to people
  whatsappIntl: '94771234567',         // PLACEHOLDER, used in the wa.me link: country code + number, no spaces
  address: 'No. 60, Denzil Kobbekaduwa Mawatha, Koswatta, Battaramulla',
  mapQuery: 'Sirilak Sea Food Store, 60 Denzil Kobbekaduwa Mawatha, Battaramulla',
  geo: [6.90535, 79.928978],
  facebook: 'https://www.facebook.com/sirilak.lk', // real page, from semini
  messenger: 'https://m.me/sirilak.lk',
  openHours: 'Open daily, 6 AM to 8 PM', // PLACEHOLDER
  deliveryHours: 'Deliveries daily, 7 AM to 7 PM',
  slots: ['7 to 10 AM', '10 AM to 1 PM', '4 to 7 PM'],
  cutoff: 'Order by 1 PM for same-day delivery',
  placeholders: true,                  // set to false once WhatsApp and hours are real
}

// About Sirilak. Verified: both brands share one shop at Koswatta, Battaramulla, and the
// seafood store is rated about 4.2 out of 5 from 2,700+ ratings in public listings.
// The founding year and the family story are not public: add them when the shop gives them.
export const ABOUT = {
  story: [
    'Sirilak Sea Food is the fish and seafood counter of Sirilak Store in Koswatta, Battaramulla. It shares one shop with Sirilak Super, our supermarket, at No. 60 Denzil Kobbekaduwa Mawatha.',
    'More than 2,700 customers have rated our shop online. Now you can order the same fresh fish from home, cleaned and cut the way you like, and get it delivered to your door.',
  ],
  brands: [
    { name: 'Sirilak Super', text: 'Our supermarket for everyday groceries and household needs.' },
    { name: 'Sirilak Sea Food', text: 'Fresh fish and seafood, cleaned, cut and delivered.' },
  ],
  facts: [
    ['Customer rating', '4.2 / 5'],
    ['Customer ratings', '2,700+'],
    ['Fish and seafood types', '27'],
  ],
  todo: 'Add the year Sirilak started and a line about the family behind it.',
  placeholders: false,
}

// Common questions. These match how the demo site works; check them with the shop before launch.
export const FAQ = [
  ['How fresh is the fish?', 'We buy fish every morning and keep it on ice until it reaches you.'],
  ['Can you clean and cut it for me?', 'Yes. Pick cleaned, curry cut, steaks or fillet on the product page. Cleaning is free; cutting costs a little extra.'],
  ['How do I pay?', 'Pay cash on delivery, or pay online with Visa or Mastercard when you check out.'],
  ['Where do you deliver?', 'Colombo and nearby areas. You can see each area and its delivery fee on this page.'],
  ['What if I am not happy with my order?', 'Call or WhatsApp us the same day and we will make it right.'],
]

// Sample reviews for the demo. Replace with real customer reviews before going live.
// item = product id (shows its photo), days = how many days ago, likes = the tags the customer picked.
export const REVIEWS = [
  { stars: 5, text: 'The Thalapath was so fresh and perfectly cut. Will order again!', name: 'Nimali Perera', area: 'Nugegoda', item: 'thalapath', days: 2, likes: ['Fresh', 'Well cut'] },
  { stars: 5, text: 'Arrived right on time and packed with ice. The rider called before coming, which I liked.', name: 'Kasun Fernando', area: 'Dehiwala', item: 'balaya', days: 3, likes: ['On time', 'Good packing'] },
  { stars: 5, text: 'Best prawns I’ve bought online. Cleaned properly, no smell at all.', name: 'Fathima Rizvi', area: 'Colombo 6', item: 'kiri-isso', days: 4, likes: ['Fresh', 'Well cut'] },
  { stars: 4, text: 'Good Kelawalla steaks for a fair price. Delivery was 20 minutes late but they told me.', name: 'Ruwan Silva', area: 'Maharagama', item: 'kelawalla', days: 6, likes: ['Good price'] },
  { stars: 5, text: 'I ordered for a dansala, 12 kg of Balaya. They cut it into cubes exactly how we asked.', name: 'Dilini Jayasuriya', area: 'Battaramulla', item: 'balaya', days: 8, likes: ['Well cut', 'Good price'] },
  { stars: 5, text: 'Crabs were alive and big. Paid cash on delivery, very easy.', name: 'Mohamed Azeez', area: 'Wattala', item: 'mal-kakuluwo', days: 10, likes: ['Fresh'] },
  { stars: 4, text: 'Squid was very fresh. I wish there were evening slots after 7 PM.', name: 'Tharushi Wickramasinghe', area: 'Kotte', item: 'dallo', days: 12, likes: ['Fresh', 'Good packing'] },
  { stars: 5, text: 'My mother orders every week now. Simple to use and the fish is always good.', name: 'Sanjaya Bandara', area: 'Colombo 5', item: 'thora', days: 15, likes: ['On time', 'Fresh'] },
]
export const REVIEW_SUMMARY = { score: 4.2, count: '2,700+', bars: [[5, 64], [4, 20], [3, 8], [2, 3], [1, 5]] }
export const REVIEW_LIKES = ['Fresh', 'Well cut', 'On time', 'Good packing', 'Good price']
export const SAMPLE_REVIEWS = true
