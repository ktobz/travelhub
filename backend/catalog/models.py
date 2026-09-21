"""Catalog domain models: destinations, airlines, inventory (flights, hotels,
trains, buses, cars), deals and reviews.

All models inherit :class:`TimeStampedModel` for consistent audit columns, and
declare explicit indexes / constraints so the database enforces integrity
rather than relying on application code.
"""

from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class TimeStampedModel(models.Model):
    """Abstract base adding immutable ``created_at`` and mutable ``updated_at``."""

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Destination(TimeStampedModel):
    """A city / airport served by TravelHub."""

    city = models.CharField(max_length=120, db_index=True)
    country = models.CharField(max_length=120, db_index=True)
    code = models.CharField(max_length=8, unique=True, help_text='IATA city/airport code')
    icao_code = models.CharField(max_length=8, blank=True, db_index=True, help_text='ICAO airport code')
    region = models.CharField(max_length=80, db_index=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    image = models.URLField(blank=True)
    description = models.TextField(blank=True)
    featured = models.BooleanField(default=False, db_index=True)

    class Meta:
        ordering = ['city']
        constraints = [
            models.UniqueConstraint(fields=['city', 'country'], name='uniq_destination_city_country'),
        ]
        indexes = [models.Index(fields=['country', 'city'], name='catalog_dest_country_city_idx')]

    def __str__(self):
        return f'{self.city}, {self.country}'


class Airline(TimeStampedModel):
    """An operating airline."""

    name = models.CharField(max_length=120, unique=True)
    iata_code = models.CharField(max_length=4, unique=True)
    country = models.CharField(max_length=120, blank=True)
    logo = models.URLField(blank=True)
    active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.iata_code})'


class CabinClass(models.TextChoices):
    ECONOMY = 'economy', 'Economy'
    PREMIUM = 'premium', 'Premium Economy'
    BUSINESS = 'business', 'Business'
    FIRST = 'first', 'First'


class FlightRoute(TimeStampedModel):
    """A scheduled flight offering between two destinations."""

    airline = models.ForeignKey(Airline, on_delete=models.CASCADE, related_name='routes')
    origin = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='departures')
    destination = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='arrivals')
    flight_number = models.CharField(max_length=12)
    base_price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    currency = models.CharField(max_length=3, default='USD')
    duration_minutes = models.PositiveIntegerField()
    stops = models.PositiveSmallIntegerField(default=0)
    cabin_class = models.CharField(max_length=20, choices=CabinClass.choices, default=CabinClass.ECONOMY)
    departure_time = models.TimeField()
    arrival_time = models.TimeField(null=True, blank=True)
    aircraft = models.CharField(max_length=60, blank=True)
    seats_available = models.PositiveIntegerField(default=9)
    rating = models.DecimalField(
        max_digits=3, decimal_places=1,
        validators=[MinValueValidator(0), MaxValueValidator(5)], default=4.5,
    )
    active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['base_price']
        constraints = [
            models.UniqueConstraint(fields=['airline', 'flight_number'], name='uniq_flight_airline_number'),
            models.CheckConstraint(condition=models.Q(base_price__gte=0), name='flight_base_price_gte_0'),
        ]
        indexes = [
            models.Index(fields=['origin', 'destination'], name='catalog_flight_route_idx'),
            models.Index(fields=['active', 'base_price'], name='catalog_flight_act_price_idx'),
        ]

    def __str__(self):
        return f'{self.airline.iata_code}{self.flight_number} {self.origin.code}->{self.destination.code}'


