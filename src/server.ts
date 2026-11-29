import "dotenv/config";
import { app } from "./app";

const porta = Number(process.env.PORT ?? 3000);

app.listen(porta, () => {
  console.log(`API AlphaCoach rodando na porta ${porta}`);
});
