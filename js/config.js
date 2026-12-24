/* ===== CONFIG: edit prices, contacts and vehicles here ===== */
const CONFIG = {
  shopName: "Ride with Guide, New Baneshwor, Kathmandu",
  shop: { lat: 27.6915, lng: 85.3425 },   // approximate New Baneshwor. Replace with your exact shop coordinates.
  whatsapp: "9779847666088",              // country code + number, no "+"
  phone: "+977 9847666088",
  email: "",                              // add your email to enable the "Send by email" option
  instagram: "https://www.instagram.com/ride_with_guidee/",
  tiktok: "https://www.tiktok.com/@ride.with.guide",
  facebook: "",
  timezone: "Asia/Kathmandu",
  deliveryFee: null,                      // NPR. Not set yet.
  deposit: null,                          // NPR. Not set yet.
  discounts: [],                          // e.g. [{ minDays: 3, percent: 10 }]
  heroLines: [
    "Scooters from {s} a day.",
    "Motorcycles from {b} a day.",
    "Trusted by 4,000+ clients over 3 years of rides.",
    "Pick up in New Baneshwor, or we bring it to your door.",
    "Choose your dates, send your request, we confirm on WhatsApp.",
    "Valley streets, Pokhara highways, Mustang roads. Your ride is waiting."
  ],
  vehicles: [
    { id: "dio", name: "Honda Dio", cat: "scooter", price: 1400, available: null, img: "images/honda-dio.png", desc: "Easy, light city scooter for Kathmandu streets." },
    { id: "ntorq", name: "TVS Ntorq", cat: "scooter", price: 1800, available: null, img: "images/ntorq.png", desc: "Sporty, sharp-looking scooter with strong pickup." },
    { id: "aprilia", name: "Aprilia SR 150", cat: "scooter", price: 1800, available: null, img: "images/aprilia-sr150.png", desc: "Powerful 150cc scooter." },
    { id: "rayzr", name: "Yamaha Ray ZR", cat: "scooter", price: 1600, available: null, img: "images/yamaha-rayzr.png", desc: "Lively, sporty scooter with a smooth, easy ride." },
    { id: "re", name: "Royal Enfield Bullet", cat: "motorcycle", price: 3500, available: null, img: "images/bullet.png", desc: "Classic touring motorcycle for highways and hills." }
  ]
};
