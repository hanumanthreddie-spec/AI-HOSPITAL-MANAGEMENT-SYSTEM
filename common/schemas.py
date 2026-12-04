from datetime import datetime
from typing import Any, Optional, Dict
from pydantic import BaseModel, Field

class ApiResponse(BaseModel):
    success: bool = True
    message: str = "Operation successful"
    data: Any = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class PagedResponse(BaseModel):
    success: bool = True
    message: str = "Operation successful"
    data: Dict[str, Any]  # content, page, size, total_elements, total_pages
    timestamp: datetime = Field(default_factory=datetime.utcnow)
