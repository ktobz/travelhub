const { locations, getLocation } = require('../data/locations.js');

function seed(hash) {
  let x = Math.sin(hash) * 10000;
  return x - Math.floor(x);
}

const airlines = ['Emirates','British Airways','Singapore Airlines','Qatar Airways','Delta','United','American','Lufthansa','Air France','ANA','Cathay Pacific'];
const airports = ['JFK','LAX','ORD','SFO','MIA','LHR','CDG','NRT','DXB','SIN','SYD','BCN','AMS','MUC','ICN'];

function generateFlights(params) {
  const { from, to, date } = params;
  if (!from || !to) return [];
  const results = [];
  const count = 4;
  for (let i = 0; i < count; i++) {
    const basePrice = 150 + Math.floor(seed(from.length + to.length + i + 1) * 600);
    const airline = airlines[Math.floor(seed(i * 7 + from.length) * airlines.length)];
    const depH = 6 + Math.floor(seed(i * 13) * 16);
    const durH = 2 + Math.floor(seed(i * 17) * 13);
    const durM = Math.floor(seed(i * 19) * 60);
    const price = Math.round(basePrice / 10) * 10;
    const stops = i % 2 === 0 ? 'Non-stop' : (i === 1 ? '1 Stop' : '2 Stops');
    results.push({
      id: `FL-${i + 1}`,
      airline,
      from: `${from} (${getLocation(from)?.code || from})`,
      to: `${to} (${getLocation(to)?.code || to})`,
      fromCode: getLocation(from)?.code || from,
      toCode: getLocation(to)?.code || to,
      departure: `${String(depH).padStart(2,'0')}:${String(Math.floor(seed(i*23)*60)).padStart(2,'0')}`,
      arrival: `${String((depH + durH) % 24).padStart(2,'0')}:${String((durM + Math.floor(seed(i*29)*60)) % 60).padStart(2,'0')}`,
      duration: `${durH}h ${durM}m`,
      price: `$${price}`,
      priceValue: price,
      originalPrice: `$${Math.round(price * 1.35 / 10) * 10}`,
      stops,
      class: 'economy',
      rating: (3.5 + seed(i * 31) * 1.5).toFixed(1),
      date: date || new Date().toISOString().split('T')[0],
    });
  }
  return results;
}

const hotelNames = ['The Grand Palace','Ocean View Resort','Skyline Tower Hotel','Royal Garden Inn','The Westbury','Park Avenue Suites','Harbor Heights','Crystal Bay Hotel','The Metropolitan','Sunset Beach Resort'];
const hotelAmenities = [['WiFi','Pool','Spa'],['WiFi','Gym','Restaurant'],['WiFi','Beach Access','Spa','Restaurant'],['WiFi','Pool','Gym','Bar'],['WiFi','Spa','Fine Dining','Concierge']];

function generateHotels(params) {
  const { city, destination } = params;
  const dest = city || destination;
  if (!dest) return [];
  const results = [];
  const count = 4;
  for (let i = 0; i < count; i++) {
    const basePrice = 80 + Math.floor(seed(dest.length + i + 1) * 400);
    const nameIdx = (dest.length * 3 + i) % hotelNames.length;
    const name = hotelNames[nameIdx] + (i > 0 ? ` ${dest}` : '');
    const amenities = hotelAmenities[(i + dest.length) % hotelAmenities.length];
    const price = Math.round(basePrice / 10) * 10;
    results.push({
      id: `HT-${i + 1}`,
      name,
      location: `${dest}, ${getLocation(dest)?.country || ''}`,
      price: `$${price}`,
      priceValue: price,
      originalPrice: `$${Math.round(price * 1.3 / 10) * 10}`,
      rating: (3.5 + seed(i * 41) * 1.5).toFixed(1),
      reviews: Math.floor(500 + seed(i * 43) * 4000),
      amenities,
      image: `https://images.unsplash.com/photo-${['1566073771259','1551882547','1582719478','1571896349842'][i % 4]}-6a8506099945?w=400`,
      description: `Premium accommodation in the heart of ${dest}`,
    });
  }
  return results;
}

const trainOperators = ['Eurostar','Shinkansen','TGV','ICE','Thalys','Amtrak','Renfe','Trenitalia'];

