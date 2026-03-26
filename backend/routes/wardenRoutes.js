const express = require("express");
const router = express.Router();
const wardenController = require("../controllers/wardenController");

router.post("/", wardenController.addWarden);
router.get("/", wardenController.getWardens);
router.delete("/:id", wardenController.deleteWarden);

module.exports = router;