const express = require("express");
const router = express.Router();

const { 
    getCourse,
    getModule,
    getQuestions,
    getCertificate,
    submitAssement,
    activateModule
} = require("../controllers/courseController");


const { protect } = require("../middlewares/authMiddleware");


// Course  modules
router.get("/cretificate",protect, getCertificate);
router.get("/",protect, getCourse);
router.post("/start-module/:moduleId",protect, activateModule);


// Single module (by course+module)
router.get("/module/:moduleId", getModule);

// Questions for a module
router.get("/module/questions/:moduleId", getQuestions);

// Questions for a module
router.post("/module/assement/:moduleId",protect, submitAssement);

module.exports = router;