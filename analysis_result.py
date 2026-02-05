from pydantic import BaseModel, Field
from typing import List

class AnalysisResult(BaseModel):
    overall_fit_score: int = Field(description="0-100 score")
    fit_level: str = Field(description="High, Medium, Low")
    matched_skills: List[str]
    missing_skills: List[str]
    visa_required: bool
    visa_sponsorship_mentioned: bool
    red_flags: List[str]
    summary: str
