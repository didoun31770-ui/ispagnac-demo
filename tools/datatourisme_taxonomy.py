"""Visitor taxonomy independent from API collection families."""
GROUPS = {
    "restaurants": {"Restaurant","FoodEstablishment","FastFoodRestaurant","GourmetRestaurant","HotelRestaurant","FarmhouseInn","BrasserieOrTavern","StreetFood","SelfServiceCafeteria"},
    "cafes-bars": {"BarOrPub","CafeOrCoffeeShop","CafeOrTeahouse","BistroOrWineBar","Guinguette"},
    "patrimoine": {"CulturalActivityProvider","CulturalSite","ReligiousSite","RemarkableBuilding","CityHeritage","TechnicalHeritage","Castle","Museum","Church","Chapel","Abbey","ArcheologicalSite","DefenceSite","Bastide"},
    "nature": {"NaturalHeritage","Landform","PointOfView","Forest","Gorge","Waterfall","CaveSinkholeOrAven","ParkAndGarden"},
    "itineraires": {"Tour","WalkingTour","CyclingTour","HorseTour","RoadTour","FluvialTour","Rambling"},
    "sports": {"ViaFerrata","ClimbingWall","EquestrianCenter","LeisureSportActivityProvider","GolfCourse","AdventurePark","TennisComplex"},
    "baignade": {"SwimmingPool","Beach","NauticalCentre","Spa","BalneotherapyCentre"},
    "loisirs": {"SportsAndLeisurePlace","Cinema","MovieTheater","Theater","ThemePark","AmusementPark","Zoo","PlayArea","LeisureComplex"},
    "commerces": {"Store","LocalBusiness","CraftsmanShop","LocalProductsShop","Market"},
    "terroir": {"Producer","Farmer","Farm","Winery","Brewery","TastingProvider"},
    "evenements": {"Event","EntertainmentAndEvent"},
    "services": {"Transporter","Transport","ConvenientService","TouristInformationCenter","LocalTouristOffice","PublicLavatories","ElectricVehicleChargingPoint","MedicalPlace","EquipmentRental"},
    "hebergements": {"Accommodation","LodgingBusiness","RentalAccommodation","SelfCateringAccommodation","Hotel","Camping","BedAndBreakfast","Guesthouse","GroupLodging"}
}
def classify(types):
    if isinstance(types,str): types=[types]
    source=set(t for t in (types or []) if isinstance(t,str))
    groups=[name for name, members in GROUPS.items() if source & members]
    if "restaurants" in groups and "FoodEstablishment" in source and "cafes-bars" in groups and not source & (GROUPS["restaurants"]-{"FoodEstablishment"}):
        groups.remove("restaurants")
    if "commerces" in groups and "LocalBusiness" in source and not source & (GROUPS["commerces"]-{"LocalBusiness"}) and len(groups)>1:
        groups.remove("commerces")
    return {"groups":groups or ["autres"],"sourceTypes":sorted(source)}
