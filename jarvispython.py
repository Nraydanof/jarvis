from dotenv import load_dotenv
import os
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

load_dotenv()

os.getenv("OPENAI_API_KEY")

modelo = ChatOpenAI(model="gpt-4o-mini", temperature=0.7)
parser = StrOutputParser()

template_mensagens = ChatPromptTemplate.from_messages([
    ("system", "Traduza o texto a seguir para {idioma}"),
    ("user", "{texto}"),
])

# 🔥 aqui está o poder do LangChain
chain = template_mensagens | modelo | parser

texto = chain.invoke({
    "idioma": "francês",
    "texto": "Olá, como vai você?"
})

print(texto)