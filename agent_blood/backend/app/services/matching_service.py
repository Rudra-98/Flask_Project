from sqlalchemy.orm import Session
from sqlalchemy import func, and_, cast
from geoalchemy2.functions import ST_DWithin, ST_Distance
from geoalchemy2.types import Geography
from uuid import UUID
from typing import List, Tuple
from app.models.models import DonorProfile, Request, BloodGroupEnum
from app.utils.blood_compatibility import get_compatible_blood_groups


class MatchingService:
    @staticmethod
    def find_compatible_donors(
        db: Session,
        request_id: UUID,
        blood_group_needed: str,
        latitude: float,
        longitude: float,
        radius_km: int = 5,
        limit: int = 15
    ) -> List[Tuple[DonorProfile, float]]:
        """
        Find nearby compatible donors for a blood request.
        
        Returns:
            List of tuples (DonorProfile, distance_in_km) sorted by distance
        """
        compatible_blood_groups = get_compatible_blood_groups(blood_group_needed)
        
        # Convert compatible blood groups to enum values
        compatible_enum = []
        for bg in compatible_blood_groups:
            try:
                enum_bg = BloodGroupEnum[bg.replace("+", "_PLUS").replace("-", "_MINUS")]
                compatible_enum.append(enum_bg)
            except KeyError:
                continue
        
        if not compatible_enum:
            return []
        
        # Create reference point in WGS84 (lat/lon)
        reference_point = func.ST_GeomFromText(f'POINT({longitude} {latitude})', 4326)

        # Cast to geography so PostGIS measures in metres, not degrees
        donor_geog   = cast(DonorProfile.location, Geography(srid=4326))
        request_geog = cast(reference_point,        Geography(srid=4326))

        distance_in_meters = radius_km * 1000

        donors = db.query(
            DonorProfile,
            ST_Distance(donor_geog, request_geog).label('distance_meters')
        ).filter(
            and_(
                DonorProfile.is_available == True,
                DonorProfile.blood_group.in_(compatible_enum),
                ST_DWithin(donor_geog, request_geog, distance_in_meters)
            )
        ).order_by('distance_meters').limit(limit).all()
        
        # Convert distance from meters to km
        result = [(donor, distance_m / 1000) for donor, distance_m in donors]
        return result

    @staticmethod
    def calculate_donor_score(donor: DonorProfile, distance_km: float) -> float:
        """
        Calculate a score for donor ranking.
        Takes into account reliability, distance, and other factors.
        
        Score components:
        - Reliability: 0-50 points
        - Distance: 0-30 points (closer is better)
        - Response time: 0-20 points (faster is better)
        """
        reliability_score = donor.reliability_score * 50
        
        # Distance score (max 30 points, closer is better)
        distance_score = max(0, 30 - (distance_km * 2))
        
        # Response time score (max 20 points, faster is better)
        # Assuming avg response time is in minutes
        response_score = max(0, 20 - (donor.avg_response_time_minutes / 10))
        
        total_score = reliability_score + distance_score + response_score
        return total_score
