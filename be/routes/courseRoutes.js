const express = require("express");
const router = express.Router();
const { 
    getCourse,
    getModule,
    getQuestions,
    getCourses
} = require("../controllers/courseController");


// Course + modules
router.get("/", getCourses);
router.get("/:courseId", getCourse);

// Single module (by course+module)
router.get("/:courseId/modules/:moduleId", getModule);

// Questions for a module
router.get("/:courseId/modules/:moduleId/questions", getQuestions);

module.exports = router;