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
        duration: "30 minutes",
        content:
        `<article>
        <h2>ADHD Fundamentals &amp; Neurobiology</h2>
        <section>
          <h3>Learning Objectives</h3>
          <ul>
            <li>Understand ADHD as a neurodevelopmental disorder with biological foundations</li>
            <li>Identify and differentiate the three core symptom domains</li>
            <li>Distinguish ADHD from commonly confused conditions</li>
            <li>Recognize how brain differences translate into observable behaviours</li>
          </ul>
        </section>
        <section>
          <h3>Understanding ADHD: Beyond the Stereotypes</h3>
          <p>ADHD affects 5–7% of children and 2.5–4% of adults globally. It is a legitimate neurodevelopmental condition — not a character flaw, parenting failure, or lack of willpower.</p>
          <h4>Key Facts</h4>
          <ul>
            <li>Persistent across lifespan (symptoms may change but don’t disappear)</li>
            <li>Strong genetic component (70–80% heritability)</li>
            <li>Affects brain development and neurotransmitter function</li>
            <li>Creates real functional impairment in multiple life domains</li>
          </ul>
        </section>

        <section>
          <h3>The Neurobiological Foundation</h3>

          <h4>Brain Differences in ADHD</h4>
          <ul>
            <li><strong>Prefrontal Cortex:</strong> 2–3 year developmental delay affecting executive functions</li>
            <li><strong>Basal Ganglia:</strong> Dysfunction in motor control and reward processing</li>
            <li><strong>Neural Networks:</strong> Reduced connectivity between attention and control regions</li>
            <li><strong>Neurotransmitters:</strong> Primarily dopamine and norepinephrine dysregulation</li>
          </ul>

          <h4>What This Means Clinically</h4>
          <ul>
            <li>Symptoms aren’t voluntary — they reflect brain-based differences</li>
            <li>Medication works by correcting neurotransmitter imbalances</li>
            <li>Environmental strategies can help but don’t “cure” the underlying neurobiology</li>
            <li>Understanding reduces stigma and improves treatment adherence</li>
          </ul>
        </section>

        <section>
          <h3>Core Symptom Domains</h3>

          <h4>1. Inattention Symptoms</h4>
          <ul>
            <li>Difficulty sustaining attention to tasks or activities</li>
            <li>Poor attention to detail; makes careless mistakes</li>
            <li>Doesn’t seem to listen when spoken to directly</li>
            <li>Fails to follow through on instructions or complete tasks</li>
            <li>Difficulty organizing tasks and activities</li>
            <li>Avoids tasks requiring sustained mental effort</li>
            <li>Frequently loses necessary items (keys, papers, tools)</li>
            <li>Easily distracted by extraneous stimuli</li>
            <li>Forgetful in daily activities</li>
          </ul>

          <h4>2. Hyperactivity Symptoms</h4>
          <ul>
            <li>Fidgets with hands/feet or squirms in seat</li>
            <li>Leaves seat when remaining seated is expected</li>
            <li>Runs or climbs inappropriately (restlessness in adults)</li>
            <li>Unable to engage in leisure activities quietly</li>
            <li>“On the go” or acts as if “driven by a motor”</li>
            <li>Talks excessively</li>
          </ul>

          <h4>3. Impulsivity Symptoms</h4>
          <ul>
            <li>Blurts out answers before questions are completed</li>
            <li>Difficulty waiting turn</li>
            <li>Interrupts or intrudes on others</li>
            <li>Makes important decisions without considering consequences</li>
          </ul>
        </section>

        <section>
          <h3>ADHD Presentations</h3>

          <h4>Combined Presentation (Most Common)</h4>
          <ul>
            <li>Meets criteria for both inattentive and hyperactive-impulsive symptoms</li>
            <li>Typically diagnosed earlier due to disruptive behaviours</li>
            <li>More likely to receive treatment</li>
          </ul>

          <h4>Predominantly Inattentive</h4>
          <ul>
            <li>Primarily inattentive symptoms with minimal hyperactivity</li>
            <li>Often missed, especially in females</li>
            <li>May appear as “daydreaming” or “spacey”</li>
            <li>Academic struggles without behavioural problems</li>
          </ul>

          <h4>Predominantly Hyperactive-Impulsive</h4>
          <ul>
            <li>Primarily hyperactive and impulsive symptoms</li>
            <li>More common in younger children</li>
            <li>Often develops into combined presentation over time</li>
          </ul>
        </section>

        <section>
          <h3>Differential Diagnosis Considerations</h3>

          <h4>Anxiety Disorders</h4>
          <ul>
            <li>Attention problems worsen during stress</li>
            <li>Physical symptoms (racing heart, sweating)</li>
            <li>Avoidance of feared situations</li>
            <li>Responds to anxiety treatment</li>
          </ul>

          <h4>Depression</h4>
          <ul>
            <li>Concentration difficulties with mood changes</li>
            <li>Loss of interest in activities</li>
            <li>Sleep and appetite changes</li>
            <li>Feelings of worthlessness or guilt</li>
          </ul>

          <h4>Learning Disabilities</h4>
          <ul>
            <li>Specific academic skill deficits</li>
            <li>Normal attention in non-academic areas</li>
            <li>Processing difficulties in specific domains</li>
          </ul>

          <h4>Sleep Disorders</h4>
          <ul>
            <li>Attention problems due to fatigue</li>
            <li>Behavioural symptoms improve with better sleep</li>
            <li>Snoring, restless sleep, or sleep apnoea symptoms</li>
          </ul>

          <h4>Trauma/PTSD</h4>
          <ul>
            <li>Hypervigilance mimicking hyperactivity</li>
            <li>Concentration problems related to intrusive thoughts</li>
            <li>Sleep disturbances and emotional dysregulation</li>
          </ul>
        </section>

        <section>
          <h3>Case Study: Recognizing Complex Presentations</h3>
          <p><strong>Emma, 14, High School Student</strong></p>
          <p>Emma was referred for evaluation after struggling academically despite being considered “bright” by teachers. She’s quiet in class, rarely disruptive, but consistently turns in incomplete assignments and loses important papers. Teachers describe her as “in her own world” and “not applying herself.”</p>

          <h4>Key Indicators of Inattentive ADHD</h4>
          <ul>
            <li>Academic struggles without behavioural problems</li>
            <li>Described as bright but underachieving</li>
            <li>Organization and completion difficulties</li>
            <li>“Spacey” or “daydreaming” presentation</li>
          </ul>

          <h4>Why This Might Be Missed</h4>
          <ul>
            <li>No disruptive behaviours drawing attention</li>
            <li>Internalizing rather than externalizing symptoms</li>
            <li>Gender bias (ADHD often underdiagnosed in females)</li>
            <li>Symptoms attributed to motivation rather than neurobiology</li>
          </ul>

          <p><strong>Clinical Significance:</strong> Emma represents the predominantly inattentive presentation often overlooked because it doesn’t disrupt others. Early recognition and treatment could prevent years of academic struggle and damaged self-esteem.</p>
        </section>
        </article>`
      },
      {
        courseId: course._id,
        title: "ADHD Medications & Pharmacology",
        duration: "30 minutes",
        content:
          `<article>
            <h2>ADHD Medications &amp; Pharmacology</h2>
            <section>
              <h3>Learning Objectives</h3>
              <ul>
                <li>Understand mechanisms of action for stimulant and non-stimulant medications</li>
                <li>Identify monitoring parameters and common side effects</li>
                <li>Recognize serious adverse reactions requiring immediate intervention</li>
                <li>Apply medication knowledge to patient education and monitoring</li>
              </ul>
            </section>

            <section>
              <h3>Medication Overview</h3>
              <p>ADHD medications are among the most researched treatments in psychiatry, with over 70 years of clinical use and evidence from hundreds of studies. Approximately 70-80% of patients respond well to stimulant medications, with non-stimulants providing alternatives for those who don't respond or experience intolerable side effects.</p>
              <h4>Treatment Goals:</h4>
              <ul>
                <li>Reduce core ADHD symptoms (inattention, hyperactivity, impulsivity)</li>
                <li>Improve functional outcomes (academic, occupational, social)</li>
                <li>Minimize side effects and optimize quality of life</li>
                <li>Support long-term management and success</li>
              </ul>
            </section>

            <section>
              <h3>Stimulant Medications: First-Line Treatment</h3>
              <p>Stimulants work by blocking reuptake of dopamine and norepinephrine, increasing availability of these neurotransmitters in brain regions responsible for attention and executive function.</p>
              <h4>Methylphenidate-Based Medications:</h4>
              <p><strong>Immediate-Release (3-5 hour duration):</strong></p>
              <ul>
                <li>Ritalin IR: 5mg, 10mg, 20mg tablets</li>
                <li>Advantages: Precise dose timing, easy titration, flexible scheduling</li>
                <li>Disadvantages: Multiple daily doses, potential for rebound symptoms</li>
              </ul>
              <p><strong>Extended-Release (8-12 hour duration):</strong></p>
              <ul>
                <li>Concerta: Uses osmotic pump technology for consistent delivery</li>
                <li>Ritalin LA: Biphasic release (immediate + delayed)</li>
                <li>Advantages: Once-daily dosing, consistent coverage, better adherence</li>
                <li>Disadvantages: Less flexibility, may require dose adjustments for timing</li>
              </ul>

              <h4>Amphetamine-Based Medications:</h4>
              <p><strong>Mechanism:</strong> Dual action - blocks reuptake AND promotes neurotransmitter release</p>
              <ul>
                <li>Vyvanse (lisdexamfetamine)
                  <ul>
                    <li>Prodrug requiring metabolic activation</li>
                    <li>10-12 hour duration</li>
                    <li>Abuse-resistant (crushing/snorting ineffective)</li>
                    <li>Consistent, smooth coverage</li>
                  </ul>
                </li>
                <li>Adderall XR: 8-12 hour mixed amphetamine salts</li>
                <li>Dexedrine: Pure dextroamphetamine, 4-6 hours</li>
              </ul>
            </section>

            <section>
              <h3>Non-Stimulant Medications</h3>
              <h4>Atomoxetine (Strattera)</h4>
              <ul>
                <li>Selective norepinephrine reuptake inhibitor</li>
                <li>24-hour coverage with once-daily dosing</li>
                <li>No abuse potential</li>
              </ul>
              <p><strong>Key Features:</strong></p>
              <ul>
                <li>Takes 4-6 weeks for full therapeutic effect</li>
                <li>Helpful for patients with tics, substance use history, or anxiety</li>
                <li><strong>Black Box Warning:</strong> Suicidal ideation in children/adolescents</li>
              </ul>
              <p><strong>Monitoring Requirements:</strong></p>
              <ul>
                <li>Liver function tests at baseline and periodically</li>
                <li>Suicidal ideation assessment, especially first 4 weeks</li>
                <li>Blood pressure and heart rate monitoring</li>
              </ul>

              <h4>Alpha-2 Agonists</h4>
              <p><strong>Guanfacine (Intuniv):</strong></p>
              <ul>
                <li>Enhances prefrontal cortex function</li>
                <li>Particularly effective for hyperactivity/impulsivity</li>
                <li>Can be used as monotherapy or adjunct to stimulants</li>
                <li>Helps with emotional regulation</li>
              </ul>

              <p><strong>Clonidine (Kapvay):</strong></p>
              <ul>
                <li>Often used for sleep difficulties and tics</li>
                <li>Sedating effects can be beneficial for some patients</li>
                <li>Risk of rebound hypertension if stopped abruptly</li>
              </ul>
            </section>

            <section>
              <h3>Monitoring and Safety</h3>
              <p><strong>Baseline Assessment:</strong></p>
              <ul>
                <li>Complete medical history and physical exam</li>
                <li>Family history of cardiac conditions</li>
                <li>Baseline vital signs, height, and weight</li>
                <li>Assessment for contraindications</li>
              </ul>
              <p><strong>Ongoing Monitoring Schedule:</strong></p>
              <ul>
                <li>Initial Phase: Weekly visits for first month</li>
                <li>Titration Phase: Every 2-4 weeks until optimal dose</li>
                <li>Maintenance Phase: Every 3 months minimum</li>
                <li>Annual: Comprehensive physical exam</li>
              </ul>
              <p><strong>Key Monitoring Parameters:</strong></p>
              <ul>
                <li><strong>Cardiovascular:</strong> Blood pressure, heart rate, ECG if indicated</li>
                <li><strong>Growth (Paediatric):</strong> Height/weight plotting, growth velocity</li>
                <li><strong>Psychiatric:</strong> Mood, sleep, appetite, tics</li>
              </ul>
            </section>

            <section>
              <h3>Common Side Effects and Management</h3>
              <h4>Appetite Suppression (80% of patients)</h4>
              <ul>
                <li>Eat substantial breakfast before medication</li>
                <li>Nutritious snacks during low-appetite periods</li>
                <li>Larger evening meals when appetite returns</li>
                <li>Protein-rich, calorie-dense foods</li>
              </ul>

              <h4>Sleep Difficulties (60% of patients)</h4>
              <ul>
                <li>Earlier medication administration</li>
                <li>Sleep hygiene education</li>
                <li>Avoid caffeine/screens before bed</li>
              </ul>

              <h4>Emotional Changes</h4>
              <ul>
                <li>Rebound irritability</li>
                <li>Mood lability</li>
                <li>"Zombie-like" effect with over-medication</li>
              </ul>
            </section>

            <section>
              <h3>Serious Adverse Reactions</h3>
              <ul>
                <li><strong>Cardiovascular Emergencies:</strong> Chest pain, palpitations, sustained HR >120, high BP</li>
                <li><strong>Psychiatric Emergencies:</strong> Hallucinations, mania, suicidal ideation</li>
                <li><strong>Other:</strong> Severe allergic reactions, liver dysfunction, priapism</li>
              </ul>
            </section>

            <section>
              <h3>Case Study: Medication Optimization</h3>
              <p><strong>Marcus, 16, High School Student</strong></p>
              <p>Marcus started on Ritalin IR 10mg twice daily with good initial response...</p>
              <p><strong>Outcome:</strong> Improved afternoon control, better homework completion, weight stabilized</p>
              <p><strong>Key Learning Points:</strong></p>
              <ul>
                <li>Extended-release formulations can address timing issues</li>
                <li>Side effect management often allows continuation of effective medications</li>
                <li>Systematic monitoring enables optimization rather than medication switching</li>
              </ul>
            </section>
          </article>`
      },
      {
        courseId: course._id,
        title: "Patient Assessment & Telehealth Monitoring",
        duration: "30 minutes",
        content:
          `<article>
            <h2>Patient Assessment &amp; Telehealth Monitoring</h2>
            <section>
              <h3>Learning Objectives</h3>
              <ul>
                <li>Conduct comprehensive ADHD medication monitoring sessions</li>
                <li>Adapt assessment techniques for telehealth delivery</li>
                <li>Use validated assessment tools effectively</li>
                <li>Recognize cultural factors affecting assessment accuracy</li>
              </ul>
            </section>

            <section>
              <h3>The Framework for Effective Assessment</h3>
              <p>Effective ADHD monitoring combines systematic evaluation with clinical judgment, balancing objective measurements with patient experiences. Your assessment determines treatment adjustments that can significantly impact patient functioning and quality of life.</p>
              <h4>Assessment Goals:</h4>
              <ul>
                <li>Evaluate medication effectiveness objectively</li>
                <li>Monitor for side effects and safety concerns</li>
                <li>Assess functional improvement in real-world settings</li>
                <li>Guide treatment optimization decisions</li>
                <li>Support patient education and engagement</li>
              </ul>
            </section>

            <section>
              <h3>Pre-Session Preparation</h3>
              <h4>Essential Preparation Steps:</h4>
              <ul>
                <li>Review previous session notes for trends and patterns</li>
                <li>Check medication adherence data and any patient-reported concerns</li>
                <li>Prepare standardized assessment tools</li>
                <li>Ensure technology is working for telehealth sessions</li>
                <li>Review any communications from family, school, or other providers</li>
              </ul>
              <h4>Pattern Recognition:</h4>
              <ul>
                <li>Gradual symptom worsening might indicate tolerance or dose optimization needs</li>
                <li>Seasonal variations in symptoms may require schedule adjustments</li>
                <li>Side effect progression could signal need for intervention</li>
              </ul>
            </section>

            <section>
              <h3>Structured Assessment Protocol</h3>
              <h4>Session Opening (5 minutes):</h4>
              <ul>
                <li>Ask patient-centred questions: "What's most important to discuss today?"</li>
                <li>Allow patients to share primary concerns before structured questioning</li>
                <li>Set agenda collaboratively to address both clinical needs and patient priorities</li>
              </ul>

              <h4>Systematic Symptom Evaluation (10 minutes):</h4>
              <p><strong>ADHD Rating Scale Administration:</strong></p>
              <ul>
                <li>Use consistently across all visits for objective tracking</li>
                <li>Rate symptoms in multiple settings (home, work/school, social)</li>
                <li>Compare current scores to baseline and previous visits</li>
                <li>Explore meaning behind numerical changes</li>
              </ul>
              <p><strong>Functional Assessment:</strong></p>
              <ul>
                <li>Academic/Occupational Performance: Task completion, quality of work, relationships</li>
                <li>Social Relationships: Family dynamics, friendships, communication patterns</li>
                <li>Daily Living Skills: Organization, time management, self-care, responsibility completion</li>
              </ul>

              <h4>Medication-Specific Assessment (10 minutes):</h4>
              <p><strong>Adherence Evaluation:</strong></p>
              <ul>
                <li>Missed doses: frequency, timing, reasons</li>
                <li>Timing consistency: taking medication at optimal times</li>
                <li>Storage and handling: proper medication management</li>
              </ul>
              <p><strong>Side Effect Screening:</strong></p>
              <ul>
                <li>Systematic review using standardized checklist</li>
                <li>Appetite, sleep, mood, growth (paediatric), cardiovascular symptoms</li>
                <li>Impact on daily functioning and quality of life</li>
              </ul>
              <p><strong>Effectiveness Assessment:</strong></p>
              <ul>
                <li>Onset and duration of medication effects</li>
                <li>Symptom control throughout the day</li>
                <li>Breakthrough symptoms during coverage periods</li>
              </ul>
            </section>

            <section>
              <h3>ADHD Session Protocol Guide: 10-15 Minute Roadmap</h3>
              <h4>Pre-Session Setup (1-2 minutes):</h4>
              <ul>
                <li>Review previous session notes and current medications</li>
                <li>Prepare assessment materials and ensure technology is working</li>
                <li>Have emergency contact information readily available</li>
              </ul>

              <h4>Opening Assessment (3-4 minutes):</h4>
              <ul>
                <li>Ask open-ended engagement questions</li>
                <li>Observe attention, motor restlessness, speech rate, mood</li>
              </ul>

              <h4>Medication Adherence Check (2-3 minutes):</h4>
              <ul>
                <li>Ask specific dosing and timing questions</li>
                <li>Watch for vague answers or inconsistent patterns</li>
                <li>Red flags: Missing &gt;2 doses/week, erratic timing, confusion</li>
              </ul>

              <h4>Side Effect Systematic Review (3-4 minutes):</h4>
              <ul>
                <li>Ask about appetite, weight, sleep, mood, physical symptoms</li>
                <li>Observe for weight loss, fatigue, agitation</li>
              </ul>

              <h4>Effectiveness Assessment (2-3 minutes):</h4>
              <ul>
                <li>Ask about functional improvements</li>
                <li>Check timing/duration of effects</li>
                <li>Look for breakthrough symptoms</li>
              </ul>

              <h4>Session Closing and Planning (2-3 minutes):</h4>
              <ul>
                <li>Summarize findings and provide education</li>
                <li>Plan next steps and schedule follow-up</li>
              </ul>
            </section>

            <section>
              <h3>Quick Reference: RED FLAGS Requiring Immediate Escalation</h3>
              <ul>
                <li>Chest pain, palpitations, shortness of breath</li>
                <li>New thoughts of self-harm or suicide</li>
                <li>Hallucinations, paranoia, unusual beliefs</li>
                <li>Severe mood changes or aggression</li>
                <li>Sleeping &lt;3 hours/night without fatigue</li>
                <li>Signs of manic behavior</li>
                <li>HR &gt;120 bpm at rest, high BP, tremor, distress</li>
                <li>Significant weight loss</li>
                <li>Appears intoxicated</li>
              </ul>
            </section>

            <section>
              <h3>Session Documentation Template</h3>
              <ul>
                <li><strong>Adherence:</strong> "[Number] missed doses this week, taking at [time] daily"</li>
                <li><strong>Side Effects:</strong> "Reports [effects] rated [severity] - [management strategy]"</li>
                <li><strong>Effectiveness:</strong> "Improvement in [areas], symptoms in [areas]"</li>
                <li><strong>Plan:</strong> "Continue regimen, [recommendations], follow-up in [timeframe]"</li>
              </ul>
            </section>

            <section>
              <h3>Common Session Scenarios and Responses</h3>
              <ul>
                <li><strong>Medication stopped working:</strong> Check adherence, stressors, dose adjustment need</li>
                <li><strong>Trouble sleeping:</strong> Review timing, bedtime routine, dose effects</li>
                <li><strong>Increased irritability:</strong> Assess timing, rebound effects, mood changes</li>
              </ul>
            </section>

            <section>
              <h3>Telehealth-Specific Considerations</h3>
              <h4>Technology Optimization:</h4>
              <ul>
                <li>Ensure camera visibility for observation</li>
                <li>Check audio clarity</li>
                <li>Ensure private space and backup communication</li>
              </ul>
              <h4>Telehealth Assessment Adaptations:</h4>
              <ul>
                <li>Ask for workspace demonstrations</li>
                <li>Request family input with consent</li>
                <li>Use electronic rating scales</li>
              </ul>
            </section>

            <section>
              <h3>Cultural Competency in Assessment</h3>
              <ul>
                <li>Adapt language and examples to culture</li>
                <li>Consider family hierarchy, attitudes, stigma</li>
                <li>Account for socioeconomic factors</li>
                <li>Provide materials in primary language</li>
              </ul>
            </section>

            <section>
              <h3>Using Standardized Assessment Tools</h3>
              <h4>ADHD Rating Scale:</h4>
              <ul>
                <li>Rate each symptom 0-3</li>
                <li>Consider multiple settings</li>
                <li>Compare to norms and track over time</li>
              </ul>
              <h4>Clinical Global Impression (CGI):</h4>
              <ul>
                <li>Severity Scale 1-7</li>
                <li>Improvement Scale 1-7</li>
              </ul>
            </section>

            <section>
              <h3>Recognizing Assessment Red Flags</h3>
              <ul>
                <li>Discrepancies between reports</li>
                <li>Sudden unexplained changes</li>
                <li>New psychiatric symptoms</li>
                <li>Signs of misuse/diversion</li>
              </ul>
            </section>

            <section>
              <h3>Documentation and Communication</h3>
              <ul>
                <li>Include objective ratings and examples</li>
                <li>Provide specific, actionable updates to prescribers</li>
              </ul>
            </section>
          </article>`
      },
      {
        courseId: course._id,
        title: "Managing Side Effects & Crisis Intervention",
        duration: "30 minutes",
        content:
        `<article>
          <h2>Managing Side Effects &amp; Crisis Intervention</h2>

          <section>
            <h3>Learning Objectives</h3>
            <ul>
              <li>Distinguish between manageable side effects and serious adverse reactions</li>
              <li>Implement evidence-based interventions for common side effects</li>
              <li>Recognize psychiatric emergencies requiring immediate escalation</li>
              <li>Develop crisis intervention skills for ADHD populations</li>
            </ul>
          </section>

          <section>
            <h3>Understanding ADHD Medication Side Effects</h3>
            <p>Most ADHD medication side effects are predictable, manageable, and often resolve with appropriate interventions. Your expertise in side effect management can mean the difference between successful long-term treatment and premature medication discontinuation.</p>
            <h4>Side Effect Categories:</h4>
            <ul>
              <li>Common and manageable: Appetite suppression, sleep difficulties, mild mood changes</li>
              <li>Concerning but treatable: Significant weight loss, persistent insomnia, rebound irritability</li>
              <li>Serious requiring immediate attention: Cardiac symptoms, psychotic symptoms, suicidal ideation</li>
            </ul>
          </section>

          <section>
            <h3>Common Side Effects: Systematic Management</h3>
            <h4>Appetite Suppression and Weight Management</h4>
            <p><strong>Prevalence:</strong> Affects 70-80% of patients on stimulant medications</p>
            <p><strong>Mechanism:</strong> Stimulants affect hypothalamic appetite centres, reducing hunger particularly during peak medication effects (2-4 hours post-dose)</p>
            <h5>Assessment Questions:</h5>
            <ul>
              <li>"When do you feel least hungry during the day?"</li>
              <li>"What foods still seem appealing when you're not very hungry?"</li>
              <li>"How is your appetite in the evening when medication wears off?"</li>
            </ul>
            <h5>Management Strategies:</h5>
            <ul>
              <li><strong>Timing-based approaches:</strong> Large, protein-rich breakfast before medication, snacks during low appetite periods, substantial evening meals</li>
              <li><strong>Food selection:</strong> High-calorie, nutrient-dense options (nuts, cheese, smoothies), palatable foods during suppression, liquid calories (milk, protein shakes)</li>
            </ul>
            <h5>Escalation Criteria:</h5>
            <ul>
              <li>Weight loss &gt;5% in children or &gt;10% in adults</li>
              <li>Failure to gain weight appropriately in growing children</li>
              <li>Signs of nutritional deficiency</li>
              <li>Patient distress about eating difficulties</li>
            </ul>

            <h4>Sleep Disturbances</h4>
            <p><strong>Prevalence:</strong> 50-70% experience some sleep-related changes</p>
            <h5>Sleep Onset Insomnia (Most Common):</h5>
            <ul>
              <li>Causes: Medication effects persisting into evening, anxiety about sleep</li>
              <li>Management: Earlier administration, sleep hygiene, relaxation techniques, shorter-acting formulations if severe</li>
            </ul>
            <h5>Sleep Maintenance Problems:</h5>
            <ul>
              <li>Causes: Metabolism variations, anxiety, environmental factors</li>
              <li>Management: Address environment, evaluate for disorders, consider sleep study</li>
            </ul>
            <h5>Sleep Hygiene Education:</h5>
            <ul>
              <li>Consistent bedtime routine</li>
              <li>No screens 1 hour before bed</li>
              <li>Comfortable environment</li>
              <li>Avoid caffeine after dose</li>
              <li>Regular exercise (not near bedtime)</li>
            </ul>

            <h4>Emotional Regulation Changes</h4>
            <h5>Rebound Irritability:</h5>
            <ul>
              <li>Occurs 8-12 hours after dose</li>
              <li>Management: Prepare patients/families, schedule less demanding activities, nutritious snacks, brief activity</li>
            </ul>
            <h5>Mood Lability:</h5>
            <ul>
              <li>Presentation: Emotional sensitivity, quick to tears/anger</li>
              <li>Management: Often dose-related; gradual reduction</li>
            </ul>
          </section>

          <section>
            <h3>Serious Adverse Reactions: Emergency Recognition</h3>
            <h4>Cardiovascular Emergencies</h4>
            <ul>
              <li>Chest pain or significant palpitations</li>
              <li>HR &gt;120 bpm at rest</li>
              <li>BP &gt;95th percentile (paediatric) or &gt;140/90 (adult)</li>
              <li>Shortness of breath</li>
              <li>Dizziness or syncope</li>
            </ul>
            <p><strong>Action Steps:</strong> Discontinue medication, urgent evaluation, document, notify prescriber</p>

            <h4>Psychiatric Emergencies</h4>
            <h5>Stimulant-Induced Psychosis:</h5>
            <ul>
              <li>Hallucinations, paranoia, delusions</li>
              <li>Risk factors: High doses, family history, substance use, sleep deprivation</li>
              <li>Actions: Discontinue medication, ensure safety, emergency psych evaluation</li>
            </ul>
            <h5>Mania/Hypomania:</h5>
            <ul>
              <li>Decreased need for sleep, grandiosity, racing thoughts, increased activity</li>
              <li>Assessment: Sleep patterns, thought speed, confidence levels</li>
            </ul>

            <h4>Suicidal Ideation and Risk Assessment</h4>
            <ul>
              <li>Risk factors: Depression, impulsivity, failures, relationship issues</li>
              <li>Direct questions about self-harm thoughts and plans</li>
              <li>Protective factors: Support, goals, beliefs, coping history</li>
              <li>Safety planning: Remove means, support contacts, hotline, follow-up</li>
            </ul>
          </section>

          <section>
            <h3>Crisis Intervention for ADHD Populations</h3>
            <h4>De-escalation Strategies</h4>
            <ul>
              <li>Use simple, clear language</li>
              <li>Avoid lengthy explanations</li>
              <li>Acknowledge emotions, redirect to safety</li>
              <li>Provide structure</li>
            </ul>
            <h4>Environmental Modifications</h4>
            <ul>
              <li>Reduce stimulation</li>
              <li>Ensure physical safety</li>
              <li>Create predictable environment</li>
              <li>Remove stressors</li>
            </ul>
            <h4>Immediate Stabilization</h4>
            <ul>
              <li>Address basic needs</li>
              <li>Arrange support presence</li>
              <li>Short-term safety plans</li>
              <li>Increase monitoring</li>
            </ul>
          </section>

          <section>
            <h3>Case Study: Complex Side Effect Management</h3>
            <p><strong>Sarah, 19, College Student</strong></p>
            <ul>
              <li>Adderall XR 20mg: Excellent academics but 15lb weight loss, 3-4 hrs sleep, manic-like behavior</li>
              <li>Assessment: Possible mania triggered by stimulant</li>
            </ul>
            <p><strong>Immediate Actions:</strong></p>
            <ol>
              <li>Discontinue medication</li>
              <li>Urgent psychiatric evaluation</li>
              <li>Contact family for monitoring</li>
              <li>Assess for safety risks</li>
              <li>Document thoroughly</li>
            </ol>
            <h4>Key Learning Points:</h4>
            <ul>
              <li>Some side effects require emergency intervention</li>
              <li>Stimulants can trigger mania</li>
              <li>Early recognition prevents complications</li>
              <li>Always consider psychiatric emergencies</li>
            </ul>
          </section>
        </article>` 
      },
      {
        courseId: course._id,
        title: "Comorbid Conditions & Complex Cases",
        duration: "30 minutes",
        content:
        `<article>
          <h2>Comorbid Conditions &amp; Complex Cases</h2>
          <section>
            <h3>Learning Objectives</h3>
            <ul>
              <li>Recognize common ADHD comorbidities and their treatment implications</li>
              <li>Understand medication considerations for complex presentations</li>
              <li>Identify appropriate referral timing for specialist consultation</li>
              <li>Manage treatment expectations in multi-diagnosis patients</li>
            </ul>
          </section>

          <section>
            <h3>The Reality of ADHD Comorbidity</h3>
            <p>Research consistently shows that 60–80% of individuals with ADHD have at least one additional psychiatric condition. This high comorbidity rate transforms ADHD from straightforward medication management into complex care coordination requiring sophisticated clinical judgment.</p>
            <h4>Why Comorbidities Matter</h4>
            <ul>
              <li>Affect medication selection and monitoring</li>
              <li>Influence treatment response and outcomes</li>
              <li>Require coordinated, often multidisciplinary care</li>
              <li>Impact prognosis and long-term functioning</li>
            </ul>
          </section>

          <section>
            <h3>Anxiety Disorders: The Most Common Comorbidity</h3>
            <p><strong>Prevalence:</strong> 25–35% of ADHD patients</p>

            <h4>Bidirectional Relationship</h4>
            <ul>
              <li>ADHD symptoms create anxiety-provoking situations (failures, criticism, unpredictability)</li>
              <li>Anxiety worsens ADHD symptoms (narrows attention, increases distractibility)</li>
              <li>Treatment must address both conditions for optimal outcomes</li>
            </ul>

            <h4>Clinical Presentation Overlaps</h4>
            <ul>
              <li>Restlessness (hyperactivity vs. anxious agitation)</li>
              <li>Concentration difficulties (inattention vs. worry/rumination)</li>
              <li>Avoidance behaviours (executive dysfunction vs. anxiety avoidance)</li>
            </ul>

            <h4>Distinguishing Features</h4>
            <div>
              <p><strong>ADHD Attention Problems:</strong></p>
              <ul>
                <li>Consistent across situations and stress levels</li>
                <li>Present since childhood</li>
                <li>Responds to stimulant medication</li>
                <li>Associated with hyperactivity/impulsivity</li>
              </ul>
            </div>
            <div>
              <p><strong>Anxiety-Related Attention Problems:</strong></p>
              <ul>
                <li>Worsen during stressful periods</li>
                <li>May have clear triggers or onset</li>
                <li>Associated with physical anxiety symptoms</li>
                <li>Improve when anxiety is treated</li>
              </ul>
            </div>

            <h4>Medication Considerations</h4>
            <ul>
              <li>Stimulants may worsen anxiety in some patients</li>
              <li>Non-stimulants (atomoxetine, guanfacine) often preferred</li>
              <li>Start with lower doses and titrate slowly</li>
              <li>Consider anxiety treatment prior to or concurrent with ADHD treatment</li>
            </ul>
          </section>

          <section>
            <h3>Depression: The Hidden Comorbidity</h3>
            <p><strong>Prevalence:</strong> 15–25% of ADHD patients</p>

            <h4>Presentation Challenges</h4>
            <p>Depression in ADHD patients doesn’t always include classic sadness. May present as:</p>
            <ul>
              <li>Increased irritability and emotional sensitivity</li>
              <li>Loss of motivation for previously manageable tasks</li>
              <li>Feelings of hopelessness about ADHD management</li>
              <li>Concentration problems beyond typical ADHD symptoms</li>
            </ul>

            <h4>Assessment Questions</h4>
            <ul>
              <li>“Have you lost interest in activities you used to enjoy?”</li>
              <li>“Do you feel hopeless about your ability to manage daily tasks?”</li>
              <li>“Has your mood been consistently low for weeks at a time?”</li>
              <li>“Are you sleeping and eating normally?”</li>
            </ul>

            <h4>Treatment Sequencing Decisions</h4>
            <ul>
              <li><strong>Severe depression:</strong> Often treat depression first or simultaneously</li>
              <li><strong>Mild depression:</strong> May improve with effective ADHD treatment</li>
              <li><strong>Chronic depression:</strong> Usually requires specific depression treatment</li>
              <li><strong>Situational depression:</strong> Address ADHD-related failures that triggered depression</li>
            </ul>
          </section>

          <section>
            <h3>Learning Disabilities: Academic Complicators</h3>
            <p><strong>Prevalence:</strong> 30–50% of children with ADHD</p>

            <h4>Common Combinations</h4>
            <ul>
              <li><strong>Dyslexia + ADHD:</strong> Reading difficulties complicated by attention problems</li>
              <li><strong>Dyscalculia + ADHD:</strong> Math learning issues with executive function deficits</li>
              <li><strong>Written expression disorders + ADHD:</strong> Writing challenges with organization problems</li>
            </ul>

            <h4>Assessment Considerations</h4>
            <ul>
              <li>ADHD medication may improve attention but won’t address underlying learning differences</li>
              <li>Academic struggles may persist despite excellent symptom control</li>
              <li>Coordinate with educational testing and school interventions</li>
              <li>Consider both conditions in treatment planning</li>
            </ul>

            <h4>Treatment Coordination</h4>
            <ul>
              <li>Medical management of ADHD symptoms</li>
              <li>Educational interventions for specific learning disabilities</li>
              <li>Monitor how ADHD treatment affects learning</li>
              <li>Adjust expectations realistically for academic outcomes</li>
            </ul>
          </section>

          <section>
            <h3>Autism Spectrum Disorders: Complex Interactions</h3>
            <p><strong>Prevalence:</strong> 20–30% of ADHD patients may also meet ASD criteria</p>

            <h4>Unique Considerations</h4>
            <ul>
              <li>Sensory sensitivities may be exacerbated by stimulant medications</li>
              <li>Routine disruption from medication changes can be particularly difficult</li>
              <li>Social communication differences affect treatment engagement</li>
              <li>Executive function deficits may be more severe</li>
            </ul>

            <h4>Medication Modifications</h4>
            <ul>
              <li>Start with lower doses than typical</li>
              <li>Titrate more gradually</li>
              <li>Monitor for changes in repetitive behaviours or social engagement</li>
              <li>Consider non-stimulant options more readily</li>
              <li>Maintain predictable medication routines</li>
            </ul>
          </section>

          <section>
            <h3>Substance Use Disorders: High-Risk Comorbidity</h3>
            <p><strong>Prevalence:</strong> 2–3 times higher than general population</p>

            <h4>Risk Factors</h4>
            <ul>
              <li>Impulsivity contributing to experimentation</li>
              <li>Self-medication attempts for untreated ADHD symptoms</li>
              <li>Reduced judgment and decision-making abilities</li>
              <li>Social influences and peer pressure</li>
            </ul>

            <h4>Screening and Assessment</h4>
            <ul>
              <li>Use validated tools (CRAFFT for adolescents, AUDIT for adults)</li>
              <li>Ask directly about alcohol, marijuana, and stimulant use</li>
              <li>Assess patterns: frequency, quantity, consequences</li>
              <li>Screen for family history of substance use disorders</li>
            </ul>

            <h4>Treatment Modifications</h4>
            <ul>
              <li>Non-stimulant medications often preferred</li>
              <li>Extended-release formulations reduce abuse potential</li>
              <li>More frequent monitoring and pill counts</li>
              <li>Coordinate with addiction treatment services</li>
              <li>Consider residential treatment if severe</li>
            </ul>
          </section>

          <section>
            <h3>Treatment Coordination Principles</h3>

            <h4>Integrated Care Approach</h4>
            <ul>
              <li>Address all conditions simultaneously when possible</li>
              <li>Prioritize most severe or impairing condition</li>
              <li>Consider medication interactions and contraindications</li>
              <li>Maintain communication between all providers</li>
            </ul>

            <h4>Medication Selection Hierarchy</h4>
            <p><strong>First-Line Choices for Comorbid Presentations:</strong></p>
            <ul>
              <li><strong>ADHD + Anxiety:</strong> Atomoxetine or guanfacine</li>
              <li><strong>ADHD + Depression:</strong> Coordinate with antidepressant treatment</li>
              <li><strong>ADHD + Tics:</strong> Alpha-2 agonists or atomoxetine</li>
              <li><strong>ADHD + Substance Use:</strong> Non-stimulants or extended-release stimulants with monitoring</li>
            </ul>
          </section>

          <section>
            <h3>When to Refer for Specialist Care</h3>

            <h4>Psychiatry Referral Indicators</h4>
            <ul>
              <li>Multiple medication failures</li>
              <li>Complex medication regimens</li>
              <li>Serious psychiatric symptoms (psychosis, mania, severe depression)</li>
              <li>Substance use disorders requiring specialized treatment</li>
              <li>Diagnostic uncertainty with multiple possible conditions</li>
            </ul>

            <h4>Psychology Referral Indicators</h4>
            <ul>
              <li>Need for cognitive-behavioural therapy</li>
              <li>Family therapy requirements</li>
              <li>Social skills training needs</li>
              <li>Academic or workplace accommodations</li>
              <li>Trauma history requiring specialized treatment</li>
            </ul>

            <h4>Other Specialist Referrals</h4>
            <ul>
              <li><strong>Neurology:</strong> Seizure disorders, significant tic disorders</li>
              <li><strong>Sleep Medicine:</strong> Suspected sleep apnoea or other sleep disorders</li>
              <li><strong>Cardiology:</strong> Family history of cardiac disease, concerning cardiac symptoms</li>
            </ul>
          </section>

          <section>
            <h3>Managing Complex Case Expectations</h3>

            <h4>Patient and Family Education</h4>
            <ul>
              <li>Explain why multiple conditions often occur together</li>
              <li>Set realistic expectations for treatment timelines</li>
              <li>Discuss the need for coordinated care approaches</li>
              <li>Address stigma and misconceptions about mental health</li>
            </ul>

            <h4>Treatment Timeline Adjustments</h4>
            <ul>
              <li>Complex cases typically require longer to stabilize</li>
              <li>Multiple medication trials may be necessary</li>
              <li>Behavioural interventions often essential alongside medication</li>
              <li>Regular monitoring and adjustment periods expected</li>
            </ul>
          </section>

          <section>
            <h3>Case Study: Navigating Multiple Comorbidities</h3>
            <p><strong>Alex, 17, High School Senior</strong></p>
            <p>Alex has ADHD (diagnosed age 8) with recent onset of panic attacks, academic decline despite medication compliance, and family concerns about marijuana use. He reports feeling overwhelmed by college preparation and has been skipping school frequently.</p>

            <h4>Comorbidity Assessment</h4>
            <ul>
              <li><strong>ADHD:</strong> Long-standing, currently treated with Concerta 54&nbsp;mg</li>
              <li><strong>Anxiety:</strong> New onset panic attacks, possibly situational</li>
              <li><strong>Possible depression:</strong> Academic decline, school avoidance, overwhelm</li>
              <li><strong>Substance use:</strong> Family concerns about marijuana, needs direct assessment</li>
            </ul>

            <h4>Coordinated Treatment Approach</h4>
            <ol>
              <li><strong>Immediate:</strong> Assess substance use directly and impact on current symptoms</li>
              <li><strong>Short-term:</strong> Evaluate anxiety symptoms and consider treatment modifications</li>
              <li><strong>Medium-term:</strong> Coordinate with school counsellors for academic support</li>
              <li><strong>Long-term:</strong> Monitor all conditions through transition to college</li>
            </ol>

            <h4>Key Decisions</h4>
            <ul>
              <li>Consider switching from stimulant to non-stimulant given anxiety emergence</li>
              <li>Refer for anxiety-specific therapy (CBT)</li>
              <li>Coordinate with school for academic accommodations</li>
              <li>Regular substance use monitoring</li>
              <li>Family involvement in treatment planning</li>
            </ul>

            <p>This case illustrates the complexity of adolescent ADHD with multiple emerging comorbidities requiring coordinated intervention across multiple domains.</p>
          </section>
        </article>`
      }
    ]);


    // Map helpers by title for readability
    const modByTitle = Object.fromEntries(modules.map(m => [m.title, m]));
    const M1 = modByTitle["ADHD Fundamentals & Neurobiology"];
    const M2 = modByTitle["ADHD Medications & Pharmacology"];
    const M3 = modByTitle["Patient Assessment & Telehealth Monitoring"];
    const M4 = modByTitle["Managing Side Effects & Crisis Intervention"];
    const M5 = modByTitle["Comorbid Conditions & Complex Cases"];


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
      },
      // ---- Module 4
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Appetite suppression affects approximately what percentage of patients on stimulants?",
        options: { a: "40-50%", b: "60-70%", c: "70-80%", d: "90-95%" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Rebound irritability typically occurs:",
        options: { a: "In the morning before medication", b: "8-12 hours after medication dose", c: "Only with certain medications", d: "Randomly throughout the day" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Which cardiac symptom requires immediate medical attention?",
        options: { a: "Heart rate of 95 bpm", b: "Mild palpitations with exercise", c: "Sustained heart rate >120 bpm at rest", d: "Blood pressure of 125/80 mmHg" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Stimulant-induced mania may include:",
        options: { a: "Mild mood improvement", b: "Dramatically decreased need for sleep", c: "Slightly increased energy", d: "Better academic performance" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Sarah's case illustrates:",
        options: { a: "Normal medication side effects", b: "Need for dose reduction", c: "Possible stimulant-induced mania requiring emergency intervention", d: "Expected college adjustment difficulties" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Direct assessment of suicidal ideation:",
        options: { a: "Increases suicide risk", b: "Should be avoided by nurses", c: "Does not increase risk and provides essential information", d: "Is only appropriate in emergency settings" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Weight loss requiring escalation in children is:",
        options: { a: "Any weight loss", b: ">2% weight loss", c: ">5% weight loss", d: ">10% weight loss" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Crisis intervention for ADHD patients should use:",
        options: { a: "Complex explanations", b: "Multiple choices simultaneously", c: "Simple, clear language and structure", d: "Lengthy reasoning" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Sleep onset insomnia is best initially managed by:",
        options: { a: "Adding sleep medication", b: "Stopping ADHD medication", c: "Earlier medication timing and sleep hygiene", d: "Increasing ADHD medication dose" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M4._id,
        question: "Psychiatric emergencies include:",
        options: { a: "Mild appetite changes", b: "Slight sleep difficulties", c: "New hallucinations or delusions", d: "Temporary mood changes" },
        correctOption: "c"
      },
      // ---- Module 5
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "What percentage of ADHD patients have at least one comorbid condition?",
        options: { a: "30-40%", b: "50-60%", c: "60-80%", d: "90-95%" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Anxiety disorders affect approximately what percentage of ADHD patients?",
        options: { a: "10-15%", b: "25-35%", c: "45-55%", d: "65-75%" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "When both ADHD and severe depression are present:",
        options: { a: "Always treat ADHD first", b: "Always treat depression first", c: "Treatment sequencing requires careful clinical assessment", d: "Treat both simultaneously in all cases" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Learning disabilities occur in what percentage of children with ADHD?",
        options: { a: "10-20%", b: "20-30%", c: "30-50%", d: "60-70%" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "For ADHD patients with autism spectrum disorders:",
        options: { a: "Use standard medication protocols", b: "Start with higher doses for better effect", c: "Start with lower doses and titrate gradually", d: "Avoid medication entirely" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Substance use disorders in ADHD patients occur:",
        options: { a: "At the same rate as general population", b: "2-3 times more frequently", c: "Less frequently than general population", d: "Only in severe ADHD cases" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Alex's case demonstrates:",
        options: { a: "Simple ADHD requiring dose increase", b: "Complex multiple comorbidities requiring coordinated care", c: "Normal adolescent adjustment", d: "Primary substance use disorder" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Psychiatry referral should be considered for:",
        options: { a: "All ADHD patients", b: "Patients with multiple medication failures or complex symptoms", c: "Only patients with psychotic symptoms", d: "First-time patients only" },
        correctOption: "b"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "The CRAFFT questionnaire screens for:",
        options: { a: "Depression", b: "Anxiety", c: "Substance use in adolescents", d: "ADHD symptoms" },
        correctOption: "c"
      },
      {
        courseId: course._id,
        moduleId: M5._id,
        question: "Complex comorbid cases typically require:",
        options: { a: "Standard treatment timelines", b: "Longer stabilization periods and coordinated care", c: "Single-provider management", d: "Medication-only approaches" },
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
