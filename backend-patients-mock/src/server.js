require("dotenv").config();
const buildApp = require("./app");

const PORT = process.env.PORT || 4001;
const app = buildApp();

app.listen(PORT, () => {
  console.log(`Patients Mock Service (Group G1) listening on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
