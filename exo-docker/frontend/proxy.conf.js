// Proxy du serveur de dev Angular : tout ce qui commence par /api est
// renvoyé vers le backend. La cible se règle avec la variable
// d'environnement API_URL (par défaut : backend lancé en local).
module.exports = {
  '/api': {
    target: process.env.API_URL ?? 'http://localhost:3000',
    changeOrigin: true,
  },
};
