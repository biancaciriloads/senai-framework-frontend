import { createApp } from './src/app.js';

const port = Number(process.env.PORT) || 4321;
const app = createApp();

app.listen(port, '0.0.0.0', () => {
  console.log(`API de notas disponível na porta ${port}.`);
});
