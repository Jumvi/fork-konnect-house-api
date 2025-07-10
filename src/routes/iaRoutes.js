const express = require("express");
const router = express.Router();
const iaController = require("../controllers/iaController");

router.post("/converse", iaController.converseWithIA);

module.exports = router;
