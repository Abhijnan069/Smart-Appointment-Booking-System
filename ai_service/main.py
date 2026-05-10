from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List
import random

app = FastAPI()

class Slot(BaseModel):
    id: int
    doctor_id: int
    start_time: str
    duration: int

class RecommendationRequest(BaseModel):
    slots: List[Slot]
    patient_id: int

@app.get("/")
def read_root():
    return {"message": "Smart Booking AI Recommender is online"}

@app.post("/recommend")
def recommend_slots(request: RecommendationRequest):
    if not request.slots:
        return {"recommended_ids": []}
    
    # MOCK AI LOGIC: Randomly select top 2 slots or based on morning/afternoon
    # In a real app, this would use patient history or preferences
    slots = request.slots
    
    # Sort slots by start_time (simulating preference for earlier slots)
    sorted_slots = sorted(slots, key=lambda x: x.start_time)
    
    recommended_ids = [slot.id for slot in sorted_slots[:2]]
    
    return {
        "recommended_ids": recommended_ids,
        "message": "AI suggests these slots based on your preference for morning appointments."
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
