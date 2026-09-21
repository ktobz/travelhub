LOCATIONS = [
    {'city': 'New York', 'country': 'USA', 'code': 'JFK', 'airports': ['JFK', 'LGA', 'EWR'], 'region': 'North America'},
    {'city': 'Los Angeles', 'country': 'USA', 'code': 'LAX', 'airports': ['LAX'], 'region': 'North America'},
    {'city': 'Chicago', 'country': 'USA', 'code': 'ORD', 'airports': ['ORD', 'MDW'], 'region': 'North America'},
    {'city': 'San Francisco', 'country': 'USA', 'code': 'SFO', 'airports': ['SFO'], 'region': 'North America'},
    {'city': 'Miami', 'country': 'USA', 'code': 'MIA', 'airports': ['MIA'], 'region': 'North America'},
    {'city': 'Boston', 'country': 'USA', 'code': 'BOS', 'airports': ['BOS'], 'region': 'North America'},
    {'city': 'Seattle', 'country': 'USA', 'code': 'SEA', 'airports': ['SEA'], 'region': 'North America'},
    {'city': 'Washington DC', 'country': 'USA', 'code': 'IAD', 'airports': ['IAD', 'DCA', 'BWI'], 'region': 'North America'},
    {'city': 'Las Vegas', 'country': 'USA', 'code': 'LAS', 'airports': ['LAS'], 'region': 'North America'},
    {'city': 'Orlando', 'country': 'USA', 'code': 'MCO', 'airports': ['MCO'], 'region': 'North America'},
    {'city': 'London', 'country': 'UK', 'code': 'LHR', 'airports': ['LHR', 'LGW', 'STN', 'LCY'], 'region': 'Europe'},
    {'city': 'Paris', 'country': 'France', 'code': 'CDG', 'airports': ['CDG', 'ORY'], 'region': 'Europe'},
    {'city': 'Berlin', 'country': 'Germany', 'code': 'BER', 'airports': ['BER'], 'region': 'Europe'},
    {'city': 'Amsterdam', 'country': 'Netherlands', 'code': 'AMS', 'airports': ['AMS'], 'region': 'Europe'},
    {'city': 'Barcelona', 'country': 'Spain', 'code': 'BCN', 'airports': ['BCN'], 'region': 'Europe'},
    {'city': 'Rome', 'country': 'Italy', 'code': 'FCO', 'airports': ['FCO', 'CIA'], 'region': 'Europe'},
    {'city': 'Madrid', 'country': 'Spain', 'code': 'MAD', 'airports': ['MAD'], 'region': 'Europe'},
    {'city': 'Brussels', 'country': 'Belgium', 'code': 'BRU', 'airports': ['BRU'], 'region': 'Europe'},
    {'city': 'Milan', 'country': 'Italy', 'code': 'MXP', 'airports': ['MXP', 'LIN'], 'region': 'Europe'},
    {'city': 'Munich', 'country': 'Germany', 'code': 'MUC', 'airports': ['MUC'], 'region': 'Europe'},
    {'city': 'Tokyo', 'country': 'Japan', 'code': 'NRT', 'airports': ['NRT', 'HND'], 'region': 'Asia'},
    {'city': 'Singapore', 'country': 'Singapore', 'code': 'SIN', 'airports': ['SIN'], 'region': 'Asia'},
    {'city': 'Dubai', 'country': 'UAE', 'code': 'DXB', 'airports': ['DXB'], 'region': 'Middle East'},
    {'city': 'Mumbai', 'country': 'India', 'code': 'BOM', 'airports': ['BOM'], 'region': 'Asia'},
    {'city': 'Seoul', 'country': 'South Korea', 'code': 'ICN', 'airports': ['ICN'], 'region': 'Asia'},
    {'city': 'Bangkok', 'country': 'Thailand', 'code': 'BKK', 'airports': ['BKK'], 'region': 'Asia'},
    {'city': 'Shanghai', 'country': 'China', 'code': 'PVG', 'airports': ['PVG', 'SHA'], 'region': 'Asia'},
    {'city': 'Hong Kong', 'country': 'China', 'code': 'HKG', 'airports': ['HKG'], 'region': 'Asia'},
    {'city': 'Sydney', 'country': 'Australia', 'code': 'SYD', 'airports': ['SYD'], 'region': 'Oceania'},
    {'city': 'Toronto', 'country': 'Canada', 'code': 'YYZ', 'airports': ['YYZ'], 'region': 'North America'},
    {'city': 'Doha', 'country': 'Qatar', 'code': 'DOH', 'airports': ['DOH'], 'region': 'Middle East'},
    {'city': 'Detroit', 'country': 'USA', 'code': 'DTW', 'airports': ['DTW'], 'region': 'North America'},
    {'city': 'Philadelphia', 'country': 'USA', 'code': 'PHL', 'airports': ['PHL'], 'region': 'North America'},
    {'city': 'Portland', 'country': 'USA', 'code': 'PDX', 'airports': ['PDX'], 'region': 'North America'},
    {'city': 'Kyoto', 'country': 'Japan', 'code': 'UKB', 'airports': ['UKB', 'ITM'], 'region': 'Asia'},
    {'city': 'Osaka', 'country': 'Japan', 'code': 'KIX', 'airports': ['KIX', 'ITM'], 'region': 'Asia'},
    {'city': 'Marseille', 'country': 'France', 'code': 'MRS', 'airports': ['MRS'], 'region': 'Europe'},
]


def search_locations(query):
    if not query:
        return LOCATIONS[:10]
    q = query.lower()
    return [
        l for l in LOCATIONS
        if q in l['city'].lower() or q in l['country'].lower() or q in l['code'].lower()
    ][:8]


def get_location(city):
    for l in LOCATIONS:
        if l['city'] == city:
            return l
    return None
