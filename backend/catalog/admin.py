from django.contrib import admin

from .models import (
    Airline,
    BusRoute,
    CarModel,
    CarRental,
    Deal,
    Destination,
    FlightRoute,
    Hotel,
    HotelRoom,
    Review,
    TrainRoute,
)


@admin.register(Destination)
class DestinationAdmin(admin.ModelAdmin):
    list_display = ('city', 'country', 'code', 'region', 'featured')
    list_filter = ('featured', 'region')
    search_fields = ('city', 'country', 'code')


@admin.register(Airline)
class AirlineAdmin(admin.ModelAdmin):
    list_display = ('name', 'iata_code', 'country', 'active')
    list_filter = ('active',)
    search_fields = ('name', 'iata_code')


@admin.register(FlightRoute)
class FlightRouteAdmin(admin.ModelAdmin):
    list_display = ('flight_number', 'airline', 'origin', 'destination', 'base_price', 'cabin_class', 'active')
    list_filter = ('cabin_class', 'stops', 'active', 'airline')
    search_fields = ('flight_number', 'airline__name', 'origin__code', 'destination__code')
    autocomplete_fields = ('airline', 'origin', 'destination')


class HotelRoomInline(admin.TabularInline):
    model = HotelRoom
    extra = 0


@admin.register(Hotel)
class HotelAdmin(admin.ModelAdmin):
    list_display = ('name', 'destination', 'stars', 'rating', 'price_per_night', 'active')
    list_filter = ('stars', 'active', 'destination__region')
    search_fields = ('name', 'destination__city')
    inlines = [HotelRoomInline]


@admin.register(TrainRoute)
class TrainRouteAdmin(admin.ModelAdmin):
    list_display = ('operator', 'origin', 'destination', 'base_price', 'duration_minutes', 'active')
    list_filter = ('operator', 'active')
    search_fields = ('operator', 'origin__city', 'destination__city')


@admin.register(BusRoute)
class BusRouteAdmin(admin.ModelAdmin):
    list_display = ('operator', 'origin', 'destination', 'base_price', 'duration_minutes', 'active')
    list_filter = ('operator', 'active')
    search_fields = ('operator', 'origin__city', 'destination__city')


@admin.register(CarModel)
class CarModelAdmin(admin.ModelAdmin):
    list_display = ('make', 'model', 'category', 'seats', 'transmission', 'fuel')
    list_filter = ('category', 'transmission', 'fuel')
    search_fields = ('make', 'model')


@admin.register(CarRental)
class CarRentalAdmin(admin.ModelAdmin):
    list_display = ('company', 'car_model', 'destination', 'price_per_day', 'available', 'active')
    list_filter = ('company', 'active', 'destination__region')
    search_fields = ('company', 'car_model__make', 'car_model__model', 'destination__city')


@admin.register(Deal)
class DealAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'discount_percent', 'discounted_price', 'featured', 'active', 'valid_until')
    list_filter = ('category', 'featured', 'active')
    search_fields = ('title', 'description')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('id', 'target_type', 'target_id', 'rating', 'user', 'published', 'created_at')
    list_filter = ('target_type', 'rating', 'published')
    search_fields = ('title', 'comment', 'user__email')