class Hotel(TimeStampedModel):
    """A bookable hotel in a destination."""

    destination = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='hotels')
    name = models.CharField(max_length=160)
    address = models.CharField(max_length=255, blank=True)
    stars = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)], default=4
    )
    rating = models.DecimalField(
        max_digits=3, decimal_places=1,
        validators=[MinValueValidator(0), MaxValueValidator(5)], default=4.5,
    )
    reviews_count = models.PositiveIntegerField(default=0)
    price_per_night = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    currency = models.CharField(max_length=3, default='USD')
    amenities = models.JSONField(default=list, blank=True)
    image = models.URLField(blank=True)
    description = models.TextField(blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['price_per_night']
        constraints = [
            models.UniqueConstraint(fields=['destination', 'name'], name='uniq_hotel_destination_name'),
            models.CheckConstraint(condition=models.Q(price_per_night__gte=0), name='hotel_price_gte_0'),
        ]
        indexes = [
            models.Index(fields=['destination', 'price_per_night'], name='catalog_hotel_dest_price_idx'),
            models.Index(fields=['stars'], name='catalog_hotel_stars_idx'),
        ]

    def __str__(self):
        return f'{self.name} ({self.destination.code})'


class HotelRoom(TimeStampedModel):
    """A room type within a hotel."""

    hotel = models.ForeignKey(Hotel, on_delete=models.CASCADE, related_name='rooms')
    name = models.CharField(max_length=120)
    capacity = models.PositiveSmallIntegerField(default=2)
    beds = models.PositiveSmallIntegerField(default=1)
    price_per_night = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    available = models.PositiveIntegerField(default=10)

    class Meta:
        ordering = ['price_per_night']
        constraints = [
            models.UniqueConstraint(fields=['hotel', 'name'], name='uniq_room_hotel_name'),
        ]

    def __str__(self):
        return f'{self.hotel.name} - {self.name}'


class TrainRoute(TimeStampedModel):
    """A scheduled rail service."""

    operator = models.CharField(max_length=120, db_index=True)
    origin = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='train_departures')
    destination = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='train_arrivals')
    service_number = models.CharField(max_length=16, blank=True)
    base_price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    currency = models.CharField(max_length=3, default='USD')
    duration_minutes = models.PositiveIntegerField()
    departure_time = models.TimeField()
    amenities = models.JSONField(default=list, blank=True)
    rating = models.DecimalField(
        max_digits=3, decimal_places=1,
        validators=[MinValueValidator(0), MaxValueValidator(5)], default=4.5,
    )
    active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['base_price']
        indexes = [models.Index(fields=['origin', 'destination'], name='catalog_train_route_idx')]

    def __str__(self):
        return f'{self.operator} {self.origin.code}->{self.destination.code}'


class BusRoute(TimeStampedModel):
    """A scheduled coach service."""

    operator = models.CharField(max_length=120, db_index=True)
    origin = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='bus_departures')
    destination = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='bus_arrivals')
    service_number = models.CharField(max_length=16, blank=True)
    base_price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    currency = models.CharField(max_length=3, default='USD')
    duration_minutes = models.PositiveIntegerField()
    departure_time = models.TimeField()
    amenities = models.JSONField(default=list, blank=True)
    rating = models.DecimalField(
        max_digits=3, decimal_places=1,
        validators=[MinValueValidator(0), MaxValueValidator(5)], default=4.5,
    )
    active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['base_price']
        indexes = [models.Index(fields=['origin', 'destination'], name='catalog_bus_route_idx')]

    def __str__(self):
        return f'{self.operator} {self.origin.code}->{self.destination.code}'


class CarCategory(models.TextChoices):
    ECONOMY = 'economy', 'Economy'
    COMPACT = 'compact', 'Compact'
    SEDAN = 'sedan', 'Sedan'
    SUV = 'suv', 'SUV'
    LUXURY = 'luxury', 'Luxury'
    CONVERTIBLE = 'convertible', 'Convertible'
    MINIVAN = 'minivan', 'Minivan'
    ELECTRIC = 'electric', 'Electric'


class CarModel(TimeStampedModel):
    """A vehicle make/model available for rental."""

    make = models.CharField(max_length=80)
    model = models.CharField(max_length=80)
    category = models.CharField(max_length=20, choices=CarCategory.choices, default=CarCategory.SEDAN)
    seats = models.PositiveSmallIntegerField(default=5)
    transmission = models.CharField(max_length=20, default='automatic')
    fuel = models.CharField(max_length=20, default='petrol')
    image = models.URLField(blank=True)

    class Meta:
        ordering = ['make', 'model']
        constraints = [
            models.UniqueConstraint(fields=['make', 'model'], name='uniq_carmodel_make_model'),
        ]

    def __str__(self):
        return f'{self.make} {self.model}'


