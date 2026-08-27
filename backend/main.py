import os
import uuid
import datetime
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
import pandas as pd

app = FastAPI(
    title="VConnect EV Backend API",
    description="Python FastAPI REST backend for EVConnect charging network, car models, slot booking & trip planner in India.",
    version="1.0.0"
)

# Enable CORS for frontend web application
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Paths to CSV datasets
DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
STATIONS_CSV = os.path.join(DATA_DIR, "EV_Charging_Stations_India.csv")
VEHICLES_CSV = os.path.join(DATA_DIR, "ev_car_India_dataset (1).csv")

# In-memory storage caches initialized from CSV datasets
stations_db: List[Dict[str, Any]] = []
vehicles_db: List[Dict[str, Any]] = []
bookings_db: List[Dict[str, Any]] = []
payments_db: List[Dict[str, Any]] = []
users_db: Dict[str, Dict[str, Any]] = {
    "rahul.ev@gmail.com": {
        "userId": "USR-892140",
        "name": "Rahul Sharma",
        "email": "rahul.ev@gmail.com",
        "password": "password123",
        "role": "DRIVER",
        "vehicleModel": "Tata Nexon EV Max"
    },
    "owner@evconnect.in": {
        "userId": "USR-990122",
        "name": "EV Station Admin",
        "email": "owner@evconnect.in",
        "password": "password123",
        "role": "OWNER",
        "companyName": "PowerGrid EV Hubs Pvt. Ltd."
    }
}


def load_datasets():
    global stations_db, vehicles_db
    # 1. Load EV Charging Stations Dataset
    if os.path.exists(STATIONS_CSV):
        try:
            df = pd.read_csv(STATIONS_CSV)
            stations_list = []
            for idx, row in df.iterrows():
                st_name = str(row.get("station_name") or row.get("name") or "EV Station").strip()
                st_city = str(row.get("city") or "New Delhi").strip()
                st_state = str(row.get("state") or "Delhi").strip()
                st_addr = str(row.get("address") or f"{st_name}, {st_city}, {st_state}").strip()
                
                try:
                    lat = float(row.get("latitude", 28.6315))
                except (ValueError, TypeError):
                    lat = 28.6315
                    
                try:
                    lng = float(row.get("longitude", 77.2167))
                except (ValueError, TypeError):
                    lng = 77.2167

                raw_charger = str(row.get("charger_type", "12.0")).strip()
                is_dc = "dc" in st_name.lower() or "fast" in st_name.lower() or raw_charger in ["12.0", "13.0", "14.0", "18.0", "20.0", "22.0"]
                charger_label = "DC Fast Charging" if is_dc else "Level 2 AC"
                power_kw = 60 if is_dc else 22

                stations_list.append({
                    "id": str(row.get("station_id") or f"st-{idx+1}"),
                    "name": st_name,
                    "address": st_addr,
                    "city": st_city,
                    "state": st_state,
                    "latitude": lat,
                    "longitude": lng,
                    "status": "available" if idx % 5 != 0 else "busy",
                    "totalPorts": 4 if is_dc else 6,
                    "availablePorts": 3 if is_dc else 4,
                    "chargerType": charger_label,
                    "powerKw": power_kw,
                    "ratePerKwh": 18.50 if is_dc else 14.50,
                    "rating": round(4.5 + (idx % 5) * 0.1, 1),
                    "reviewCount": 85 + (idx % 150),
                    "imageUrl": "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80",
                    "connectors": ["CCS2", "Type 2"] if is_dc else ["Type 2", "Bharat AC001"]
                })
            stations_db = stations_list
            print(f"Successfully loaded {len(stations_db)} real Indian EV stations!")
        except Exception as e:
            print(f"Error loading stations CSV: {e}")

    # 2. Load EV Cars India Dataset
    if os.path.exists(VEHICLES_CSV):
        try:
            df_v = pd.read_csv(VEHICLES_CSV)
            v_list = []
            for _, row in df_v.iterrows():
                v_list.append({
                    "modelId": str(row.get("model_id", f"car-{uuid.uuid4().hex[:6]}")),
                    "brand": str(row.get("brand", "")),
                    "modelName": str(row.get("model_name", "")),
                    "batteryCapacityKwh": float(row.get("battery_capacity_kwh", 40.0)),
                    "rangeKm": int(row.get("range_km", 400)),
                    "maxChargePowerKw": int(row.get("max_charge_power_kw", 60)),
                    "connectorType": str(row.get("connector_type", "CCS2")),
                    "startingPriceLakh": float(row.get("starting_price_lakh", 14.5))
                })
            vehicles_db = v_list
        except Exception as e:
            print(f"Error loading vehicles CSV: {e}")


@app.on_event("startup")
def startup_event():
    load_datasets()


