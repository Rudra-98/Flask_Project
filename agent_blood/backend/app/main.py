from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import json
import logging
from uuid import UUID
from typing import Set, Dict

from app.core.config import settings
from app.core.database import Base, engine
from app.models.models import DonorProfile, Request, DonorResponse, Users
from app.api import donors, requests as requests_api, donor_responses, auth
from app.services.request_service import RecipientRequestService, DonorResponseService

logger = logging.getLogger(__name__)

# Create tables
Base.metadata.create_all(bind=engine)

# Store active WebSocket connections
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, Set[WebSocket]] = {}

    async def connect(self, request_id: str, websocket: WebSocket):
        await websocket.accept()
        if request_id not in self.active_connections:
            self.active_connections[request_id] = set()
        self.active_connections[request_id].add(websocket)

    def disconnect(self, request_id: str, websocket: WebSocket):
        if request_id in self.active_connections:
            self.active_connections[request_id].discard(websocket)
            if not self.active_connections[request_id]:
                del self.active_connections[request_id]

    async def broadcast(self, request_id: str, message: dict):
        if request_id in self.active_connections:
            for connection in self.active_connections[request_id]:
                try:
                    await connection.send_json(message)
                except Exception as e:
                    logger.error(f"Error sending WebSocket message: {e}")


manager = ConnectionManager()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Application startup")
    yield
    logger.info("Application shutdown")


app = FastAPI(
    title="Blood Donor Matching System",
    description="Real-time blood donor-recipient matching application",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(donors.router)
app.include_router(requests_api.router)
app.include_router(donor_responses.router)


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "ok",
        "message": "Blood Donor Matching System API",
        "version": "1.0.0"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.websocket("/ws/requests/{request_id}")
async def websocket_endpoint(websocket: WebSocket, request_id: str):
    """WebSocket endpoint for real-time request status updates"""
    try:
        await manager.connect(request_id, websocket)
        logger.info(f"WebSocket connected for request {request_id}")
        
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Handle different message types
            if message.get("type") == "status_update":
                # Broadcast status update to all clients
                await manager.broadcast(request_id, {
                    "type": "status_update",
                    "status": message.get("status"),
                    "donor_id": message.get("donor_id"),
                    "timestamp": message.get("timestamp")
                })
            
            elif message.get("type") == "donor_accepted":
                # Broadcast donor acceptance
                await manager.broadcast(request_id, {
                    "type": "donor_accepted",
                    "donor_id": message.get("donor_id"),
                    "donor_name": message.get("donor_name"),
                    "timestamp": message.get("timestamp")
                })
            
            elif message.get("type") == "location_update":
                # Broadcast location update for live tracking
                await manager.broadcast(request_id, {
                    "type": "location_update",
                    "latitude": message.get("latitude"),
                    "longitude": message.get("longitude"),
                    "timestamp": message.get("timestamp")
                })
    
    except WebSocketDisconnect:
        manager.disconnect(request_id, websocket)
        logger.info(f"WebSocket disconnected for request {request_id}")
    
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(request_id, websocket)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.SERVER_HOST,
        port=settings.SERVER_PORT,
        reload=settings.DEBUG
    )
