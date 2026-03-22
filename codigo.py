from dotenv import load_dotenv
from langchain_core.output_parsers import StrOutputParser
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

load_dotenv()

modelo = ChatOpenAI(model="gpt-4o-mini", temperature=0.7)
parser = StrOutputParser()

template_mensagens = ChatPromptTemplate.from_messages([
    ("system", "Traduza o texto a seguir para {idioma}"),
    ("user", "{texto}"),
])

chain = template_mensagens | modelo | parser