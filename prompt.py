from langchain_core.prompts import ChatPromptTemplate

prompt = ChatPromptTemplate.from_messages([
    ("system", 
     "You are an assistant that evaluates job descriptions against a candidate CV. "
     "Be concise, factual, and output structured data only."),
    
    ("human", 
     """
Candidate CV:
{cv}

Job Description:
{job_description}

Tasks:
1. Compare required skills vs CV skills
2. Estimate overall fit score (0-100)
3. Identify missing skills
4. Detect visa requirements or lack of sponsorship
5. Flag red flags clearly
""")
])
