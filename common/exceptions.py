class BusinessException(Exception):
    def __init__(self, message: str):
        self.message = message

class ResourceNotFoundException(Exception):
    def __init__(self, message: str = "Resource not found"):
        self.message = message

class DuplicateResourceException(Exception):
    def __init__(self, message: str = "Resource already exists"):
        self.message = message

class UnauthorizedException(Exception):
    def __init__(self, message: str = "Unauthorized"):
        self.message = message

class ForbiddenException(Exception):
    def __init__(self, message: str = "Forbidden"):
        self.message = message
