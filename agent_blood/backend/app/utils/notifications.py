from twilio.rest import Client
from app.core.config import settings
import logging
from typing import Optional

logger = logging.getLogger(__name__)


class TwilioNotificationService:
    def __init__(self):
        self.client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        self.whatsapp_number = settings.TWILIO_WHATSAPP_NUMBER

    def send_whatsapp_notification(
        self,
        recipient_phone: str,
        message: str,
        media_url: Optional[str] = None
    ) -> bool:
        """
        Send WhatsApp notification to donor
        
        Args:
            recipient_phone: Phone number in format +1234567890
            message: Message text
            media_url: Optional media URL
        
        Returns:
            True if sent successfully, False otherwise
        """
        try:
            # Format phone number for WhatsApp
            if not recipient_phone.startswith("+"):
                recipient_phone = "+" + recipient_phone
            
            whatsapp_to = f"whatsapp:{recipient_phone}"
            
            message_obj = self.client.messages.create(
                from_=self.whatsapp_number,
                to=whatsapp_to,
                body=message,
                media_url=media_url
            )
            
            logger.info(f"WhatsApp message sent to {recipient_phone}: {message_obj.sid}")
            return True
        except Exception as e:
            logger.error(f"Failed to send WhatsApp message to {recipient_phone}: {str(e)}")
            return False

    def send_donor_notification(
        self,
        donor_phone: str,
        hospital_name: str,
        blood_group: str,
        urgency: str,
        distance_km: float,
        request_id: str
    ) -> bool:
        """Send notification to donor about blood request"""
        message = f"""🅾️ Blood Donation Request 🅾️

Hospital: {hospital_name}
Blood Type: {blood_group}
Urgency: {urgency.upper()}
Distance: {distance_km:.1f} km

Please accept or decline this request.
Request ID: {request_id}
"""
        return self.send_whatsapp_notification(donor_phone, message)

    def send_confirmation_notification(
        self,
        donor_phone: str,
        hospital_name: str,
        hospital_address: str
    ) -> bool:
        """Send confirmation to donor after accepting"""
        message = f"""✅ Request Confirmed!

Thank you for accepting this blood donation request.

Hospital: {hospital_name}
Address: {hospital_address}

Please proceed to the hospital at your earliest convenience.
"""
        return self.send_whatsapp_notification(donor_phone, message)


# Create a singleton instance
try:
    notification_service = TwilioNotificationService()
except Exception as e:
    logger.warning(f"Twilio not configured: {str(e)}")
    notification_service = None