function generateTrains(params) {
  const { from, to, date } = params;
  if (!from || !to) return [];
  const results = [];
  const count = 3;
  for (let i = 0; i < count; i++) {
    const basePrice = 25 + Math.floor(seed(from.length + to.length + i + 50) * 120);
    const op = trainOperators[Math.floor(seed(i * 53) * trainOperators.length)];
    const durH = 1 + Math.floor(seed(i * 59) * 5);
    const durM = Math.floor(seed(i * 61) * 60);
    const price = Math.round(basePrice / 5) * 5;
    results.push({
      id: `TR-${i + 1}`,
      name: op,
      from: `${from} Station`,
      to: `${to} Station`,
      price: `$${price}`,
      priceValue: price,
      originalPrice: `$${Math.round(price * 1.3 / 5) * 5}`,
      departure: `${String(6 + i * 4).padStart(2,'0')}:00`,
      arrival: `${String((6 + i * 4 + durH) % 24).padStart(2,'0')}:${String(durM).padStart(2,'0')}`,
      duration: `${durH}h ${durM}m`,
      rating: (3.8 + seed(i * 67) * 1.2).toFixed(1),
      amenities: ['WiFi', 'Power Outlets', 'Dining Car'],
      date: date || new Date().toISOString().split('T')[0],
    });
  }
  return results;
}

const busOperators = ['Greyhound','FlixBus','Megabus','RedCoach','BoltBus'];

function generateBuses(params) {
  const { from, to, date } = params;
  if (!from || !to) return [];
  const results = [];
  const count = 3;
  for (let i = 0; i < count; i++) {
    const basePrice = 15 + Math.floor(seed(from.length + to.length + i + 80) * 50);
    const op = busOperators[Math.floor(seed(i * 83) * busOperators.length)];
    const durH = 2 + Math.floor(seed(i * 89) * 6);
    const durM = Math.floor(seed(i * 97) * 60);
    const price = Math.round(basePrice / 5) * 5;
    results.push({
      id: `BS-${i + 1}`,
      name: op,
      from: `${from} Bus Terminal`,
      to: `${to} Bus Terminal`,
      price: `$${price}`,
      priceValue: price,
      originalPrice: `$${Math.round(price * 1.35 / 5) * 5}`,
      departure: `${String(7 + i * 5).padStart(2,'0')}:00`,
      arrival: `${String((7 + i * 5 + durH) % 24).padStart(2,'0')}:${String(durM).padStart(2,'0')}`,
      duration: `${durH}h ${durM}m`,
      rating: (3.5 + seed(i * 101) * 1.5).toFixed(1),
      amenities: ['WiFi', 'Power Outlets', 'Restroom'],
      date: date || new Date().toISOString().split('T')[0],
    });
  }
  return results;
}

const carCompanies = ['Hertz','Avis','Enterprise','Sixt','Budget','Europcar'];
const carTypes = ['Economy','Sedan','SUV','Luxury','Convertible','Minivan'];

function generateCars(params) {
  const { city, destination } = params;
  const dest = city || destination;
  if (!dest) return [];
  const results = [];
  const count = 4;
  for (let i = 0; i < count; i++) {
    const basePrice = 30 + Math.floor(seed(dest.length + i + 100) * 120);
    const company = carCompanies[Math.floor(seed(i * 107) * carCompanies.length)];
    const carType = carTypes[Math.floor(seed(i * 109) * carTypes.length)];
    const price = Math.round(basePrice / 5) * 5;
    results.push({
      id: `CR-${i + 1}`,
      company,
      carType,
      location: `${dest}, ${getLocation(dest)?.country || ''}`,
      price: `$${price}/day`,
      priceValue: price,
      features: ['Unlimited Mileage', 'GPS', 'Insurance'],
      rating: (3.8 + seed(i * 113) * 1.2).toFixed(1),
    });
  }
  return results;
}

function getDestinations() {
  return locations.filter(l => ['Paris','Tokyo','Dubai','London','New York','Singapore'].includes(l.city)).map(l => ({
    city: l.city,
    country: l.country,
    code: l.code,
    price: `$${300 + Math.floor(seed(l.city.length + 200) * 400)}`,
    image: `https://images.unsplash.com/photo-${['1502602898657','1493976040374','1512453979798','1513635269979','1496442226666','1514242406983'][locations.indexOf(l) % 6]}-3e91760cbb34?w=400`,
  }));
}

module.exports = { generateFlights, generateHotels, generateTrains, generateBuses, generateCars, getDestinations };
