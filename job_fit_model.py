import os
from langchain_openai import ChatOpenAI
from prompt import prompt
from analysis_result import AnalysisResult

api_key = os.getenv("OPENAI_API_KEY")

if not api_key:
    raise RuntimeError("OPENAI_API_KEY not set")

print(api_key[:6] + "...")

from langchain_openai import ChatOpenAI

llm = ChatOpenAI(
    model="gpt-4o-mini",  # fast + cheap
    temperature=0
)

structured_llm = llm.with_structured_output(AnalysisResult)

chain = prompt | structured_llm