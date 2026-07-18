# Blood group compatibility map
# Key: Donor blood group, Value: List of recipient blood groups this donor can donate to
BLOOD_GROUP_COMPATIBILITY = {
    "O-":  ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],  # Universal Donor
    "O+":  ["O+", "A+", "B+", "AB+"],
    "A-":  ["A-", "A+", "AB-", "AB+"],
    "A+":  ["A+", "AB+"],
    "B-":  ["B-", "B+", "AB-", "AB+"],
    "B+":  ["B+", "AB+"],
    "AB-": ["AB-", "AB+"],
    "AB+": ["AB+"],
}

# Reverse map: Key: Recipient blood group, Value: List of donor blood groups compatible with this recipient
CAN_RECEIVE_FROM = {
    "O-":  ["O-"],
    "O+":  ["O-", "O+"],
    "A-":  ["O-", "A-"],
    "A+":  ["O-", "O+", "A-", "A+"],
    "B-":  ["O-", "B-"],
    "B+":  ["O-", "O+", "B-", "B+"],
    "AB-": ["O-", "A-", "B-", "AB-"],
    "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],  # Universal Receiver
}


def is_blood_compatible(donor_blood_group: str, recipient_blood_group: str) -> bool:
    """Check if donor blood group is compatible with recipient's blood group."""
    return recipient_blood_group in BLOOD_GROUP_COMPATIBILITY.get(donor_blood_group, [])


def get_compatible_blood_groups(recipient_blood_group: str) -> list:
    """
    Get all donor blood groups compatible with the given recipient blood group.
    Uses the CAN_RECEIVE_FROM chart directly for O(1) lookup.
    """
    return CAN_RECEIVE_FROM.get(recipient_blood_group, [])