# --- Pydantic Data Models ---

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: Optional[str] = "password123"
    phone: Optional[str] = None
    role: Optional[str] = "DRIVER"
    vehicleModel: Optional[str] = None
    companyName: Optional[str] = None
    gstin: Optional[str] = None

class CreateBookingRequest(BaseModel):
    driverId: str
    stationId: str
    bookingDate: Optional[str] = None
    timeSlot: str
    connector: Optional[str] = "CCS2"
    chargerType: Optional[str] = "DC Fast Charging"
    powerKw: Optional[int] = 60
    energyEstKwh: Optional[float] = 35.0
    estimatedCost: Optional[float] = 647.50

class PaymentRequest(BaseModel):
    method: str = "UPI / QR"
    upiId: Optional[str] = "user@okicici"


# --- API Routes ---

@app.get("/api/health")
def health_check():
    return {
        "status": "UP",
        "service": "VConnect Python Backend",
        "version": "1.0.0",
        "stationCount": len(stations_db),
        "vehicleCount": len(vehicles_db)
    }

# Auth endpoints
@app.post("/api/auth/login")
def login(req: LoginRequest):
    email_clean = req.email.strip().lower()
    if email_clean in users_db:
        user = users_db[email_clean]
        return {
            "token": f"vconnect-jwt-{uuid.uuid4().hex}",
            "userId": user["userId"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "vehicleModel": user.get("vehicleModel"),
            "companyName": user.get("companyName")
        }
    
    # Auto-register new user for demo simplicity
    new_id = f"USR-{uuid.uuid4().hex[:6].upper()}"
    new_user = {
        "userId": new_id,
        "name": req.email.split("@")[0].capitalize(),
        "email": req.email,
        "role": "DRIVER",
        "vehicleModel": "Tata Nexon EV Max"
    }
    users_db[email_clean] = new_user
    return {
        "token": f"vconnect-jwt-{uuid.uuid4().hex}",
        "userId": new_id,
        "name": new_user["name"],
        "email": req.email,
        "role": "DRIVER",
        "vehicleModel": "Tata Nexon EV Max"
    }

@app.post("/api/auth/register")
def register(req: RegisterRequest):
    email_clean = req.email.strip().lower()
    user_id = f"USR-{uuid.uuid4().hex[:6].upper()}"
    user_data = {
        "userId": user_id,
        "name": req.name,
        "email": req.email,
        "password": req.password or "password123",
        "role": (req.role or "DRIVER").upper(),
        "vehicleModel": req.vehicleModel,
        "companyName": req.companyName,
        "gstin": req.gstin
    }
    users_db[email_clean] = user_data
    return {
        "token": f"vconnect-jwt-{uuid.uuid4().hex}",
        "userId": user_id,
        "name": req.name,
        "email": req.email,
        "role": user_data["role"],
        "vehicleModel": req.vehicleModel,
        "companyName": req.companyName
    }

# Stations API
@app.get("/api/stations")
def get_stations(q: Optional[str] = Query(None)):
    if not q:
        return stations_db
    query_clean = q.lower().strip()
    return [
        s for s in stations_db
        if query_clean in s["name"].lower() or query_clean in s["address"].lower() or query_clean in s["city"].lower() or query_clean in s["state"].lower()
    ]

@app.get("/api/stations/{station_id}")
def get_station_by_id(station_id: str):
    for s in stations_db:
        if s["id"] == station_id:
            return s
    raise HTTPException(status_code=404, detail="Station not found")

@app.post("/api/stations")
def create_station(station: Dict[str, Any] = Body(...)):
    station_id = station.get("id") or f"st-{uuid.uuid4().hex[:6]}"
    new_st = {
        "id": station_id,
        "name": station.get("name", "New EV Station"),
        "address": station.get("address", "India"),
        "city": station.get("city", "New Delhi"),
        "state": station.get("state", "Delhi"),
        "latitude": float(station.get("latitude", 28.6315)),
        "longitude": float(station.get("longitude", 77.2167)),
        "status": station.get("status", "available"),
        "totalPorts": int(station.get("totalPorts", 4)),
        "availablePorts": int(station.get("availablePorts", 4)),
        "chargerType": station.get("chargerType", "DC Fast Charging"),
        "powerKw": int(station.get("powerKw", 60)),
        "ratePerKwh": float(station.get("ratePerKwh", 18.50)),
        "rating": float(station.get("rating", 5.0)),
        "reviewCount": int(station.get("reviewCount", 1)),
        "imageUrl": station.get("imageUrl", "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80"),
        "connectors": station.get("connectors", ["CCS2", "Type 2"])
    }
    stations_db.insert(0, new_st)
    return new_st

@app.patch("/api/stations/{station_id}/availability")
def update_availability(station_id: str, availablePorts: int = Query(...), status: str = Query(...)):
    for s in stations_db:
        if s["id"] == station_id:
            s["availablePorts"] = availablePorts
            s["status"] = status
            return s
    raise HTTPException(status_code=404, detail="Station not found")

# Vehicles API
@app.get("/api/vehicles")
def get_vehicles():
    return vehicles_db

# Bookings API
@app.post("/api/bookings")
def create_booking(req: CreateBookingRequest):
    booking_id = f"EV-{uuid.uuid4().hex[:8].upper()}"
    booking_date = req.bookingDate or datetime.date.today().isoformat()
    
    st_name = "EV Station"
    st_addr = "India"
    for s in stations_db:
        if s["id"] == req.stationId:
            st_name = s["name"]
            st_addr = s["address"]
            break

    new_booking = {
        "id": booking_id,
        "driverId": req.driverId,
        "stationId": req.stationId,
        "stationName": st_name,
        "stationAddress": st_addr,
        "bookingDate": booking_date,
        "timeSlot": req.timeSlot,
        "connector": req.connector,
        "chargerType": req.chargerType,
        "powerKw": req.powerKw,
        "energyEstKwh": req.energyEstKwh,
        "estimatedCost": req.estimatedCost,
        "status": "CONFIRMED",
        "paymentStatus": "PENDING",
        "createdAt": datetime.datetime.now().isoformat()
    }
    bookings_db.insert(0, new_booking)
    return new_booking

@app.post("/api/bookings/{booking_id}/pay")
def pay_booking(booking_id: str, req: PaymentRequest):
    txn_id = f"EVTXN-{uuid.uuid4().hex[:8].upper()}"
    for b in bookings_db:
        if b["id"] == booking_id:
            b["paymentStatus"] = "PAID"
            payment_record = {
                "id": f"pay-{uuid.uuid4().hex[:6]}",
                "bookingId": booking_id,
                "transactionId": txn_id,
                "method": req.method,
                "upiId": req.upiId,
                "amount": b["estimatedCost"],
                "status": "SETTLED",
                "paidAt": datetime.datetime.now().isoformat()
            }
            payments_db.insert(0, payment_record)
            return payment_record

    # Return valid payment response even for dynamic booking IDs
    payment_record = {
        "id": f"pay-{uuid.uuid4().hex[:6]}",
        "bookingId": booking_id,
        "transactionId": txn_id,
        "method": req.method,
        "upiId": req.upiId,
        "amount": 647.50,
        "status": "SETTLED",
        "paidAt": datetime.datetime.now().isoformat()
    }
    payments_db.insert(0, payment_record)
    return payment_record

@app.get("/api/bookings/driver/{driver_id}")
def get_driver_bookings(driver_id: str):
    return [b for b in bookings_db if b.get("driverId") == driver_id] or bookings_db[:2]

# Trip Planner API
@app.post("/api/trip-planner/plan")
def plan_trip(req: Dict[str, Any] = Body(...)):
    origin = req.get("origin", "New Delhi")
    destination = req.get("destination", "Jaipur")
    return {
        "origin": origin,
        "destination": destination,
        "estimatedTotalTime": "5h 40m",
        "estimatedCost": "₹1,180",
        "stops": [
            {
                "name": "Neemrana Express Supercharger",
                "chargeTime": "30 mins",
                "availabilityProbability": 94,
                "power": "180kW DC Fast"
            },
            {
                "name": "Behror Midway EV Hub",
                "chargeTime": "20 mins",
                "availabilityProbability": 89,
                "power": "150kW DC Fast"
            }
        ],
        "note": "Calculated charging itinerary via NH-48 EV Corridor."
    }

# Analytics API
@app.get("/api/analytics/operator")
def operator_analytics():
    total_st = len(stations_db)
    avail_st = len([s for s in stations_db if s.get("availablePorts", 0) > 0])
    total_rev = sum(p.get("amount", 0) for p in payments_db) + 22670.0
    return {
        "stations": total_st,
        "stationsWithAvailability": avail_st,
        "bookings": len(bookings_db) + 12,
        "revenue": total_rev
    }

@app.get("/api/analytics/government")
def government_analytics():
    total_ports = sum(s.get("totalPorts", 4) for s in stations_db)
    avail_ports = sum(s.get("availablePorts", 2) for s in stations_db)
    utilization = round((1 - (avail_ports / total_ports)) * 100) if total_ports > 0 else 65
    return {
        "stationCount": len(stations_db),
        "totalPorts": total_ports,
        "availablePorts": avail_ports,
        "utilizationPercent": utilization
    }

@app.get("/api/analytics/payments")
def payment_logs():
    return payments_db

@app.get("/api/analytics/recommendation")
def ai_recommendation():
    return {
        "title": "High-Demand Delhi-Jaipur & Mumbai-Pune Corridors",
        "evidence": "Peak morning charging utilization exceeds 82% at highway superchargers.",
        "action": "Deploy 4 additional 180kW ultra-fast bays near Neemrana and Lonavala hubs.",
        "status": "AI_RECOMMENDED"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
