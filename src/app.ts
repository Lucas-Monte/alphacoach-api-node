import cors from "cors";
import express from "express";
import { rotaNaoEncontrada, tratarErros } from "./middlewares/tratarErros";
import { routes } from "./routes";

export const app = express();

// Libera o frontend (http://localhost:4200) a chamar a API pelo navegador.
// O cors() também responde à requisição de "preflight" (OPTIONS).
app.use(
  cors({
    origin: (process.env.CORS_ORIGIN ?? "http://localhost:4200").split(","),
    exposedHeaders: ["Location", "Content-Disposition"],
  }),
);

// Lê o corpo das requisições com Content-Type: application/json.
app.use(express.json());

app.use(routes);

app.use(rotaNaoEncontrada);
app.use(tratarErros);
