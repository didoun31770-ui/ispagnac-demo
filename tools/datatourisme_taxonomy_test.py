from datatourisme_taxonomy import classify
assert classify(["PointOfInterest","PlaceOfInterest","Accommodation","SelfCateringAccommodation"])["groups"] == ["hebergements"]
assert set(classify(["Hotel","HotelRestaurant","Accommodation","Restaurant"])["groups"]) == {"restaurants","hebergements"}
assert classify(["CulturalSite","Castle"])["groups"] == ["patrimoine"]
assert classify(["FoodEstablishment","CafeOrCoffeeShop"])["groups"] == ["cafes-bars"]
assert classify(["UnknownFutureType"]) == {"groups":["autres"],"sourceTypes":["UnknownFutureType"]}
print("5 taxonomy regression tests passed")
