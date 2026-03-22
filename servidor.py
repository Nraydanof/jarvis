from codigo import chain
from fastapi import FastAPI
from langserve import add_routes

app = FastAPI(
    title="Meu app de IA",
    description="Um app de IA usando LangServe e FastAPI"
)

add_routes(app, chain, path="/tradutor")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)