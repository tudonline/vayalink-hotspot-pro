import hashlib
from typing import Dict, Any
from app.core.config import settings

class NetcashService:
    @staticmethod
    def generate_paynow_params(
        amount: float,
        reference: str,
        item_name: str,
        extra_data: str = ""
    ) -> Dict[str, str]:
        """
        Generates the parameters for Netcash Pay Now POST form.
        M1: Service Key
        M2: Software Vendor Key
        M3: Amount
        M4: Item Name
        M5: Reference
        M6: Extra Data
        """
        params = {
            "m1": settings.NETCASH_PAYNOW_SERVICE_KEY,
            "m2": settings.NETCASH_SOFTWARE_VENDOR_KEY,
            "m3": str(amount),
            "m4": item_name,
            "m5": reference,
            "m6": extra_data,
            "p2": reference, # Also used as unique reference in some cases
            "p3": item_name,
            "p4": str(amount),
            "Budget": "N" # Budget facility off
        }
        
        # Note: If Checksum is enabled, it's calculated using M1 + M2 + M3 + ...
        # For now assume basic integration.
        
        return params

    @staticmethod
    def verify_postback_signature(data: Dict[str, Any]) -> bool:
        # TODO: Implement signature verification if Check signature is enabled
        return True
