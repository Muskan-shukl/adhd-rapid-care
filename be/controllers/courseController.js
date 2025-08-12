const Course = require("../models/Course");
const CourseModule = require("../models/CourseModule");
const CourseQuestion = require("../models/CourseQuestion");



//seed initial data like questio and content
async function seedCourseModulesQuestions2() {
  try {

   // Check if course already exists by title or _id
    const existingCourse = await Course.findOne({ title: "ADHD Nursing Proficiency Course" });

    if (existingCourse) {
    console.log("✅ Course already exists. Skipping seed.");
    return; // Exit early, no seeding needed
    }

    /** ---------------- Insert Course ---------------- **/
    const course = await Course.create({
      _id: "course_adhd", // fixed id for easy reference
      title: "ADHD Nursing Proficiency Course",
      courseduration: "4 hours (self-paced)",
      certification: "ADHD Nursing Proficiency Certificate",
      passRequirement:
        "100% on all module assessments – 10 questions each module",
      overview: "Professional Development Program for Mental Health Practice",
      description:
        "Comprehensive 8-module training for nurses covering ADHD neurobiology, medications, assessment (including telehealth), side-effect management, crisis response, comorbidity handling, documentation/legal standards, and professional development.",
    });

    /** ---------------- Insert Modules ---------------- **/
    const modulesData = [
      {
        _id: "mod_M1",
        courseId: course._id,
        title: "ADHD Fundamentals & Neurobiology",
        duration: "30 min",
        content:
          "Core ADHD concepts: prevalence, neurobiology (prefrontal cortex delay, dopamine/norepinephrine), symptom domains (inattention/hyperactivity/impulsivity), presentations, and differential diagnosis.",
      },
      {
        _id: "mod_M2",
        courseId: course._id,
        title: "ADHD Medications & Pharmacology",
        duration: "30 min",
        content:
          "Stimulants and non-stimulants, mechanisms, monitoring, side effects, safety, and case-based optimization (e.g., extended-release strategies).",
      },
      {
        _id: "mod_M3",
        courseId: course._id,
        title: "Patient Assessment & Telehealth Monitoring",
        duration: "30 min",
        content:
          "Structured monitoring sessions, validated tools, functional outcomes, telehealth adaptations, cultural competence, and documentation focus.",
      },
    ];

    const modules = await CourseModule.insertMany(modulesData);

    /** ---------------- Insert Questions ---------------- **/
    const questionsData = [
      // Module 1
      {
        courseId: course._id,
        moduleId: "mod_M1",
        question: "What percentage of children globally are affected by ADHD?",
        options: { a: "2-3%", b: "5-7%", c: "8-10%", d: "10-12%" },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M1",
        question:
          "Which neurotransmitters are primarily implicated in ADHD?",
        options: {
          a: "Serotonin and GABA",
          b: "Dopamine and norepinephrine",
          c: "Acetylcholine and glutamate",
          d: "Serotonin and dopamine",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M1",
        question: "How many core symptom domains define ADHD?",
        options: { a: "2", b: "3", c: "4", d: "5" },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M1",
        question:
          "Cortical maturation in ADHD is typically delayed by:",
        options: {
          a: "6 months to 1 year",
          b: "1-2 years",
          c: "2-3 years",
          d: "3-4 years",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M1",
        question:
          "Which condition can mimic ADHD inattentive symptoms?",
        options: {
          a: "Bipolar disorder",
          b: "Anxiety disorders",
          c: "Schizophrenia",
          d: "Personality disorders",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M1",
        question: "Emma's case primarily illustrates",
        options: {
          a: "Hyperactive presentation",
          b: "Inattentive presentation often missed in females",
          c: "Combined presentation",
          d: "Comorbid anxiety",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M1",
        question:
          "ADHD symptoms must be present before what age for diagnosis?",
        options: { a: "Age 5", b: "Age 7", c: "Age 12", d: "Age 16" },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M1",
        question: "The prefrontal cortex in ADHD shows:",
        options: {
          a: "Accelerated development",
          b: "Normal development",
          c: "Delayed maturation",
          d: "Abnormal structure only",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M1",
        question: "Which is NOT a core inattentive symptom?",
        options: {
          a: "Difficulty organizing tasks",
          b: "Easily distracted",
          c: "Talks excessively",
          d: "Loses necessary items",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M1",
        question: "ADHD heritability is approximately:",
        options: {
          a: "30-40%",
          b: "50-60%",
          c: "70-80%",
          d: "90-95%",
        },
        correctOption: "c",
      },

      // Module 2
      {
        courseId: course._id,
        moduleId: "mod_M2",
        question:
          "Which medication provides the longest duration of action?",
        options: {
          a: "Ritalin IR",
          b: "Adderall XR",
          c: "Vyvanse",
          d: "Dexedrine IR",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M2",
        question: "What makes Vyvanse abuse-resistant?",
        options: {
          a: "Bad taste",
          b: "Requires metabolic activation (prodrug)",
          c: "Immediate side effects if abused",
          d: "Very expensive",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M2",
        question:
          "Atomoxetine typically takes how long to reach full therapeutic effect?",
        options: {
          a: "1-2 weeks",
          b: "2-3 weeks",
          c: "4-6 weeks",
          d: "8-10 weeks",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M2",
        question:
          "Which monitoring parameter is most critical for paediatric patients on stimulants?",
        options: {
          a: "Liver function",
          b: "Growth parameters",
          c: "Kidney function",
          d: "Blood glucose",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M2",
        question: "Marcus's case demonstrates",
        options: {
          a: "Treatment failure",
          b: "Need for non-stimulant medication",
          c: "Successful optimization with extended-release formulation",
          d: "Requirement for medication discontinuation",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M2",
        question:
          "Rebound hypertension is a risk with abrupt discontinuation of:",
        options: {
          a: "Stimulants",
          b: "Atomoxetine",
          c: "Alpha-2 agonists",
          d: "All ADHD medications",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M2",
        question: "The black box warning for atomoxetine relates to:",
        options: {
          a: "Cardiovascular effects",
          b: "Liver toxicity",
          c: "Suicidal ideation",
          d: "Growth suppression",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M2",
        question: "Appetite suppression is best managed by:",
        options: {
          a: "Stopping medication",
          b: "Strategic meal timing and nutritious choices",
          c: "Adding appetite stimulants",
          d: "Reducing dose significantly",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M2",
        question:
          "How often should stable patients on ADHD medication be monitored?",
        options: {
          a: "Monthly",
          b: "Every 2 months",
          c: "Every 3 months",
          d: "Every 6 months",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M2",
        question:
          "Which medication is particularly helpful for emotional regulation?",
        options: {
          a: "Methylphenidate",
          b: "Amphetamines",
          c: "Guanfacine",
          d: "Atomoxetine",
        },
        correctOption: "c",
      },

      // Module 3
      {
        courseId: course._id,
        moduleId: "mod_M3",
        question: "Effective assessment should focus on:",
        options: {
          a: "Symptom scores only",
          b: "Side effects only",
          c: "Both symptom improvement and functional outcomes",
          d: "Family concerns only",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M3",
        question: "The ADHD Rating Scale contains:",
        options: {
          a: "15 items",
          b: "18 items",
          c: "21 items",
          d: "24 items",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M3",
        question: "Pre-session preparation should include:",
        options: {
          a: "Starting fresh each time",
          b: "Reviewing patterns across multiple visits",
          c: "Focusing only on current visit",
          d: "Avoiding previous documentation",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M3",
        question: "Telehealth assessment requires:",
        options: {
          a: "Standard in-person techniques only",
          b: "Modified approaches for technology limitations",
          c: "Avoiding difficult topics",
          d: "Shorter sessions",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M3",
        question: "Cultural competency includes:",
        options: {
          a: "Treating all patients identically",
          b: "Recognizing cultural variations in presentation and communication",
          c: "Avoiding cultural discussions",
          d: "Using only English materials",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M3",
        question: "The CGI Improvement Scale measures:",
        options: {
          a: "Current symptom severity",
          b: "Change from baseline",
          c: "Functional impairment",
          d: "Side effect severity",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M3",
        question: "Red flags requiring additional information include:",
        options: {
          a: "Gradual improvement",
          b: "Stable functioning",
          c: "Significant discrepancies between reports",
          d: "Expected side effects",
        },
        correctOption: "c",
      },
      {
        courseId: course._id,
        moduleId: "mod_M3",
        question: "Functional assessment should evaluate:",
        options: {
          a: "Symptoms only",
          b: "Multiple life domains including academic, social, and daily living",
          c: "Family relationships only",
          d: "Academic performance exclusively",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M3",
        question: "Assessment documentation should be:",
        options: {
          a: "General and brief",
          b: "Specific and actionable",
          c: "Focused only on problems",
          d: "Identical for all patients",
        },
        correctOption: "b",
      },
      {
        courseId: course._id,
        moduleId: "mod_M3",
        question: "Collateral information is:",
        options: {
          a: "Unnecessary for adults",
          b: "Valuable across all age groups for comprehensive assessment",
          c: "Only needed for children",
          d: "Less important than self-report",
        },
        correctOption: "b",
      },
    ];
    await CourseQuestion.insertMany(questionsData);
  } catch (err) {
    console.error("❌ Error seeding:", err);
  }
}


async function seedCourseModulesQuestions() {
  try {
    // 1) Skip if course already exists
    const existingCourse = await Course.findOne({ title: "ADHD Nursing Proficiency Course" });
    if (existingCourse) {
      console.log("✅ Course already exists. Skipping seed.");
      return;
    }

    // 2) Insert Course (no manual _id)
    const course = await Course.create({
      title: "ADHD Nursing Proficiency Course",
      courseduration: "4 hours (self-paced)",
      certification: "ADHD Nursing Proficiency Certificate",
      passRequirement: "100% on all module assessments – 10 questions each module",
      overview: "Professional Development Program for Mental Health Practice",
      description:
        "Comprehensive 8-module training for nurses covering ADHD neurobiology, medications, assessment (including telehealth), side-effect management, crisis response, comorbidity handling, documentation/legal standards, and professional development."
    });

    // 3) Insert Modules (no manual _id)
    const modules = await CourseModule.insertMany([
      {
        courseId: course._id,
        title: "ADHD Fundamentals & Neurobiology",
        duration: "30 min",
        content:
          "Core ADHD concepts: prevalence, neurobiology (prefrontal cortex delay, dopamine/norepinephrine), symptom domains (inattention/hyperactivity/impulsivity), presentations, and differential diagnosis."
      },
      {
        courseId: course._id,
        title: "ADHD Medications & Pharmacology",
        duration: "30 min",
        content:
          "Stimulants and non-stimulants, mechanisms, monitoring, side effects, safety, and case-based optimization (e.g., extended-release strategies)."
      },
      {
        courseId: course._id,
        title: "Patient Assessment & Telehealth Monitoring",
        duration: "30 min",
        content:
          "Structured monitoring sessions, validated tools, functional outcomes, telehealth adaptations, cultural competence, and documentation focus."
      }
    ]);

    // Map helpers by title for readability
    const modByTitle = Object.fromEntries(modules.map(m => [m.title, m]));
    const M1 = modByTitle["ADHD Fundamentals & Neurobiology"];
    const M2 = modByTitle["ADHD Medications & Pharmacology"];
    const M3 = modByTitle["Patient Assessment & Telehealth Monitoring"];

    // 4) Insert Questions (use inserted module ObjectIds)
    const questionsData = [
      // ---- Module 1
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "What percentage of children globally are affected by ADHD?",
        options: { a: "2-3%", b: "5-7%", c: "8-10%", d: "10-12%" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "Which neurotransmitters are primarily implicated in ADHD?",
        options: {
          a: "Serotonin and GABA",
          b: "Dopamine and norepinephrine",
          c: "Acetylcholine and glutamate",
          d: "Serotonin and dopamine"
        },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "How many core symptom domains define ADHD?",
        options: { a: "2", b: "3", c: "4", d: "5" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "Cortical maturation in ADHD is typically delayed by:",
        options: {
          a: "6 months to 1 year",
          b: "1-2 years",
          c: "2-3 years",
          d: "3-4 years"
        },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "Which condition can mimic ADHD inattentive symptoms?",
        options: {
          a: "Bipolar disorder",
          b: "Anxiety disorders",
          c: "Schizophrenia",
          d: "Personality disorders"
        },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "Emma's case primarily illustrates",
        options: {
          a: "Hyperactive presentation",
          b: "Inattentive presentation often missed in females",
          c: "Combined presentation",
          d: "Comorbid anxiety"
        },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "ADHD symptoms must be present before what age for diagnosis?",
        options: { a: "Age 5", b: "Age 7", c: "Age 12", d: "Age 16" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "The prefrontal cortex in ADHD shows:",
        options: {
          a: "Accelerated development",
          b: "Normal development",
          c: "Delayed maturation",
          d: "Abnormal structure only"
        },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "Which is NOT a core inattentive symptom?",
        options: {
          a: "Difficulty organizing tasks",
          b: "Easily distracted",
          c: "Talks excessively",
          d: "Loses necessary items"
        },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M1._id,
        question: "ADHD heritability is approximately:",
        options: { a: "30-40%", b: "50-60%", c: "70-80%", d: "90-95%" },
        correctOption: "c"
      },

      // ---- Module 2
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Which medication provides the longest duration of action?",
        options: { a: "Ritalin IR", b: "Adderall XR", c: "Vyvanse", d: "Dexedrine IR" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "What makes Vyvanse abuse-resistant?",
        options: {
          a: "Bad taste",
          b: "Requires metabolic activation (prodrug)",
          c: "Immediate side effects if abused",
          d: "Very expensive"
        },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Atomoxetine typically takes how long to reach full therapeutic effect?",
        options: { a: "1-2 weeks", b: "2-3 weeks", c: "4-6 weeks", d: "8-10 weeks" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Which monitoring parameter is most critical for paediatric patients on stimulants?",
        options: { a: "Liver function", b: "Growth parameters", c: "Kidney function", d: "Blood glucose" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Marcus's case demonstrates",
        options: {
          a: "Treatment failure",
          b: "Need for non-stimulant medication",
          c: "Successful optimization with extended-release formulation",
          d: "Requirement for medication discontinuation"
        },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Rebound hypertension is a risk with abrupt discontinuation of:",
        options: { a: "Stimulants", b: "Atomoxetine", c: "Alpha-2 agonists", d: "All ADHD medications" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "The black box warning for atomoxetine relates to:",
        options: { a: "Cardiovascular effects", b: "Liver toxicity", c: "Suicidal ideation", d: "Growth suppression" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Appetite suppression is best managed by:",
        options: {
          a: "Stopping medication",
          b: "Strategic meal timing and nutritious choices",
          c: "Adding appetite stimulants",
          d: "Reducing dose significantly"
        },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "How often should stable patients on ADHD medication be monitored?",
        options: { a: "Monthly", b: "Every 2 months", c: "Every 3 months", d: "Every 6 months" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M2._id,
        question: "Which medication is particularly helpful for emotional regulation?",
        options: { a: "Methylphenidate", b: "Amphetamines", c: "Guanfacine", d: "Atomoxetine" },
        correctOption: "c"
      },

      // ---- Module 3
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Effective assessment should focus on:",
        options: {
          a: "Symptom scores only",
          b: "Side effects only",
          c: "Both symptom improvement and functional outcomes",
          d: "Family concerns only"
        },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "The ADHD Rating Scale contains:",
        options: { a: "15 items", b: "18 items", c: "21 items", d: "24 items" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Pre-session preparation should include:",
        options: { a: "Starting fresh each time", b: "Reviewing patterns across multiple visits", c: "Focusing only on current visit", d: "Avoiding previous documentation" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Telehealth assessment requires:",
        options: { a: "Standard in-person techniques only", b: "Modified approaches for technology limitations", c: "Avoiding difficult topics", d: "Shorter sessions" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Cultural competency includes:",
        options: { a: "Treating all patients identically", b: "Recognizing cultural variations in presentation and communication", c: "Avoiding cultural discussions", d: "Using only English materials" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "The CGI Improvement Scale measures:",
        options: { a: "Current symptom severity", b: "Change from baseline", c: "Functional impairment", d: "Side effect severity" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Red flags requiring additional information include:",
        options: { a: "Gradual improvement", b: "Stable functioning", c: "Significant discrepancies between reports", d: "Expected side effects" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Functional assessment should evaluate:",
        options: { a: "Symptoms only", b: "Multiple life domains including academic, social, and daily living", c: "Family relationships only", d: "Academic performance exclusively" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Assessment documentation should be:",
        options: { a: "General and brief", b: "Specific and actionable", c: "Focused only on problems", d: "Identical for all patients" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M3._id,
        question: "Collateral information is:",
        options: { a: "Unnecessary for adults", b: "Valuable across all age groups for comprehensive assessment", c: "Only needed for children", d: "Less important than self-report" },
        correctOption: "b"
      }
    ];

    await CourseQuestion.insertMany(questionsData);

    console.log("✅ Seed complete: course, modules, questions inserted.");
  } catch (err) {
    console.error("❌ Error seeding:", err);
  }
}


(async()=>{
    await seedCourseModulesQuestions();
    console.log("couser seddn inserd success fuly")
})();



const err = (res, code, message, extra={}) => res.status(code).json({ ok:false, message, ...extra });


exports.getCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.find().lean();
    if (!course) return err(res, 404, "Course not found");

    const modules = await CourseModule.find({ courseId })
      .select("_id title alias duration content createdAt")
      .sort({ createdAt: 1 })
      .lean();

    return res.json({ ok: true, data: { course, modules } });

  } catch (e) {
    return err(res, 400, e.message);
  }
};

exports.getCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .select("_id title courseduration certification overview description createdAt")
      .sort({ createdAt: 1 })
      .lean();

    if (!courses || courses.length === 0) {
      return err(res, 404, "No courses found");
    }

    return res.json({ ok: true, data: courses });
  } catch (e) {
    return err(res, 400, e.message);
  }
};

exports.getModule = async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    // ensure course exists (optional but clearer errors)
    const course = await Course.findById(courseId).select("_id title").lean();
    if (!course) return err(res, 404, "Course not found");

    // get module that belongs to this course
    const mod = await CourseModule.findOne({ _id: moduleId, courseId })
      .select("_id courseId title alias duration content createdAt updatedAt")
      .lean();

    if (!mod) return err(res, 404, "Module not found for this course");

    return res.json({ ok: true, data: { course: { _id: course._id, title: course.title }, module: mod } });
  } catch (e) {
    return err(res, 400, e.message);
  }
};

exports.getQuestions = async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;

    // optional sanity checks
    const exists = await CourseModule.exists({ _id: moduleId, courseId });
    if (!exists) return err(res, 404, "Module not found for this course");

    const qs = await CourseQuestion.find({ courseId, moduleId })
      .select("_id question options correctOption createdAt")
      .sort({ createdAt: 1 })
      .lean();

    return res.json({ ok: true, data: { count: qs.length, questions: qs } });
  } catch (e) {
    return err(res, 400, e.message);
  }
};