class CarRental(TimeStampedModel):
    """A rental offer for a specific car model in a destination."""

    company = models.CharField(max_length=120, db_index=True)
    car_model = models.ForeignKey(CarModel, on_delete=models.CASCADE, related_name='rentals')
    destination = models.ForeignKey(Destination, on_delete=models.CASCADE, related_name='car_rentals')
    price_per_day = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    currency = models.CharField(max_length=3, default='USD')
    features = models.JSONField(default=list, blank=True)
    rating = models.DecimalField(
        max_digits=3, decimal_places=1,
        validators=[MinValueValidator(0), MaxValueValidator(5)], default=4.5,
    )
    reviews_count = models.PositiveIntegerField(default=0)
    available = models.PositiveIntegerField(default=5)
    active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['price_per_day']
        constraints = [
            models.UniqueConstraint(
                fields=['company', 'car_model', 'destination'], name='uniq_rental_company_car_dest'
            ),
        ]
        indexes = [
            models.Index(fields=['destination', 'price_per_day'], name='catalog_rental_dest_price_idx'),
        ]

    def __str__(self):
        return f'{self.company} {self.car_model} @ {self.destination.code}'


class DealCategory(models.TextChoices):
    FLIGHT = 'flight', 'Flights'
    HOTEL = 'hotel', 'Hotels'
    CAR = 'car', 'Car Rentals'
    PACKAGE = 'package', 'Packages'


class Deal(TimeStampedModel):
    """A promotional offer surfaced on the deals page."""

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=20, choices=DealCategory.choices, db_index=True)
    destination = models.ForeignKey(
        Destination, on_delete=models.SET_NULL, null=True, blank=True, related_name='deals'
    )
    discount_percent = models.PositiveSmallIntegerField(
        default=0, validators=[MinValueValidator(0), MaxValueValidator(100)]
    )
    original_price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    discounted_price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    currency = models.CharField(max_length=3, default='USD')
    image = models.URLField(blank=True)
    valid_until = models.DateField(null=True, blank=True)
    rating = models.DecimalField(
        max_digits=3, decimal_places=1,
        validators=[MinValueValidator(0), MaxValueValidator(5)], default=4.5,
    )
    bookings_count = models.PositiveIntegerField(default=0)
    details = models.JSONField(default=dict, blank=True)
    featured = models.BooleanField(default=False, db_index=True)
    active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['-featured', '-created_at']
        constraints = [
            models.CheckConstraint(
                condition=models.Q(discounted_price__lte=models.F('original_price')),
                name='deal_discounted_lte_original',
            ),
        ]
        indexes = [models.Index(fields=['category', 'active'], name='catalog_deal_cat_active_idx')]

    def __str__(self):
        return self.title


class Review(TimeStampedModel):
    """A user review attached to a catalog object (hotel, flight, deal, ...)."""

    class TargetType(models.TextChoices):
        HOTEL = 'hotel', 'Hotel'
        FLIGHT = 'flight', 'Flight'
        TRAIN = 'train', 'Train'
        BUS = 'bus', 'Bus'
        CAR = 'car', 'Car'
        DEAL = 'deal', 'Deal'

    user = models.ForeignKey(
        'accounts.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='reviews'
    )
    target_type = models.CharField(max_length=20, choices=TargetType.choices, db_index=True)
    target_id = models.PositiveIntegerField(db_index=True)
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    title = models.CharField(max_length=160, blank=True)
    comment = models.TextField(blank=True)
    published = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [models.Index(fields=['target_type', 'target_id'], name='catalog_review_target_idx')]

    def __str__(self):
        return f'{self.target_type}#{self.target_id} - {self.rating}/5'
