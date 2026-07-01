# Blood group compatibility map
# Key: Donor blood group, Value: List of blood groups that can receive from this donor
BLOOD_GROUP_COMPATIBILITY = {
    "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    "O+": ["O+", "A+", "B+", "AB+"],
    "A-": ["A-", "A+", "AB-", "AB+"],
    "A+": ["A+", "AB+"],
    "B-": ["B-", "B+", "AB-", "AB+"],
    "B+": ["B+", "AB+"],
    "AB-": ["AB-", "AB+"],
    "AB+": ["AB+"]
}


def is_blood_compatible(donor_blood_group: str, recipient_blood_group: str) -> bool:
    """
    Check if donor blood group is compatible with recipient's blood group.
    
    Args:
        donor_blood_group: Blood group of the donor (e.g., "O-")
        recipient_blood_group: Blood group of the recipient (e.g., "AB+")
    
    Returns:
        True if compatible, False otherwise
    """
    compatible_recipients = BLOOD_GROUP_COMPATIBILITY.get(donor_blood_group, [])
    return recipient_blood_group in compatible_recipients


def get_compatible_blood_groups(recipient_blood_group: str) -> list:
    """
    Get all blood groups that can donate to the given recipient blood group.
    
    Args:
        recipient_blood_group: Blood group of the recipient
    
    Returns:
        List of compatible donor blood groups
    """
    compatible = []
    for donor_group, recipients in BLOOD_GROUP_COMPATIBILITY.items():
        if recipient_blood_group in recipients:
            compatible.append(donor_group)
    return compatible
